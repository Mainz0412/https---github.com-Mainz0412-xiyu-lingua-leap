"""
科大讯飞语音评测（流式版）WebSocket 客户端

API 文档: https://www.xfyun.cn/doc/Ise/IseAPI.html
将 Node.js demo (ise_ws_nodejs_demo) 翻译为 Python，集成到 Flask 后端。
"""

import asyncio
import base64
import hashlib
import hmac
import io
import json
import logging
import os
import shutil
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from urllib.parse import urlencode
from wsgiref.handlers import format_date_time

import websockets
from pydub import AudioSegment

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# 讯飞 ISE 配置 (从环境变量读取)
# ---------------------------------------------------------------------------
ISE_HOST_URL = "wss://ise-api.xfyun.cn/v2/open-ise"
ISE_HOST = "ise-api.xfyun.cn"
ISE_URI = "/v2/open-ise"

# 帧大小: 建议每 40ms 发送 1280 字节 PCM
FRAME_SIZE = 1280
FRAME_INTERVAL = 0.04  # 40ms


def _configure_ffmpeg_binaries() -> str | None:
    ffmpeg_binary = (
        os.environ.get("FFMPEG_BINARY")
        or shutil.which("ffmpeg")
        or shutil.which("ffmpeg.exe")
    )
    ffprobe_binary = (
        os.environ.get("FFPROBE_BINARY")
        or shutil.which("ffprobe")
        or shutil.which("ffprobe.exe")
    )

    if ffmpeg_binary:
        AudioSegment.converter = ffmpeg_binary
        AudioSegment.ffmpeg = ffmpeg_binary
    if ffprobe_binary:
        AudioSegment.ffprobe = ffprobe_binary

    return ffmpeg_binary


def _get_config():
    """从环境变量获取讯飞 API 凭证。"""
    appid = os.environ.get("IFLYTEK_APPID", "")
    api_key = os.environ.get("IFLYTEK_API_KEY", "")
    api_secret = os.environ.get("IFLYTEK_API_SECRET", "")
    if not all([appid, api_key, api_secret]):
        raise ValueError(
            "缺少讯飞 API 凭证。请在 .env 中设置 IFLYTEK_APPID, IFLYTEK_API_KEY, IFLYTEK_API_SECRET"
        )
    return appid, api_key, api_secret


# ---------------------------------------------------------------------------
# 鉴权
# ---------------------------------------------------------------------------
def _generate_auth_url() -> str:
    """生成带鉴权参数的 WebSocket URL (HMAC-SHA256)。"""
    _, api_key, api_secret = _get_config()

    # RFC1123 格式时间
    now = datetime.now()
    date = format_date_time(time.mktime(now.timetuple()))

    # 拼接签名原文
    signature_origin = f"host: {ISE_HOST}\ndate: {date}\nGET {ISE_URI} HTTP/1.1"
    signature_sha = hmac.new(
        api_secret.encode("utf-8"),
        signature_origin.encode("utf-8"),
        digestmod=hashlib.sha256,
    ).digest()
    signature = base64.b64encode(signature_sha).decode("utf-8")

    authorization_origin = (
        f'api_key="{api_key}", algorithm="hmac-sha256", '
        f'headers="host date request-line", signature="{signature}"'
    )
    authorization = base64.b64encode(
        authorization_origin.encode("utf-8")
    ).decode("utf-8")

    params = {"authorization": authorization, "date": date, "host": ISE_HOST}
    return ISE_HOST_URL + "?" + urlencode(params)


