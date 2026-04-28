import secrets
import time
from pathlib import Path
from typing import Any, Dict, Tuple

from werkzeug.utils import secure_filename

# Configure allowed audio file types
ALLOWED_AUDIO_EXTENSIONS = set(["wav", "mp3", "ogg", "flac", "mp4", "webm"])


def allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_AUDIO_EXTENSIONS
    )


def build_unique_upload_filename(
    filename: str, fallback_stem: str = "upload"
) -> str:
    safe_name = secure_filename(filename)
    name_path = Path(safe_name)
    stem = name_path.stem or fallback_stem
    suffix = name_path.suffix.lower()
    unique_suffix = f"{int(time.time() * 1000)}-{secrets.token_hex(4)}"
    return f"{stem}-{unique_suffix}{suffix}"


def format_success_response(data: Any) -> Dict[str, Any]:
    return {"success": True, "data": data, "message": "操作成功", "errors": None}


def format_error_response(
    message: str, code: str = "ERROR", status_code: int = 400
) -> Tuple[Dict[str, Any], int]:
    return {
        "success": False,
        "data": None,
        "message": message,
        "errors": {"code": code, "details": message},
    }, status_code
