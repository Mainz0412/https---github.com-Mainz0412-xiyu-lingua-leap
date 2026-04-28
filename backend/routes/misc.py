import os
import time
import random
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import text
from .helpers import format_success_response, format_error_response
from models import db, SceneStudy, Word, CultureCourse
from tts import get_or_create_tts

misc_bp = Blueprint("misc_bp", __name__, url_prefix="/api")


@misc_bp.route("/health", methods=["GET"])
def health_check():
    static_folder = current_app.static_folder
    frontend_ready = bool(
        static_folder and os.path.exists(os.path.join(static_folder, "index.html"))
    )
    upload_folder = current_app.config.get("UPLOAD_FOLDER", "")
    upload_ready = bool(upload_folder and os.path.isdir(upload_folder))

    database_ready = True
    database_error = None
    try:
        db.session.execute(text("SELECT 1"))
    except Exception as exc:
        database_ready = False
        database_error = str(exc)

    response_data = {
        "status": "ok" if database_ready else "degraded",
        "checks": {
            "database": database_ready,
            "uploads": upload_ready,
            "frontendBuild": frontend_ready,
        },
        "details": {
            "scheme": "https" if request.is_secure else "http",
            "uploadFolder": upload_folder,
            "staticFolder": static_folder,
            "databaseError": database_error,
        },
    }
    status_code = 200 if database_ready else 503
    return jsonify(format_success_response(response_data)), status_code


# Scene Studies
@misc_bp.route("/scenes/studies", methods=["GET"])
def scene_studies():
    level = request.args.get("level", "beginner")
    try:
        scenes = SceneStudy.query.filter_by(level=level).all()
        scenes_data = [scene.to_dict() for scene in scenes]
        return jsonify(format_success_response(scenes_data))
    except Exception as e:
        return jsonify(
            *format_error_response(
                f"获取场景学习数据失败: {str(e)}", "DATABASE_ERROR", 500
            )
        )


@misc_bp.route("/scenes", methods=["GET"])
def get_scenes():
    try:
        all_scenes = SceneStudy.query.all()
        scenes_summary = [
            {
                "id": scene.id,
                "title": scene.title,
                "description": scene.description,
                "image": scene.image,
                "level": scene.level,
            }
            for scene in all_scenes
        ]
        return jsonify(format_success_response(scenes_summary))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取场景列表失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@misc_bp.route("/scenes/<int:scene_id>", methods=["GET"])
def get_scene_detail(scene_id: int):
    try:
        scene = db.session.get(SceneStudy, scene_id)
        if scene:
            return jsonify(format_success_response(scene.to_dict()))
        else:
            return jsonify(
                *format_error_response(f"场景 ID {scene_id} 未找到", "NOT_FOUND", 404)
            )
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取场景详情失败: {str(e)}", "DATABASE_ERROR", 500)
        )


# Progress
@misc_bp.route("/progress/pronunciation", methods=["POST"])
def record_pronunciation_progress():
    data = request.json
    if not data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    response_data = {
        "updatedStats": {
            "totalCompleted": random.randint(10, 50),
            "streak": random.randint(1, 10),
            "lastAccessed": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "accuracyRate": random.randint(70, 95),
        }
    }
    return jsonify(format_success_response(response_data))


@misc_bp.route("/progress/video", methods=["POST"])
def record_video_progress():
    data = request.json
    if not data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    course_id = data.get("course_id")
    progress = data.get("progress", 0)
    current_time = data.get("current_time", 0)

    completion_status = "notStarted"
    if progress > 0:
        completion_status = "completed" if progress >= 95 else "inProgress"

    response_data = {
        "courseId": course_id,
        "lastPosition": current_time,
        "completionStatus": completion_status,
        "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    return jsonify(format_success_response(response_data))


# Content
@misc_bp.route("/content/recommendations", methods=["GET"])
def recommended_content():
    level = request.args.get("level", "beginner")
    try:
        # 从数据库获取推荐的词汇
        words_query = Word.query.filter_by(level=level).limit(5).all()
        words = [word.to_dict() for word in words_query]

        # 从数据库获取推荐的文化课程
        courses_query = CultureCourse.query.filter_by(level=level).limit(2).all()
        courses = [course.to_dict() for course in courses_query]

        # 从数据库获取推荐的场景学习
        scenes_query = SceneStudy.query.filter_by(level=level).limit(1).all()
        scenes = [scene.to_dict() for scene in scenes_query]

        response_data = {"words": words, "courses": courses, "scenes": scenes}
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取推荐内容失败: {str(e)}", "DATABASE_ERROR", 500)
        )


