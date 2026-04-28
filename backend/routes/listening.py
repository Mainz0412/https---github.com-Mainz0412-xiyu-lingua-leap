from flask import Blueprint, jsonify, request
from .helpers import format_success_response, format_error_response
from models import db, ListeningCategory, ListeningItem, DailyListeningSummary

listening_bp = Blueprint("listening_bp", __name__, url_prefix="/api/listening")


@listening_bp.route("/daily-summary", methods=["GET"])
def listening_daily_summary():
    """获取每日听力摘要"""
    summaries = DailyListeningSummary.query.all()
    summary_list = [summary.summary for summary in summaries]
    return jsonify(format_success_response(summary_list))


@listening_bp.route("/recommendations", methods=["GET"])
def listening_recommendations():
    """获取听力推荐项目 - 按播放次数排序"""
    items = ListeningItem.query.order_by(ListeningItem.play_count.desc()).limit(6).all()
    recommendations = [item.to_dict() for item in items]
    return jsonify(format_success_response(recommendations))


@listening_bp.route("/hsk-sets", methods=["GET"])
def listening_hsk_sets():
    """获取HSK听力项目"""
    # 假设 "HSK真题" 分类的ID是6
    hsk_category_id = 6
    items = (
        ListeningItem.query.filter_by(category_id=hsk_category_id)
        .order_by(ListeningItem.title)
        .all()
    )
    hsk_sets = [item.to_dict() for item in items]
    return jsonify(format_success_response(hsk_sets))


@listening_bp.route("/categories", methods=["GET"])
def listening_categories():
    """获取听力分类"""
    categories = ListeningCategory.query.all()
    category_list = [category.to_dict() for category in categories]
    return jsonify(format_success_response(category_list))


@listening_bp.route("/<int:item_id>", methods=["GET"])
def listening_detail(item_id: int):
    """获取听力项目详情"""
    item = ListeningItem.query.get(item_id)
    if not item:
        return jsonify(*format_error_response("听力项目未找到", "NOT_FOUND", 404))
    return jsonify(format_success_response(item.to_dict()))


@listening_bp.route("/<int:item_id>/related", methods=["GET"])
def listening_related(item_id: int):
    """获取相关听力内容 (基于同一分类)"""
    item = ListeningItem.query.get(item_id)
    if not item or not item.category_id:
        return jsonify(format_success_response([]))

    related_items = (
        ListeningItem.query.filter(
            ListeningItem.category_id == item.category_id,
            ListeningItem.id != item_id,
        )
        .limit(3)
        .all()
    )
    return jsonify(format_success_response([item.to_dict() for item in related_items]))


@listening_bp.route("/<int:item_id>/comments", methods=["GET", "POST"])
def listening_comments(item_id: int):
    """获取和添加听力评论 (当前为模拟)"""
    # 注意：评论功能尚未连接到数据库
    if request.method == "POST":
        return jsonify(
            format_success_response(
                {
                    "id": 99,
                    "author": {"name": "当前用户", "avatar": ""},
                    "content": "评论成功！",
                    "timestamp": "刚刚",
                    "likes": 0,
                }
            )
        )
    return jsonify(format_success_response([]))


@listening_bp.route("/<int:item_id>/like", methods=["POST"])
def listening_like(item_id: int):
    """为听力项目点赞"""
    item = ListeningItem.query.get(item_id)
    if not item:
        return jsonify(*format_error_response("听力项目未找到", "NOT_FOUND", 404))

    item.likes = (item.likes or 0) + 1
    db.session.commit()
    return jsonify(format_success_response({"likes": item.likes}))


@listening_bp.route("/daily-overview", methods=["GET"])
def listening_daily_overview():
    """获取每日概览数据"""
    daily_overview = {
        "id": 1,
        "title": "昨日全站内容精华回顾",
        "description": "AI为您整理社区热帖、词典新词、听力佳作...",
        "imageUrl": "/public/listening-topic.jpg",
    }
    return jsonify(format_success_response(daily_overview))
