from flask import Blueprint, request, jsonify, session, current_app
from typing import cast
import os
from .helpers import (
    build_unique_upload_filename,
    format_success_response,
    format_error_response,
)

ai_chat_bp = Blueprint("ai_chat_bp", __name__, url_prefix="/api/ai")

# 对话剧本
# 我们将视频文件放在一个新的 `backend/videos` 目录下，并通过一个新的静态路由提供服务
CONVERSATION_SCRIPT = [
    {
        "reply": "你好！我是西芋老师，你的专属中文学习伙伴。今天想聊点什么呢？",
        "video_url": "/api/videos/greeting.mp4",
        "recommended_questions": [
            "我们可以聊聊中国传统节日吗？",
            "我想知道怎么提高中文水平。",
        ],
    },
    {
        "reply": "当然！比如我们可以聊聊端午节。端午节最重要的习俗之一就是吃粽子和赛龙舟，这是为了纪念伟大的诗人屈原。",
        "video_url": "/api/videos/duanwu_intro.mp4",
        "recommended_questions": [
            "听起来很有趣，多讲讲粽子吧！",
            "赛龙舟是什么样的活动？",
            "屈原是谁？",
        ],
    },
    {
        "reply": "相传屈原投江后，人们为了不让鱼虾吃掉他的身体，就向江里投粽子。赛龙舟也是为了驱散江中的鱼群。这个故事体现了人们对爱国诗人的崇敬。",
        "video_url": "/api/videos/quyuan_story.mp4",
        "recommended_questions": [
            "原来如此！那粽子有什么特别的吗？",
            "这个故事真感人。",
        ],
    },
    {
        "reply": "中国南北方的粽子口味差异很大。北方多是甜粽，比如红枣粽；南方则咸甜都有，像咸肉粽、蛋黄粽就非常受欢迎。你喜欢甜的还是咸的？",
        "video_url": "/api/videos/zongzi_diff.mp4",
        "recommended_questions": [
            "我更喜欢甜的！",
            "咸的听起来不错！",
            "我们换个话题吧。",
        ],
    },
    {
        "reply": "好的，我们随时可以开始新的话题。今天还想聊点什么呢？",
        "video_url": "/api/videos/greeting.mp4",  # 回到欢迎视频
        "recommended_questions": [
            "我们可以聊聊中国传统节日吗？",
            "我想知道怎么提高中文水平。",
        ],
    },
]


@ai_chat_bp.route("/chat", methods=["POST"])
def ai_chat():
    """
    处理AI聊天请求，基于会话中的对话轮次推进剧本。
    """
    # 检查是否是首次请求 (由前端在页面加载时发送)
    is_initial_request = False
    content_type = request.content_type or ""
    if content_type.startswith("application/json"):
        data = request.json or {}
        is_initial_request = data.get("initial", False)

    if is_initial_request:
        session["turn_index"] = 0

    # 从会话中获取当前轮次，默认为0
    turn_index = session.get("turn_index", 0)

    # 处理语音文件上传
    if "audio" in request.files:
        audio_file = request.files["audio"]
        if audio_file.filename:
            # 在实际应用中，这里可以进行语音转文字等处理
            # 目前我们只保存文件
            upload_folder = current_app.config["UPLOAD_FOLDER"]
            os.makedirs(upload_folder, exist_ok=True)

            filename = build_unique_upload_filename(
                audio_file.filename, "ai-chat-audio"
            )
            audio_file.save(os.path.join(upload_folder, filename))

    # 根据轮次获取剧本内容
    script_entry = CONVERSATION_SCRIPT[turn_index]

    # 推进对话轮次，如果到结尾则循环回开头
    next_turn_index = (turn_index + 1) % len(CONVERSATION_SCRIPT)
    session["turn_index"] = next_turn_index

    response_data = {
        "reply": script_entry["reply"],
        "videoUrl": script_entry["video_url"],
        "recommendedQuestions": script_entry["recommended_questions"],
    }

    return jsonify(format_success_response(response_data))
