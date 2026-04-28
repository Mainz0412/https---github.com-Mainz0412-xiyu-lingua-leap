import asyncio
import hashlib
import os
from flask import current_app
import edge_tts


async def _generate_async(text: str, file_path: str) -> None:
    communicate = edge_tts.Communicate(text, voice="zh-CN-XiaoxiaoNeural")
    await communicate.save(file_path)


def get_or_create_tts(text: str) -> str:
    """Return path to generated audio file for given text, generating if needed."""
    normalized_text = (text or "").strip()
    if not normalized_text:
        raise ValueError("text is required for tts generation")

    # 使用 ASCII 安全文件名，避免中文文件名在 URL/代理链路中的兼容问题
    digest = hashlib.sha256(normalized_text.encode("utf-8")).hexdigest()[:20]
    file_name = f"tts-{digest}.mp3"
    upload_folder = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)
    file_path = os.path.join(upload_folder, file_name)

    if not os.path.exists(file_path):
        asyncio.run(_generate_async(normalized_text, file_path))
    return file_path