# Score
@misc_bp.route("/score/session/<session_id>", methods=["GET"])
def get_session_score(session_id: str):
    try:
        parts = session_id.split("_")
        session_type = parts[0] if len(parts) > 0 else "unknown"

        if session_type == "pronunciation":
            total_correct = random.randint(5, 10)
            total_questions = 10
            score_data = {
                "moduleType": session_type,
                "moduleTitle": "百字斩",
                "totalCorrect": total_correct,
                "totalQuestions": total_questions,
                "accuracy": round((total_correct / total_questions) * 100),
                "completionTime": random.randint(60000, 300000),
                "details": {
                    "pronunciationScore": random.randint(65, 90),
                    "toneScore": random.randint(60, 95),
                    "fluencyScore": random.randint(70, 95),
                },
                "nextLevelProgress": random.randint(20, 80),
                "streakDays": random.randint(1, 7),
                "xpEarned": total_correct * 10,
            }
        elif session_type == "culture":
            total_correct = random.randint(7, 15)
            total_questions = 15
            score_data = {
                "moduleType": session_type,
                "moduleTitle": "文化课程",
                "totalCorrect": total_correct,
                "totalQuestions": total_questions,
                "accuracy": round((total_correct / total_questions) * 100),
                "completionTime": random.randint(300000, 900000),
                "nextLevelProgress": random.randint(30, 90),
                "streakDays": random.randint(1, 10),
                "xpEarned": total_correct * 15,
            }
        else:
            total_correct = random.randint(3, 8)
            total_questions = 8
            score_data = {
                "moduleType": session_type,
                "moduleTitle": "场景对话",
                "totalCorrect": total_correct,
                "totalQuestions": total_questions,
                "accuracy": round((total_correct / total_questions) * 100),
                "completionTime": random.randint(120000, 600000),
                "nextLevelProgress": random.randint(10, 70),
                "streakDays": random.randint(1, 5),
                "xpEarned": total_correct * 8,
            }
        return jsonify(format_success_response(score_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取分数数据失败: {str(e)}", "SCORE_ERROR", 500)
        )


# Video
@misc_bp.route("/video/related/<int:video_id>", methods=["GET"])
def related_videos(video_id):
    response_data = {
        "videos": [
            {
                "id": 101,
                "title": "中国传统节日：春节",
                "thumbnail": "/public/placeholder.svg",
                "duration": "10:30",
                "level": "beginner",
                "views": 1520,
            },
            {
                "id": 102,
                "title": "中国美食文化",
                "thumbnail": "/public/placeholder.svg",
                "duration": "15:45",
                "level": "beginner",
                "views": 2340,
            },
            {
                "id": 103,
                "title": "汉字的起源与演变",
                "thumbnail": "/public/placeholder.svg",
                "duration": "12:20",
                "level": "hsk1-2",
                "views": 986,
            },
        ]
    }
    return jsonify(format_success_response(response_data))


# Digital Human
@misc_bp.route("/digital-human/stream", methods=["POST"])
def digital_human_stream():
    data = request.json
    if not data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    message = data.get("message", "")
    emotion = data.get("emotion", "neutral")

    subtitles = []
    parts = message.split("，")
    start_time = 0
    for part in parts:
        subtitles.append({"text": part, "timestamp": start_time})
        start_time += 1000

    try:
        file_path = get_or_create_tts(message)
        filename = os.path.basename(file_path)
        response_data = {
            "videoUrl": f"/public/placeholder.svg?emotion={emotion}&message={message}",
            "audioUrl": f"/uploads/{filename}",
            "state": emotion,
            "subtitles": subtitles,
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return jsonify(*format_error_response(f"生成音频失败: {str(e)}", "TTS_ERROR"))
