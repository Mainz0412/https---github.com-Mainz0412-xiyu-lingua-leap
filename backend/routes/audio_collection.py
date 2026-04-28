import hashlib
import json
import os
import re
import secrets
from datetime import datetime
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from .helpers import (
    ALLOWED_AUDIO_EXTENSIONS,
    format_error_response,
    format_success_response,
)

audio_collection_bp = Blueprint(
    "audio_collection_bp", __name__, url_prefix="/api/audio-collection"
)

MAX_FIELD_LENGTH = 60
MAX_FILENAME_SEGMENT_LENGTH = 40
MIME_EXTENSION_MAP = {
    "audio/webm": "webm",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/ogg": "ogg",
    "audio/mp4": "mp4",
    "audio/flac": "flac",
}


def _slugify_segment(value: str, prefix: str) -> str:
    trimmed = value.strip()
    if not trimmed:
        return prefix

    safe_unicode = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", trimmed, flags=re.UNICODE)
    safe_unicode = re.sub(r"[-_]+", "-", safe_unicode).strip("-")
    if safe_unicode:
        return safe_unicode[:MAX_FILENAME_SEGMENT_LENGTH]

    digest = hashlib.sha1(trimmed.encode("utf-8")).hexdigest()[:10]
    return f"{prefix}-{digest}"


def _resolve_extension(filename: str, mimetype: str | None) -> str:
    name_ext = Path(secure_filename(filename)).suffix.lower().lstrip(".")
    if name_ext in ALLOWED_AUDIO_EXTENSIONS:
        return name_ext

    mime_ext = MIME_EXTENSION_MAP.get((mimetype or "").lower())
    if mime_ext in ALLOWED_AUDIO_EXTENSIONS:
        return mime_ext

    return "webm"


def _read_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def _find_existing_by_hash(target_dir: Path, sha256: str) -> dict | None:
    for metadata_file in target_dir.glob("*.json"):
        data = _read_json(metadata_file)
        if data and data.get("sha256") == sha256:
            return data
    return None


def _atomic_write_bytes(path: Path, content: bytes) -> None:
    temp_path = path.with_name(f"{path.name}.tmp-{secrets.token_hex(4)}")
    try:
        with open(temp_path, "xb") as f:
            f.write(content)
            f.flush()
            os.fsync(f.fileno())
        os.replace(temp_path, path)
    finally:
        if temp_path.exists():
            temp_path.unlink(missing_ok=True)


def _atomic_write_text(path: Path, content: str) -> None:
    _atomic_write_bytes(path, content.encode("utf-8"))


def _write_bytes_exclusive(path: Path, content: bytes) -> None:
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644)
    with os.fdopen(fd, "wb") as f:
        f.write(content)
        f.flush()
        os.fsync(f.fileno())


@audio_collection_bp.route("/upload", methods=["POST"])
def upload_audio_collection():
    language = (request.form.get("language") or "").strip()
    spoken_text = (request.form.get("spokenText") or "").strip()

    if not language:
        return jsonify(*format_error_response("请填写语言/方言", "MISSING_LANGUAGE", 400))
    if not spoken_text:
        return jsonify(*format_error_response("请填写朗读字词", "MISSING_TEXT", 400))
    if len(language) > MAX_FIELD_LENGTH:
        return jsonify(
            *format_error_response(
                f"语言/方言长度不能超过 {MAX_FIELD_LENGTH} 个字符",
                "LANGUAGE_TOO_LONG",
                400,
            )
        )
    if len(spoken_text) > MAX_FIELD_LENGTH:
        return jsonify(
            *format_error_response(
                f"朗读字词长度不能超过 {MAX_FIELD_LENGTH} 个字符",
                "TEXT_TOO_LONG",
                400,
            )
        )

    audio_file = request.files.get("audio")
    if not audio_file:
        return jsonify(*format_error_response("未找到音频文件", "NO_AUDIO_FILE", 400))

    original_filename = audio_file.filename or "recording.webm"
    extension = _resolve_extension(original_filename, audio_file.mimetype)
    if extension not in ALLOWED_AUDIO_EXTENSIONS:
        return jsonify(
            *format_error_response("不支持的音频格式", "INVALID_AUDIO_FORMAT", 400)
        )

    audio_bytes = audio_file.read()
    if not audio_bytes:
        return jsonify(*format_error_response("音频文件为空", "EMPTY_AUDIO", 400))

    collection_folder = Path(
        current_app.config.get(
            "AUDIO_COLLECTION_FOLDER",
            os.path.join(current_app.root_path, "collected_audio"),
        )
    )
    os.makedirs(collection_folder, exist_ok=True)

    audio_sha256 = hashlib.sha256(audio_bytes).hexdigest()
    existing_entry = _find_existing_by_hash(collection_folder, audio_sha256)
    if existing_entry:
        return jsonify(
            format_success_response(
                {
                    "duplicateByHash": True,
                    "duplicateNameDetected": False,
                    "storedFileName": existing_entry.get("fileName"),
                    "storedPath": str(
                        collection_folder / str(existing_entry.get("fileName"))
                    ),
                    "uploadedAt": existing_entry.get("uploadedAt"),
                    "message": "检测到重复音频，已复用已有文件。",
                }
            )
        )

    safe_language = _slugify_segment(language, "lang")
    safe_text = _slugify_segment(spoken_text, "word")
    base_stem = f"{safe_language}__{safe_text}"
    final_filename = ""
    final_path = collection_folder
    duplicate_name_detected = False
    for index in range(1, 10000):
        candidate = (
            f"{base_stem}.{extension}"
            if index == 1
            else f"{base_stem}-{index}.{extension}"
        )
        candidate_path = collection_folder / candidate
        try:
            _write_bytes_exclusive(candidate_path, audio_bytes)
            final_filename = candidate
            final_path = candidate_path
            duplicate_name_detected = index != 1
            break
        except FileExistsError:
            continue

    if not final_filename:
        return jsonify(
            *format_error_response(
                "文件重名次数过多，无法生成可用文件名。",
                "FILENAME_COLLISION",
                500,
            )
        )

    uploaded_at = datetime.now().isoformat(timespec="seconds")
    metadata = {
        "fileName": final_filename,
        "language": language,
        "spokenText": spoken_text,
        "safeLanguage": safe_language,
        "safeText": safe_text,
        "duplicateNameDetected": duplicate_name_detected,
        "duplicateByHash": False,
        "contentType": audio_file.mimetype,
        "sizeBytes": len(audio_bytes),
        "sha256": audio_sha256,
        "sourceFileName": original_filename,
        "uploadedAt": uploaded_at,
    }
    metadata_path = collection_folder / f"{Path(final_filename).stem}.json"
    _atomic_write_text(metadata_path, json.dumps(metadata, ensure_ascii=False, indent=2))

    return jsonify(
        format_success_response(
            {
                "duplicateByHash": False,
                "duplicateNameDetected": duplicate_name_detected,
                "storedFileName": final_filename,
                "storedPath": str(final_path),
                "uploadedAt": uploaded_at,
                "message": "录音上传成功。",
            }
        )
    )
