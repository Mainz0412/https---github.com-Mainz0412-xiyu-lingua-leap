import os
from flask import Blueprint, send_from_directory

videos_bp = Blueprint("videos_bp", __name__, url_prefix="/api/videos")

# 获取 'backend' 目录的绝对路径
# __file__ -> backend/routes/videos.py
# os.path.dirname(__file__) -> backend/routes
# os.path.dirname(os.path.dirname(__file__)) -> backend
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEO_FOLDER = os.path.join(backend_dir, "videos")


@videos_bp.route("/<path:filename>")
def serve_video(filename):
    """
    从 'backend/videos' 目录提供视频文件。
    """
    # 确保 videos 文件夹存在
    if not os.path.exists(VIDEO_FOLDER):
        os.makedirs(VIDEO_FOLDER)
        print(f"Created directory: {VIDEO_FOLDER}")
        # 在实际应用中，这里应该返回404，但为了开发方便，我们只打印日志
        # return "Video folder not found.", 404

    return send_from_directory(VIDEO_FOLDER, filename)