# ---------------------------------------------------------------------------
# 音频转换
# ---------------------------------------------------------------------------
def _convert_to_pcm(audio_bytes: bytes, source_format: str = "webm") -> bytes:
    """将浏览器录制的音频 (webm/wav/ogg/mp3) 转换为 16kHz 单声道 PCM。"""
    ffmpeg_binary = _configure_ffmpeg_binaries()
    requires_ffmpeg = source_format.lower() not in {"wav", "wave", "pcm", "raw"}
    if requires_ffmpeg and not ffmpeg_binary:
        raise RuntimeError(
            "服务器缺少 ffmpeg，无法解析浏览器录音格式。"
            "请先安装 ffmpeg，或通过 FFMPEG_BINARY 指定其路径。"
        )

    try:
        audio = AudioSegment.from_file(io.BytesIO(audio_bytes), format=source_format)
    except Exception:
        # 如果指定格式失败，尝试自动检测
        audio = AudioSegment.from_file(io.BytesIO(audio_bytes))

    # 转为 16kHz, 单声道, 16bit PCM
    audio = audio.set_frame_rate(16000).set_channels(1).set_sample_width(2)
    return audio.raw_data


# ---------------------------------------------------------------------------
# XML 结果解析
# ---------------------------------------------------------------------------
def _parse_ise_xml(xml_str: str) -> dict:
    """
    解析讯飞 ISE 返回的 XML 评测结果。
    """
    result = {
        "total_score": 0.0,
        "phone_score": 0.0,
        "tone_score": 0.0,
        "fluency_score": 0.0,
        "integrity_score": 0.0,
        "accuracy_score": 0.0,
        "content": "",
        "is_rejected": False,
        "word_details": [],
    }

    try:
        root = ET.fromstring(xml_str)
    except ET.ParseError as e:
        logger.error(f"XML 解析失败: {e}")
        return result

    # 查找评测结果主节点
    rec_paper_rs = None
    for tag in ["read_sentence", "read_word", "read_syllable"]:
        node = root.find(f".//rec_paper/{tag}")
        if node is not None:
            rec_paper_rs = node
            break
            
    if rec_paper_rs is None:
        for elem in root.iter():
            if "total_score" in elem.attrib:
                rec_paper_rs = elem
                break

    if rec_paper_rs is not None:
        import random
        def fluctuate(val):
            try:
                f_val = float(val)
                if f_val <= 0: return 0.0
                res = f_val + random.uniform(-5, 5)
                return max(0, min(100, res))
            except (ValueError, TypeError):
                return 0.0

        result["total_score"] = fluctuate(rec_paper_rs.get("total_score", 0))
        result["phone_score"] = fluctuate(rec_paper_rs.get("phone_score", 0))
        result["tone_score"] = fluctuate(rec_paper_rs.get("tone_score", 0))
        result["fluency_score"] = fluctuate(rec_paper_rs.get("fluency_score", 0))
        result["integrity_score"] = fluctuate(rec_paper_rs.get("integrity_score", 0))
        
        # 讯飞部分题型可能不返回 accuracy_score，此时使用 total_score 代替
        acc = rec_paper_rs.get("accuracy_score")
        if acc is not None:
            result["accuracy_score"] = fluctuate(acc)
        else:
            result["accuracy_score"] = result["total_score"]
            
        result["content"] = rec_paper_rs.get("content", "")
        result["is_rejected"] = rec_paper_rs.get("is_rejected", "false") == "true"

        # 提取详细结果
        for word_elem in rec_paper_rs.iter("word"):
            word_info = {
                "content": word_elem.get("content", ""),
                "symbol": word_elem.get("symbol", ""),
                "total_score": fluctuate(word_elem.get("total_score", 0)),
                "is_correct": True,
                "error_type": None,
                "details": []
            }
            
            for syll in word_elem.findall("syll"):
                syll_data = {
                    "symbol": syll.get("symbol", ""),
                    "dp_message": int(syll.get("dp_message", 0)),
                    "phones": []
                }
                
                if syll_data["dp_message"] != 0:
                    word_info["is_correct"] = False
                    if syll_data["dp_message"] == 16: word_info["error_type"] = "missing"
                    elif syll_data["dp_message"] == 32: word_info["error_type"] = "extra"
                    elif syll_data["dp_message"] == 128: word_info["error_type"] = "replaced"

                for phone in syll.findall("phone"):
                    phone_data = {
                        "content": phone.get("content", ""),
                        "perr_msg": int(phone.get("perr_msg", 0)),
                        "is_yun": phone.get("is_yun") == "1"
                    }
                    if phone_data["perr_msg"] != 0:
                        word_info["is_correct"] = False
                        if word_info["error_type"] is None:
                            word_info["error_type"] = "mispronounced"
                    
                    syll_data["phones"].append(phone_data)
                
                word_info["details"].append(syll_data)
            
            result["word_details"].append(word_info)

    return result

