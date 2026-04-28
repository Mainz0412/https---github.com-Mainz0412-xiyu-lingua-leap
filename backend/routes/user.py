import random
import time
from flask import Blueprint, request, jsonify
from models import db, User
from .helpers import format_success_response, format_error_response

user_bp = Blueprint("user_bp", __name__, url_prefix="/api/users")


@user_bp.route("/register", methods=["POST"])
def register_user():
    data = request.json
    if not data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    if not username or not email or not password:
        return jsonify(*format_error_response("缺少必要的字段", "INVALID_REQUEST"))

    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify(*format_error_response("用户已存在", "USER_EXISTS", 400))

    user = User(username=username, email=email)  # type: ignore[call-arg]
    user.set_password(password)
    user.avatar = data.get("avatar")
    db.session.add(user)
    db.session.commit()
    return jsonify(format_success_response(user.to_dict()))


@user_bp.route("/login", methods=["POST"])
def login_user():
    data = request.json
    if not data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify(*format_error_response("缺少邮箱或密码", "INVALID_REQUEST"))

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify(*format_error_response("邮箱或密码错误", "AUTH_FAILED", 401))

    return jsonify(format_success_response(user.to_dict()))


@user_bp.route("/profile", methods=["GET", "PUT"])
def user_profile():
    if request.method == "GET":
        user_id = request.args.get("user_id")
        if not user_id:
            return jsonify(*format_error_response("缺少user_id参数", "INVALID_REQUEST"))
        user = User.query.get(user_id)
        if not user:
            return jsonify(*format_error_response("用户不存在", "NOT_FOUND", 404))
        return jsonify(format_success_response(user.to_dict()))
    else:  # PUT 更新基本信息
        data = request.json
        if not data:
            return jsonify(
                *format_error_response("Request body must be JSON", "INVALID_REQUEST")
            )
        user_id = data.get("user_id")
        user = User.query.get(user_id)
        if not user:
            return jsonify(*format_error_response("用户不存在", "NOT_FOUND", 404))
        user.username = data.get("username", user.username)
        user.avatar = data.get("avatar", user.avatar)
        db.session.commit()
        return jsonify(format_success_response(user.to_dict()))


@user_bp.route("/stats", methods=["GET"])
def user_stats():
    response_data = {
        "totalWords": 100,
        "completedWords": random.randint(10, 80),
        "totalExerciseTime": random.randint(300, 3600),  # seconds
        "accuracyRate": random.randint(70, 95),
        "streak": random.randint(1, 30),
        "lastLogin": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    return jsonify(format_success_response(response_data))
