import os
import random
import json
import subprocess
from functools import lru_cache
from pathlib import Path

from flask import Blueprint, request, jsonify
from .helpers import format_success_response, format_error_response
from models import DictionaryEntry
from sqlalchemy import or_
from tts import get_or_create_tts

dictionary_bp = Blueprint("dictionary_bp", __name__, url_prefix="/api/dictionary")
PROJECT_ROOT = Path(__file__).resolve().parents[2]
CEDICT_LOOKUP_SCRIPT = PROJECT_ROOT / "backend" / "scripts" / "lookup_cedict.mjs"


def _error_response(message: str, code: str = "ERROR", status_code: int = 400):
    payload, http_status = format_error_response(message, code, status_code)
    return jsonify(payload), http_status


def _safe_int(value: str | None, default: int, minimum: int, maximum: int) -> int:
    try:
        parsed = int(value) if value is not None else default
    except (TypeError, ValueError):
        parsed = default
    return max(minimum, min(parsed, maximum))


def _paginate_entries(entries: list[dict], page: int, per_page: int) -> tuple[list[dict], int]:
    total = len(entries)
    start = (page - 1) * per_page
    end = start + per_page
    return entries[start:end], total


@lru_cache(maxsize=512)
def _lookup_cedict_entries(query: str) -> list[dict]:
    normalized_query = query.strip()
    if not normalized_query or not CEDICT_LOOKUP_SCRIPT.exists():
        return []

    completed = subprocess.run(
        ["node", str(CEDICT_LOOKUP_SCRIPT), normalized_query],
        capture_output=True,
        text=True,
        check=True,
        timeout=30,
    )
    raw_output = completed.stdout.strip()
    if not raw_output:
        return []

    raw_entries = json.loads(raw_output)
    if not isinstance(raw_entries, list):
        return []

    results: list[dict] = []
    for index, item in enumerate(raw_entries, start=1):
        if not isinstance(item, dict):
            continue

        word = (item.get("word") or normalized_query).strip()
        traditional = (item.get("traditional") or word).strip()
        pinyin = (item.get("pinyin") or item.get("pinyinNumbered") or "").strip()

        meanings = []
        raw_meanings = item.get("english")
        if isinstance(raw_meanings, list):
            for raw_meaning in raw_meanings:
                meaning = str(raw_meaning).strip()
                if meaning and meaning not in meanings:
                    meanings.append(meaning)

        results.append(
            {
                # 用负数 id 区分数据库词条 id，避免冲突
                "id": -index,
                "word": word,
                "traditional": traditional,
                "pinyin": pinyin,
                "definition": "；".join(meanings[:8]) if meanings else "暂无英文释义",
                "english": meanings,
                "example": f"繁体：{traditional}" if traditional != word else "",
                "image": None,
                "source": "cc-cedict",
            }
        )
    return results


def _query_local_dictionary(query: str):
    results_query = DictionaryEntry.query
    if query:
        results_query = results_query.filter(
            or_(
                DictionaryEntry.word.contains(query),
                DictionaryEntry.pinyin.contains(query),
                DictionaryEntry.definition.contains(query),
            )
        )
    return results_query


@dictionary_bp.route("/search", methods=["GET"])
def dictionary_search():
    """搜索词典条目并支持分页"""
    query = request.args.get("q", "").strip()
    page = _safe_int(request.args.get("page"), default=1, minimum=1, maximum=9999)
    per_page = _safe_int(
        request.args.get("per_page"), default=10, minimum=1, maximum=50
    )

    try:
        if query:
            cedict_entries = []
            try:
                cedict_entries = _lookup_cedict_entries(query)
            except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
                print(f"CC-CEDICT 查询失败，自动回退本地词典: {exc}")
                if isinstance(exc, subprocess.CalledProcessError):
                    stderr = (exc.stderr or "").strip()
                    if stderr:
                        print(f"CC-CEDICT stderr: {stderr}")
            if cedict_entries:
                paged_entries, total = _paginate_entries(cedict_entries, page, per_page)
                response_data = {
                    "entries": paged_entries,
                    "total": total,
                    "page": page,
                    "per_page": per_page,
                }
                return jsonify(format_success_response(response_data))

        # 无查询词/CC-CEDICT 无结果时，回退到原有数据库词典
        results_query = _query_local_dictionary(query)
        pagination = results_query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        results = [{**entry.to_dict(), "source": "local"} for entry in pagination.items]
        response_data = {
            "entries": results,
            "total": pagination.total,
            "page": page,
            "per_page": per_page,
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return _error_response(f"搜索词典失败: {str(e)}", "DATABASE_ERROR")


@dictionary_bp.route("/pronounce", methods=["POST"])
def dictionary_pronounce():
    json_data = request.json
    if not json_data:
        return _error_response("Request body must be JSON", "INVALID_REQUEST")

    word_id = json_data.get("word_id")
    word = str(json_data.get("word", "")).strip()

    if not word and not word_id:
        return _error_response("缺少word或word_id参数", "INVALID_REQUEST")

    try:
        if not word:
            entry = DictionaryEntry.query.get(word_id)
            if not entry:
                return _error_response("词典条目不存在", "NOT_FOUND", 404)
            word = entry.word

        score = random.randint(60, 100)
        is_correct = score >= 70
        response_data = {
            "isCorrect": is_correct,
            "score": score,
            "word": word,
            "feedback": "发音不错！" if is_correct else "请注意声调。",
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return _error_response(f"发音验证失败: {str(e)}", "DATABASE_ERROR")


@dictionary_bp.route("/audio/<int:entry_id>", methods=["GET"])
def dictionary_audio(entry_id: int):
    try:
        entry = DictionaryEntry.query.get(entry_id)
        if not entry:
            return _error_response("词典条目不存在", "NOT_FOUND", 404)

        file_path = get_or_create_tts(entry.word)
        filename = os.path.basename(file_path)
        response_data = {"audioUrl": f"/uploads/{filename}", "wordId": entry_id}
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return _error_response(f"生成音频失败: {str(e)}", "TTS_ERROR", 502)


@dictionary_bp.route("/audio-by-word", methods=["POST"])
def dictionary_audio_by_word():
    json_data = request.json
    if not json_data:
        return _error_response("Request body must be JSON", "INVALID_REQUEST")

    word = str(json_data.get("word", "")).strip()
    if not word:
        return _error_response("缺少word参数", "INVALID_REQUEST")

    try:
        file_path = get_or_create_tts(word)
        filename = os.path.basename(file_path)
        response_data = {"audioUrl": f"/uploads/{filename}", "word": word}
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return _error_response(f"生成音频失败: {str(e)}", "TTS_ERROR", 502)


@dictionary_bp.route("/verify-strokes", methods=["POST"])
def dictionary_verify_strokes():
    json_data = request.json
    if not json_data:
        return _error_response("Request body must be JSON", "INVALID_REQUEST")

    word_id = json_data.get("word_id")
    word = str(json_data.get("word", "")).strip()
    if not word and not word_id:
        return _error_response("缺少word或word_id参数", "INVALID_REQUEST")

    try:
        if not word:
            entry = DictionaryEntry.query.get(word_id)
            if not entry:
                return _error_response("词典条目不存在", "NOT_FOUND", 404)
            word = entry.word

        response_data = {
            "correctOrder": True,
            "mistakes": [],
            "wordId": word_id,
            "word": word,
        }
        return jsonify(format_success_response(response_data))
    except Exception as e:
        return _error_response(f"笔画验证失败: {str(e)}", "DATABASE_ERROR")
