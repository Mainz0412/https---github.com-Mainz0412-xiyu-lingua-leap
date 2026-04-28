import time
from flask import Blueprint, request, jsonify
from sqlalchemy.orm import joinedload
from models import db, User, Post, Comment
from .helpers import format_success_response, format_error_response

community_bp = Blueprint("community_bp", __name__, url_prefix="/api/community")


@community_bp.route("/posts", methods=["GET", "POST"])
def community_posts():
    if request.method == "POST":
        json_data = request.json
        if not json_data:
            return jsonify(
                *format_error_response("Request body must be JSON", "INVALID_REQUEST")
            )

        # 获取或创建用户
        author_name = json_data.get("author", "匿名")
        user = User.query.filter_by(username=author_name).first()
        if not user:
            user = User(  # type: ignore[call-arg]
                username=author_name,
                email=f"{int(time.time()*1000)}@anon.local",
                avatar=json_data.get("avatar") if json_data.get("avatar") else None,
            )
            user.set_password("anon")
            db.session.add(user)
            db.session.commit()

        # 创建新帖子
        new_post = Post(  # type: ignore[call-arg]
            title=json_data.get("title"),
            content=json_data.get("content", ""),
            image=json_data.get("image"),
            tags=",".join(json_data.get("tags", [])) if json_data.get("tags") else None,
            timestamp=int(time.time()),
            likes=0,
            user_id=user.id,
        )

        try:
            db.session.add(new_post)
            db.session.commit()
            return jsonify(format_success_response(new_post.to_dict()))
        except Exception as e:
            db.session.rollback()
            return jsonify(
                *format_error_response(f"创建帖子失败: {str(e)}", "DATABASE_ERROR", 500)
            )

    # GET 请求：获取所有帖子
    try:
        posts = (
            Post.query.options(joinedload(Post.author))  # type: ignore[attr-defined]
            .order_by(Post.timestamp.desc())
            .all()
        )
        posts_data = [post.to_dict() for post in posts]
        return jsonify(format_success_response(posts_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取帖子失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@community_bp.route("/posts/<int:post_id>", methods=["GET"])
def community_single_post(post_id: int):
    try:
        post = Post.query.options(joinedload(Post.author)).filter_by(id=post_id).first()  # type: ignore[attr-defined]
        if post:
            return jsonify(format_success_response(post.to_dict()))
        return jsonify(*format_error_response("帖子不存在", "NOT_FOUND", 404))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取帖子失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@community_bp.route("/posts/<int:post_id>/like", methods=["POST"])
def community_like(post_id: int):
    try:
        post = Post.query.filter_by(id=post_id).first()
        if post:
            post.likes = post.likes + 1
            db.session.commit()
            return jsonify(format_success_response(post.to_dict()))
        return jsonify(*format_error_response("帖子不存在", "NOT_FOUND", 404))
    except Exception as e:
        db.session.rollback()
        return jsonify(
            *format_error_response(f"点赞失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@community_bp.route("/posts/<int:post_id>/comments", methods=["GET", "POST"])
def community_comments(post_id: int):
    # 首先检查帖子是否存在
    post = Post.query.filter_by(id=post_id).first()
    if not post:
        return jsonify(*format_error_response("帖子不存在", "NOT_FOUND", 404))

    if request.method == "POST":
        json_data = request.json
        if not json_data:
            return jsonify(
                *format_error_response("Request body must be JSON", "INVALID_REQUEST")
            )

        # 获取或创建用户
        author_name = json_data.get("author", "匿名")
        user = User.query.filter_by(username=author_name).first()
        if not user:
            user = User(  # type: ignore[call-arg]
                username=author_name,
                email=f"{int(time.time()*1000)}@anon.local",
                avatar=None,
            )  # 明确设置为 None，以便前端 AvatarFallback 生效
            user.set_password("anon")
            db.session.add(user)
            db.session.commit()

        # 创建新评论
        comment = Comment(  # type: ignore[call-arg]
            content=json_data.get("content", ""),
            timestamp=int(time.time()),
            user_id=user.id,
            post_id=post_id,
        )

        try:
            db.session.add(comment)
            db.session.commit()
            return jsonify(format_success_response(comment.to_dict()))
        except Exception as e:
            db.session.rollback()
            return jsonify(
                *format_error_response(f"创建评论失败: {str(e)}", "DATABASE_ERROR", 500)
            )

    # GET 请求：获取帖子的所有评论
    try:
        comments = (
            Comment.query.options(joinedload(Comment.author))  # type: ignore[attr-defined]
            .filter_by(post_id=post_id)
            .order_by(Comment.timestamp.asc())
            .all()
        )
        comments_data = [comment.to_dict() for comment in comments]
        return jsonify(format_success_response(comments_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取评论失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@community_bp.route("/trending", methods=["GET"])
def community_trending():
    try:
        posts = (
            Post.query.options(joinedload(Post.author))  # type: ignore[attr-defined]
            .order_by(Post.likes.desc())
            .limit(10)
            .all()
        )
        posts_data = [post.to_dict() for post in posts]
        return jsonify(format_success_response(posts_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取热门帖子失败: {str(e)}", "DATABASE_ERROR", 500)
        )
