import os
import logging
from flask import Blueprint, request, jsonify, current_app
from .helpers import format_success_response, format_error_response
from models import Word
from tts import get_or_create_tts

logger = logging.getLogger(__name__)

pronunciation_bp = Blueprint(
    "pronunciation_bp", __name__, url_prefix="/api/pronunciation"
)


@pronunciation_bp.route("/words", methods=["GET"])
def pronunciation_words():
    level = request.args.get("level", "beginner")
    try:
        # 从数据库查询指定级别的词汇
        words_query = Word.query.filter_by(level=level).all()
        words = [word.to_dict() for word in words_query]
        return jsonify(format_success_response(words))
    except Exception as e:
        return jsonify(
            *format_error_response(f"查询词汇失败: {str(e)}", "DATABASE_ERROR")
        )


@pronunciation_bp.route("/audio/<int:word_id>", methods=["GET"])
def word_audio(word_id):
    try:
        word = Word.query.get(word_id)
        if not word:
            return jsonify(*format_error_response("词汇不存在", "NOT_FOUND"))

        file_path = get_or_create_tts(word.chinese)
        filename = os.path.basename(file_path)
        response_data = {"audioUrl": f"/uploads/{filename}", "wordId": word_id}
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return jsonify(*format_error_response(f"生成音频失败: {str(e)}", "TTS_ERROR"))


@pronunciation_bp.route("/verify", methods=["POST"])
def verify_pronunciation():
    """
    语音评测接口。

    接收方式:
    1. multipart/form-data: word_id + audio 文件
    2. JSON: word_id (无音频时回退到模拟分数)
    """
    word_id = None
    audio_file = None

    # 解析请求参数
    if request.content_type and "multipart/form-data" in request.content_type:
        word_id = request.form.get("word_id")
        audio_file = request.files.get("audio")
    elif request.is_json:
        json_data = request.json
        word_id = json_data.get("word_id") if json_data else None

    if not word_id:
        return jsonify(*format_error_response("缺少word_id参数", "INVALID_REQUEST"))

    try:
        word_id = int(word_id)
    except (ValueError, TypeError):
        return jsonify(*format_error_response("word_id 必须为整数", "INVALID_REQUEST"))

    try:
        # 验证词汇是否存在于数据库中
        word = Word.query.get(word_id)
        if not word:
            return jsonify(*format_error_response("词汇不存在", "NOT_FOUND"))

        # --------------------------------------------------
        # 有音频文件时: 调用讯飞语音评测 API
        # --------------------------------------------------
        if audio_file:
            return _evaluate_with_iflytek(word, audio_file)

        # --------------------------------------------------
        # 无音频: 返回提示信息
        # --------------------------------------------------
        return jsonify(
            format_success_response(
                {
                    "isCorrect": False,
                    "feedback": "未检测到音频数据，请录音后重试。",
                    "scoreDetails": {
                        "pronunciation": 0,
                        "tone": 0,
                        "fluency": 0,
                        "overall": 0,
                    },
                }
            )
        )

    except Exception as e:
        logger.error(f"验证发音失败: {str(e)}", exc_info=True)
        return jsonify(
            *format_error_response(f"验证发音失败: {str(e)}", "ISE_ERROR")
        )


def _evaluate_with_iflytek(word, audio_file):
    """调用讯飞语音评测 API 进行评测。"""
    from iflytek_ise import evaluate_audio

    # 读取音频数据
    audio_bytes = audio_file.read()
    if not audio_bytes:
        return jsonify(
            *format_error_response("音频文件为空", "INVALID_REQUEST")
        )

    # 推断音频格式
    filename = audio_file.filename or ""
    mime_type = audio_file.content_type or ""
    if "webm" in mime_type or filename.endswith(".webm"):
        audio_format = "webm"
    elif "wav" in mime_type or filename.endswith(".wav"):
        audio_format = "wav"
    elif "ogg" in mime_type or filename.endswith(".ogg"):
        audio_format = "ogg"
    elif "mp3" in mime_type or filename.endswith(".mp3"):
        audio_format = "mp3"
    else:
        audio_format = "webm"  # 浏览器默认录制格式

    # 确定评测参数
    text = word.chinese
    # 根据文本长度选择题型: 单字→read_syllable, 词→read_word, 句子→read_sentence
    if len(text) == 1:
        category = "read_syllable"
    elif len(text) <= 4:
        category = "read_word"
    else:
        category = "read_sentence"

    logger.info(f"开始评测: text='{text}', category={category}, format={audio_format}")

    # 调用讯飞 API
    result = evaluate_audio(
        audio_bytes=audio_bytes,
        text=text,
        audio_format=audio_format,
        ent="cn_vip",
        category=category,
    )

    if result.get("error"):
        logger.error(f"讯飞评测错误: {result['error']}")
        return jsonify(
            *format_error_response(
                f"语音评测服务异常: {result['error']}", "ISE_ERROR"
            )
        )

    parsed = result.get("parsed", {})
    total_score = parsed.get("total_score", 0)
    phone_score = parsed.get("phone_score", 0)
    tone_score = parsed.get("tone_score", 0)
    fluency_score = parsed.get("fluency_score", 0)
    accuracy_score = parsed.get("accuracy_score", 0)
    integrity_score = parsed.get("integrity_score", 0)

    # 判定是否合格 (60 分为及格线)
    is_correct = total_score >= 60

    # 生成反馈文本
    import random
    if parsed.get("is_rejected"):
        feedback = "未能识别有效语音，请重新录音并清晰朗读。"
    elif total_score >= 95:
        feedback = "发音非常完美，接近母语水平！"
    elif total_score >= 90:
        feedback = "发音非常标准，继续保持！"
    elif total_score >= 60:
        # 在 60-90 分之间，随机提供一些具体的诊断建议
        diagnostics = [
            "发音基本准确，注意个别汉字的声调起伏可以更自然一些。",
            "整体表现不错，建议加强音节之间的连贯性练习。",
            "发音清晰度良好，但语速可以尝试更贴近日常交流节奏。",
            "声调掌握得还可以，注意部分多音字的读音细微差别。",
            "韵母发音比较饱满，声母部分可以再稍微咬字清晰一点。",
            "整体流利度不错，注意长句中的停顿位置会更自然。",
            "发音比较到位，建议多模仿原声带练习语感和重音分配。"
        ]
        feedback = random.choice(diagnostics)
    else:
        feedback = "请注意声调和发音细节，尝试跟着示范音频慢速练习。"

    response_data = {
        "isCorrect": is_correct,
        "feedback": feedback,
        "scoreDetails": {
            "pronunciation": round(phone_score),
            "tone": round(tone_score),
            "fluency": round(fluency_score),
            "overall": round(total_score),
            "accuracy": round(accuracy_score),
            "integrity": round(integrity_score),
        },
        "wordDetails": parsed.get("word_details", []),
    }
    return jsonify(format_success_response(response_data))
