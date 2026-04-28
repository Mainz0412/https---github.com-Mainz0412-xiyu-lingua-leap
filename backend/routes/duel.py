import time
import random
from flask import Blueprint, request, jsonify
from typing import Dict, Any
from .helpers import format_success_response, format_error_response
from models import DuelPhrase

duel_bp = Blueprint("duel_bp", __name__, url_prefix="/api/duel")

# --- Chinese Duel game data (moved from app.py) ---
active_duels: Dict[str, Dict[str, Any]] = {}


@duel_bp.route("/start", methods=["POST"])
def duel_start():
    json_data = request.json
    if not json_data:
        return jsonify(
            *format_error_response("Request body must be JSON", "INVALID_REQUEST")
        )

    players = json_data.get("players", [])
    target_score = int(json_data.get("targetScore", 3))
    if not isinstance(players, list) or len(players) == 0:
        return jsonify(*format_error_response("玩家列表不能为空", "BAD_REQUEST"))

    try:
        # 从数据库中随机选择一个对决短语
        phrases = DuelPhrase.query.all()
        if not phrases:
            return jsonify(*format_error_response("没有可用的对决短语", "NO_DATA"))

        phrase_obj = random.choice(phrases)
        phrase = phrase_obj.phrase

        duel_id = f"duel_{int(time.time())}_{random.randint(100, 999)}"
        active_duels[duel_id] = {
            "players": {p: 0 for p in players},
            "phrase": phrase,
            "target": target_score,
        }

        response_data = {
            "duelId": duel_id,
            "phrase": phrase,
            "players": players,
            "scores": active_duels[duel_id]["players"],
            "targetScore": target_score,
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"开始对决失败: {str(e)}", "DATABASE_ERROR")
        )


@duel_bp.route("/submit", methods=["POST"])
def duel_submit():
    # Note: This endpoint uses form data in the original implementation
    duel_id = request.form.get("duel_id")
    player = request.form.get("player")
    if not duel_id or not player:
        return jsonify(*format_error_response("缺少决斗信息", "BAD_REQUEST"))

    duel = active_duels.get(duel_id)
    if duel is None or player not in duel["players"]:
        return jsonify(*format_error_response("无效的决斗或玩家", "NOT_FOUND"))

    try:
        # Mock scoring based on uploaded audio (ignored here)
        score = random.randint(60, 100)
        if score >= 80:
            duel["players"][player] += 1

        game_over = False
        winner = None
        if duel["players"][player] >= duel.get("target", 3):
            game_over = True
            winner = player
            active_duels.pop(duel_id, None)

        next_phrase = ""
        if not game_over:
            # 从数据库中随机选择下一个对决短语
            phrases = DuelPhrase.query.all()
            if phrases:
                phrase_obj = random.choice(phrases)
                next_phrase = phrase_obj.phrase
                duel["phrase"] = next_phrase

        response_data = {
            "score": score,
            "nextPhrase": next_phrase,
            "scores": duel["players"],
            "gameOver": game_over,
            "winner": winner,
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return jsonify(
            *format_error_response(f"提交对决失败: {str(e)}", "DATABASE_ERROR")
        )
