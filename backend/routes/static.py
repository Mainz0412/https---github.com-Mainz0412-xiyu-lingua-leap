import os
import time
import random
from pathlib import Path
from flask import (
    Blueprint,
    request,
    jsonify,
    send_from_directory,
    current_app,
    send_file,
)
from .helpers import (
    allowed_file,
    build_unique_upload_filename,
    format_success_response,
    format_error_response,
)

static_bp = Blueprint("static_bp", __name__)
SUPPORTED_AUDIO_EXTENSIONS = {".mp3", ".wav", ".ogg", ".flac", ".mp4", ".webm"}


def _get_frontend_static_folder():
    static_folder = current_app.static_folder
    if not static_folder or not os.path.isdir(static_folder):
        return None
    return static_folder


def _get_audio_library_folder():
    static_folder = _get_frontend_static_folder()
    if static_folder is None:
        return None

    audio_folder = os.path.join(static_folder, "audio")
    if not os.path.isdir(audio_folder):
        return None
    return audio_folder


@static_bp.route("/api/audio/upload", methods=["POST"])
def upload_audio():
    if "audio" not in request.files:
        return jsonify(*format_error_response("未找到音频文件", "NO_FILE"))

    file = request.files["audio"]
    if not file.filename:
        return jsonify(*format_error_response("未选择文件", "EMPTY_FILENAME"))

    if file and allowed_file(file.filename):
        upload_folder = current_app.config["UPLOAD_FOLDER"]
        os.makedirs(upload_folder, exist_ok=True)
        filename = build_unique_upload_filename(file.filename, "audio")
        file_path = os.path.join(upload_folder, filename)
        file.save(file_path)

        response_data = {
            "fileUrl": f"/uploads/{filename}",
            "fileId": f"rec_{int(time.time())}_{random.randint(100, 999)}",
        }
        return jsonify(format_success_response(response_data))

    return jsonify(*format_error_response("不支持的文件类型", "INVALID_FILE_TYPE"))


@static_bp.route("/uploads/<filename>")
def uploaded_file(filename):
    upload_folder = current_app.config["UPLOAD_FOLDER"]
    requested_name = os.path.basename(filename)
    if requested_name != filename or requested_name in {"", ".", ".."}:
        return jsonify(*format_error_response("非法文件路径", "INVALID_PATH", 400))

    file_path = os.path.join(upload_folder, requested_name)
    if not os.path.exists(file_path):
        return jsonify(*format_error_response("文件不存在", "NOT_FOUND", 404))
    return send_from_directory(upload_folder, requested_name)


@static_bp.route("/api/audio/library", methods=["GET"])
def list_audio_library():
    audio_folder = _get_audio_library_folder()
    if audio_folder is None:
        return jsonify(*format_error_response("音频目录不存在", "AUDIO_FOLDER_NOT_FOUND", 404))

    audio_root = Path(audio_folder)
    entries = []

    for file_path in sorted(audio_root.rglob("*")):
        if not file_path.is_file():
            continue
        if file_path.suffix.lower() not in SUPPORTED_AUDIO_EXTENSIONS:
            continue

        relative_path = file_path.relative_to(audio_root).as_posix()
        entries.append(
            {
                "name": file_path.name,
                "relativePath": relative_path,
                "url": f"/audio/{relative_path}",
            }
        )

    return jsonify(
        format_success_response(
            {
                "items": entries,
                "count": len(entries),
            }
        )
    )


@static_bp.route("/public/<path:path>")
def serve_public(path):
    static_folder = _get_frontend_static_folder()
    if static_folder is None:
        return "Frontend assets are not built yet", 503
    try:
        return send_from_directory(static_folder, path)
    except Exception:
        placeholder_path = os.path.join(static_folder, "placeholder.svg")
        if not os.path.exists(placeholder_path):
            return "Placeholder not found", 404

        if path.endswith((".mp3", ".mp4")):
            return "Media file not found", 404
        else:
            return send_file(placeholder_path, mimetype="image/svg+xml")


@static_bp.route("/", defaults={"path": ""})
@static_bp.route("/<path:path>")
def serve_react_app(path):
    static_folder = _get_frontend_static_folder()
    if static_folder is None:
        return "Frontend assets are not built yet. Please run `npm run build` first.", 503
    if path and os.path.exists(os.path.join(static_folder, path)):
        return send_from_directory(static_folder, path)
    else:
        return send_from_directory(static_folder, "index.html")
