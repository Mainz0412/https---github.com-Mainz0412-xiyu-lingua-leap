from flask import Blueprint, jsonify
from .helpers import format_success_response, format_error_response
from models import db, CultureCourse

culture_bp = Blueprint("culture_bp", __name__, url_prefix="/api/culture-courses")


@culture_bp.route("", methods=["GET"])
def get_all_culture_courses():
    """获取所有文化课程的列表"""
    try:
        courses = CultureCourse.query.all()
        courses_data = [course.to_dict() for course in courses]
        return jsonify(format_success_response(courses_data))
    except Exception as e:
        return jsonify(
            *format_error_response(
                f"获取文化课程列表失败: {str(e)}", "DATABASE_ERROR", 500
            )
        )


@culture_bp.route("/<int:course_id>", methods=["GET"])
def get_culture_course_detail(course_id: int):
    """根据ID获取特定文化课程的详细元数据"""
    try:
        course = db.session.get(CultureCourse, course_id)
        if course:
            return jsonify(format_success_response(course.to_dict()))
        else:
            return jsonify(
                *format_error_response(
                    f"文化课程 ID {course_id} 未找到", "NOT_FOUND", 404
                )
            )
    except Exception as e:
        return jsonify(
            *format_error_response(
                f"获取文化课程详情失败: {str(e)}", "DATABASE_ERROR", 500
            )
        )


@culture_bp.route("/<int:course_id>/video", methods=["GET"])
def course_video(course_id: int):
    try:
        course = db.session.get(CultureCourse, course_id)
        if not course:
            return jsonify(
                *format_error_response(
                    f"文化课程 ID {course_id} 未找到", "NOT_FOUND", 404
                )
            )
    except Exception as e:
        return jsonify(
            *format_error_response(f"查询文化课程失败: {str(e)}", "DATABASE_ERROR", 500)
        )

    video_data = {
        "videoUrl": f"/public/videos/course-{course_id}.mp4",  # Mock URL
        "subtitles": [
            {"text": "欢迎学习这门课程", "startTime": 0, "endTime": 3},
            {"text": "中国文化源远流长", "startTime": 3, "endTime": 6},
            {"text": "今天我们将探讨其丰富的内涵", "startTime": 6, "endTime": 10},
        ],
        "transcript": (
            "欢迎学习这门课程。中国文化源远流长，今天我们将探讨其丰富的内涵..."
        ),
        "relatedResources": [
            {
                "title": "中国传统文化概览",
                "url": "/resources/culture-overview.pdf",
                "type": "pdf",
            },
            {
                "title": "文化词汇表",
                "url": "/resources/culture-vocabulary.pdf",
                "type": "pdf",
            },
            {"title": "课后练习", "url": "/exercises/culture-quiz", "type": "quiz"},
        ],
    }
    return jsonify(format_success_response(video_data))