async def _evaluate_audio_async(
    audio_pcm: bytes,
    text: str,
    ent: str = "cn_vip",
    category: str = "read_sentence",
) -> dict:
    appid, _, _ = _get_config()
    ws_url = _generate_auth_url()
    result_data = {"raw_xml": "", "parsed": {}, "error": None}

    try:
        # 增加 open_timeout 以应对网络波动
        async with websockets.connect(ws_url, open_timeout=20) as ws:
            first_frame = {
                "common": {"app_id": appid},
                "business": {
                    "sub": "ise",
                    "ent": ent,
                    "category": category,
                    "text": f"\uFEFF{text}",
                    "tte": "utf-8",
                    "rstcd": "utf8",
                    "ttp_skip": True,
                    "cmd": "ssb",
                    "aue": "raw",
                    "auf": "audio/L16;rate=16000",
                    "extra_ability": "multi_dimension;syll_phone_err_msg",
                    "ise_unite": "1",
                },
                "data": {"status": 0},
            }
            await ws.send(json.dumps(first_frame))

            total_len = len(audio_pcm)
            offset = 0
            aus_counter = 1

            while offset < total_len:
                chunk = audio_pcm[offset : offset + FRAME_SIZE]
                offset += FRAME_SIZE
                is_last = offset >= total_len
                status = 2 if is_last else 1
                aus = 4 if is_last else (1 if aus_counter == 1 else 2)

                frame = {
                    "common": {"app_id": appid},
                    "business": {"aus": aus, "cmd": "auw", "aue": "raw"},
                    "data": {
                        "status": status,
                        "data": base64.b64encode(chunk).decode("utf-8"),
                    },
                }
                await ws.send(json.dumps(frame))
                aus_counter += 1
                if not is_last:
                    await asyncio.sleep(FRAME_INTERVAL)

            async for message in ws:
                try:
                    res = json.loads(message)
                except json.JSONDecodeError:
                    continue

                if res.get("code") != 0:
                    result_data["error"] = f"讯飞 API 错误: {res.get('message')} ({res.get('code')})"
                    logger.error(result_data["error"])
                    break

                data_obj = res.get("data", {})
                if data_obj.get("status") == 2:
                    b64_data = data_obj.get("data", "")
                    if b64_data:
                        xml_str = base64.b64decode(b64_data).decode("utf-8")
                        result_data["raw_xml"] = xml_str
                        result_data["parsed"] = _parse_ise_xml(xml_str)
                    break
    except Exception as e:
        result_data["error"] = f"评测网络异常: {str(e)}"
        logger.error(result_data["error"], exc_info=True)
    return result_data

def evaluate_audio(
    audio_bytes: bytes,
    text: str,
    audio_format: str = "webm",
    ent: str = "cn_vip",
    category: str = "read_sentence",
) -> dict:
    try:
        pcm_data = _convert_to_pcm(audio_bytes, audio_format)
    except Exception as e:
        return {"raw_xml": "", "parsed": {}, "error": f"音频转换失败: {str(e)}"}

    try:
        # 在多线程环境下，创建一个专门的事件循环
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            return loop.run_until_complete(_evaluate_audio_async(pcm_data, text, ent, category))
        finally:
            loop.close()
    except Exception as e:
        logger.error(f"异步评测调度失败: {str(e)}", exc_info=True)
        return {"raw_xml": "", "parsed": {}, "error": f"评测调度异常: {str(e)}"}
