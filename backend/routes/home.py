from flask import Blueprint, jsonify
from .helpers import format_success_response, format_error_response
import random
from models import db, Post, ListeningItem, DictionaryEntry
from default_data import get_dictionary_entries

home_bp = Blueprint("home_bp", __name__, url_prefix="/api/home")


@home_bp.route("/hot-topics", methods=["GET"])
def get_hot_topics():
    """获取热议话题 - 从数据库中的帖子获取热门话题"""
    try:
        # 从数据库中获取最受欢迎的帖子作为热议话题
        hot_posts = Post.query.order_by(Post.likes.desc()).limit(5).all()

        # 如果数据库中没有足够的帖子，使用默认数据
        if len(hot_posts) < 5:
            default_topics = [
                {
                    "id": 1,
                    "title": "端午假期出游攻略",
                    "icon": "CalendarDays",
                    "tag": "旅行",
                    "url": "/community/1",
                },
                {
                    "id": 2,
                    "title": "屈原诗词深度解读",
                    "icon": "BookText",
                    "tag": "文学",
                    "url": "/community/2",
                },
                {
                    "id": 3,
                    "title": '"00后"职场黑话大揭秘',
                    "icon": "MessageSquareText",
                    "tag": "流行",
                    "url": "/community/3",
                },
                {
                    "id": 4,
                    "title": "淄博烧烤的文化现象",
                    "icon": "Sparkles",
                    "tag": "美食",
                    "url": "/community/4",
                },
                {
                    "id": 5,
                    "title": "AI如何改变学习方式",
                    "icon": "Lightbulb",
                    "tag": "科技",
                    "url": "/community/5",
                },
            ]
            return jsonify(format_success_response(default_topics))

        # 将帖子转换为热议话题格式
        hot_topics = []
        icons = [
            "CalendarDays",
            "BookText",
            "MessageSquareText",
            "Sparkles",
            "Lightbulb",
        ]
        tags = ["旅行", "文学", "流行", "美食", "科技"]

        for i, post in enumerate(hot_posts):
            topic = {
                "id": post.id,
                "title": post.title or post.content[:20] + "...",
                "icon": icons[i % len(icons)],
                "tag": tags[i % len(tags)],
                "url": f"/community/{post.id}",
            }
            hot_topics.append(topic)

        return jsonify(format_success_response(hot_topics))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取热议话题失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@home_bp.route("/daily-poetry", methods=["GET"])
def get_daily_poetry():
    """获取每日诗词 - 从词典条目中随机选择一个作为每日引言"""
    try:
        # 从数据库中随机选择一个词典条目作为每日诗词
        random_entry = DictionaryEntry.query.order_by(db.func.random()).first()

        if random_entry:
            daily_poetry = {
                "id": random_entry.id,
                "content": f"{random_entry.word}（{random_entry.pinyin}）",
                "author": "词典精选",
                "source": "西芋词典",
                "background": (
                    f"{random_entry.definition}。例句："
                    f"{random_entry.example or '暂无例句'}"
                ),
                "word": random_entry.word,
            }
        else:
            # 如果数据库中没有词典条目，使用默认数据
            daily_poetry = {
                "id": 1,
                "content": "门前艾蒲青翠，天淡纸鸢舞。",
                "author": "佚名",
                "source": "《端午》（节选）",
                "background": (
                    "这是一首描写端午节景象的诗句，艾蒲是端午节的传统装饰，"
                    "纸鸢即风筝，描绘了节日的美好氛围。"
                ),
                "word": "艾蒲",
            }

        return jsonify(format_success_response(daily_poetry))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取每日诗词失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@home_bp.route("/recommended-vocabulary", methods=["GET"])
def get_recommended_vocabulary():
    """获取推荐词汇 - 从词典条目中随机选择"""
    try:
        # 从数据库中随机选择2个词典条目作为推荐词汇
        recommended_entries = (
            DictionaryEntry.query.order_by(db.func.random()).limit(2).all()
        )

        if len(recommended_entries) >= 2:
            vocabulary_list = []
            for entry in recommended_entries:
                vocab_item = {
                    "id": entry.id,
                    "word": entry.word,
                    "pinyin": entry.pinyin,
                    "definition": entry.definition,
                    "example": entry.example or "",
                }
                vocabulary_list.append(vocab_item)
            return jsonify(format_success_response(vocabulary_list))
        else:
            # 如果数据库中词典条目不足，使用默认数据
            default_entries = random.sample(get_dictionary_entries(), k=2)
            return jsonify(format_success_response(default_entries))
    except Exception as e:
        return jsonify(
            *format_error_response(f"获取推荐词汇失败: {str(e)}", "DATABASE_ERROR", 500)
        )


@home_bp.route("/listening-items", methods=["GET"])
def get_listening_items():
    """获取首页的听力推荐项目 - 从数据库中按点赞数和播放量随机选择"""
    try:
        # 从数据库中获取评价最高的听力项目
        listening_items = (
            ListeningItem.query.order_by(
                ListeningItem.likes.desc(), ListeningItem.play_count.desc()
            )
            .limit(10)
            .all()
        )

        # 从中随机选择3个
        if len(listening_items) >= 3:
            selected_items = random.sample(listening_items, 3)
        else:
            selected_items = listening_items

        items_list = []
        icons = ["Newspaper", "Quote", "GraduationCap"]
        for i, item in enumerate(selected_items):
            listening_item = {
                "id": item.id,
                "title": item.title,
                "source": item.source or "未知来源",
                "icon": icons[i % len(icons)],
                "duration": item.duration or "未知",
            }
            items_list.append(listening_item)

        return jsonify(format_success_response(items_list))
    except Exception as e:
        return jsonify(
            *format_error_response(
                f"获取听力推荐项目失败: {str(e)}", "DATABASE_ERROR", 500
            )
        )
