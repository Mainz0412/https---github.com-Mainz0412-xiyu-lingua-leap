"""
数据库初始化脚本 - 将默认数据加载到数据库
本项目采用数据库重新初始化策略，每次启动时重新创建表并填充数据
"""

from models import (
    db,
    Word,
    DictionaryEntry,
    DuelPhrase,
    CultureCourse,
    Tag,
    SceneStudy,
    Vocabulary,
    ListeningCategory,
    ListeningItem,
    DailyListeningSummary,
    User,
    Post,
    Comment,
)
from default_data import (
    get_pronunciation_words,
    get_dictionary_entries,
    get_duel_phrases,
    get_culture_courses,
    get_scene_studies,
    get_daily_listening_summary,
    get_listening_items_data,
    get_listening_categories,
)


def seed_words():
    """将发音词汇数据加载到数据库"""
    # 注意：这个函数需要在 Flask 应用上下文中调用

    # 检查是否已经有数据，避免重复加载
    try:
        existing_count = Word.query.count()
        if existing_count > 0:
            print(f"数据库中已存在 {existing_count} 条词汇数据，跳过初始化以防止重复。")
            return
    except Exception as e:
        # 如果查询失败，可能是表不存在，继续执行数据初始化
        print(f"检查现有数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据初始化...")

    # 获取默认数据
    pronunciation_words = get_pronunciation_words()

    # 创建 Word 实例列表
    word_instances = []
    for word_data in pronunciation_words:
        word = Word(
            chinese=word_data["chinese"],
            pinyin=word_data["pinyin"],
            english=word_data["english"],
            level=word_data["level"],
        )
        word_instances.append(word)

    # 批量添加到数据库
    try:
        db.session.add_all(word_instances)
        db.session.commit()
        print(f"成功迁移 {len(word_instances)} 条发音词汇数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"数据迁移失败：{str(e)}")
        raise


def seed_dictionary_entries():
    """将词典条目数据迁移到数据库"""
    # 检查是否已经有数据，避免重复迁移
    try:
        existing_count = DictionaryEntry.query.count()
        if existing_count > 0:
            print(
                f"数据库中已存在 {existing_count} 条词典条目数据，跳过迁移以防止重复。"
            )
            return
    except Exception as e:
        print(f"检查现有数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据迁移...")

    # 获取模拟数据
    dictionary_entries = get_dictionary_entries()

    # 创建 DictionaryEntry 实例列表
    entry_instances = []
    for entry_data in dictionary_entries:
        entry = DictionaryEntry(
            word=entry_data["word"],
            pinyin=entry_data["pinyin"],
            definition=entry_data["definition"],
            example=entry_data["example"],
            image=entry_data["image"],
        )
        entry_instances.append(entry)

    # 批量添加到数据库
    try:
        db.session.add_all(entry_instances)
        db.session.commit()
        print(f"成功迁移 {len(entry_instances)} 条词典条目数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"词典条目数据迁移失败：{str(e)}")
        raise


def seed_duel_phrases():
    """将对决短语数据迁移到数据库"""
    # 检查是否已经有数据，避免重复迁移
    try:
        existing_count = DuelPhrase.query.count()
        if existing_count > 0:
            print(
                f"数据库中已存在 {existing_count} 条对决短语数据，跳过迁移以防止重复。"
            )
            return
    except Exception as e:
        print(f"检查现有数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据迁移...")

    # 获取模拟数据
    duel_phrases = get_duel_phrases()

    # 创建 DuelPhrase 实例列表
    phrase_instances = []
    for phrase_text in duel_phrases:
        phrase = DuelPhrase(phrase=phrase_text)
        phrase_instances.append(phrase)

    # 批量添加到数据库
    try:
        db.session.add_all(phrase_instances)
        db.session.commit()
        print(f"成功迁移 {len(phrase_instances)} 条对决短语数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"对决短语数据迁移失败：{str(e)}")
        raise


def seed_culture_courses():
    """将文化课程数据迁移到数据库"""
    # 检查是否已经有数据，避免重复迁移
    try:
        existing_count = CultureCourse.query.count()
        if existing_count > 0:
            print(
                f"数据库中已存在 {existing_count} 条文化课程数据，跳过迁移以防止重复。"
            )
            return
    except Exception as e:
        print(f"检查现有数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据迁移...")

    # 获取模拟数据
    culture_courses = get_culture_courses()

    # 创建 CultureCourse 实例列表
    course_instances = []
    for course_data in culture_courses:
        course = CultureCourse(
            title=course_data["title"],
            description=course_data["description"],
            thumbnail=course_data["thumbnail"],
            level=course_data["level"],
            duration=course_data["duration"],
        )

        db.session.add(course)

        # 处理标签关系
        for tag_name in course_data["tags"]:
            # 检查标签是否已存在
            tag = Tag.query.filter_by(name=tag_name).first()
            if not tag:
                # 创建新标签
                tag = Tag(name=tag_name)
                db.session.add(tag)
            # 将标签添加到课程
            course.tags.append(tag)

        course_instances.append(course)

    # 批量添加到数据库
    try:
        db.session.commit()
        print(f"成功迁移 {len(course_instances)} 条文化课程数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"文化课程数据迁移失败：{str(e)}")
        raise


def seed_scene_studies():
    """将场景学习数据迁移到数据库"""
    # 检查是否已经有数据，避免重复迁移
    try:
        existing_count = SceneStudy.query.count()
        if existing_count > 0:
            print(
                f"数据库中已存在 {existing_count} 条场景学习数据，跳过迁移以防止重复。"
            )
            return
    except Exception as e:
        print(f"检查现有数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据迁移...")

    # 获取模拟数据
    scene_studies = get_scene_studies()

    # 创建 SceneStudy 实例列表
    scene_instances = []
    for scene_data in scene_studies:
        scene = SceneStudy(
            title=scene_data["title"],
            description=scene_data["description"],
            image=scene_data["image"],
            level=scene_data["level"],
        )

        db.session.add(scene)

        # 处理词汇关系
        for vocab_data in scene_data["vocabulary"]:
            # 检查词汇是否已存在（基于中文和拼音）
            vocab = Vocabulary.query.filter_by(
                chinese=vocab_data["chinese"], pinyin=vocab_data["pinyin"]
            ).first()
            if not vocab:
                # 创建新词汇
                vocab = Vocabulary(
                    chinese=vocab_data["chinese"],
                    pinyin=vocab_data["pinyin"],
                    english=vocab_data["english"],
                    level=vocab_data["level"],
                )
                db.session.add(vocab)
            # 将词汇添加到场景
            scene.vocabulary.append(vocab)

        scene_instances.append(scene)

    # 批量添加到数据库
    try:
        db.session.commit()
        print(f"成功迁移 {len(scene_instances)} 条场景学习数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"场景学习数据迁移失败：{str(e)}")
        raise


def seed_listening_data():
    """将听力相关数据迁移到数据库"""
    # 1. 迁移听力分类
    try:
        existing_categories = ListeningCategory.query.count()
    except Exception as e:
        print(f"检查现有听力分类数据时出错（可能是表不存在）: {str(e)}")
        existing_categories = 0

    if existing_categories == 0:
        categories_data = get_listening_categories()
        category_instances = []
        for category_data in categories_data:
            category = ListeningCategory(name=category_data["name"])
            category_instances.append(category)

        try:
            db.session.add_all(category_instances)
            db.session.commit()
            print(f"成功迁移 {len(category_instances)} 条听力分类数据到数据库！")
        except Exception as e:
            db.session.rollback()
            print(f"听力分类数据迁移失败：{str(e)}")
            raise
    else:
        print(
            f"数据库中已存在 {existing_categories} 条听力分类数据，跳过迁移以防止重复。"
        )

    # 2. 迁移听力项目
    try:
        existing_items = ListeningItem.query.count()
    except Exception as e:
        print(f"检查现有听力项目数据时出错（可能是表不存在）: {str(e)}")
        existing_items = 0

    if existing_items == 0:
        items_data = get_listening_items_data()
        item_instances = []
        for item_data in items_data:
            item = ListeningItem(**item_data)
            item_instances.append(item)

        try:
            db.session.add_all(item_instances)
            db.session.commit()
            print(f"成功迁移 {len(item_instances)} 条听力项目数据到数据库！")
        except Exception as e:
            db.session.rollback()
            print(f"听力项目数据迁移失败：{str(e)}")
            raise
    else:
        print(f"数据库中已存在 {existing_items} 条听力项目数据，跳过迁移以防止重复。")

    # 3. 迁移每日听力摘要
    try:
        existing_summaries = DailyListeningSummary.query.count()
    except Exception as e:
        print(f"检查现有每日听力摘要数据时出错（可能是表不存在）: {str(e)}")
        existing_summaries = 0

    if existing_summaries == 0:
        summaries_data = get_daily_listening_summary()
        summary_instances = []
        for summary_text in summaries_data:
            summary = DailyListeningSummary(summary=summary_text)
            summary_instances.append(summary)

        try:
            db.session.add_all(summary_instances)
            db.session.commit()
            print(f"成功迁移 {len(summary_instances)} 条每日听力摘要数据到数据库！")
        except Exception as e:
            db.session.rollback()
            print(f"每日听力摘要数据迁移失败：{str(e)}")
            raise
    else:
        print(
            f"数据库中已存在 {existing_summaries} 条每日听力摘要数据，"
            "跳过迁移以防止重复。"
        )


def seed_community_data():
    """将社区数据迁移到数据库"""
    import time

    # 检查是否已经有用户数据，避免重复迁移
    try:
        existing_users = User.query.count()
        if existing_users > 0:
            print(f"数据库中已存在 {existing_users} 条用户数据，跳过迁移以防止重复。")
            return
    except Exception as e:
        print(f"检查现有用户数据时出错（可能是表不存在）: {str(e)}")
        print("继续执行数据迁移...")

    # 创建用户数据
    users_data = [
        {
            "username": "西芋老师",
            "email": "teacher@example.com",
            "password": "password123",
            "avatar": "",
        },
        {
            "username": "Yiu",
            "email": "yiu@example.com",
            "password": "password123",
            "avatar": "",
        },
        {
            "username": "Hammad",
            "email": "hammad@example.com",
            "password": "password123",
            "avatar": "",
        },
        {
            "username": "小明",
            "email": "xiaoming@example.com",
            "password": "password123",
            "avatar": "",
        },
        {
            "username": "张伟",
            "email": "zhangwei@example.com",
            "password": "password123",
            "avatar": "",
        },
        {
            "username": "李丽",
            "email": "lili@example.com",
            "password": "password123",
            "avatar": "",
        },
    ]

    user_instances = []
    for user_data in users_data:
        user = User(
            username=user_data["username"],
            email=user_data["email"],
            avatar=user_data["avatar"],
        )
        user.set_password(user_data["password"])
        user_instances.append(user)

    try:
        db.session.add_all(user_instances)
        db.session.commit()
        print(f"成功迁移 {len(user_instances)} 条用户数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"用户数据迁移失败：{str(e)}")
        raise

    # 获取用户实例以便创建帖子
    xiyu_teacher = User.query.filter_by(username="西芋老师").first()
    yiu = User.query.filter_by(username="Yiu").first()
    hammad = User.query.filter_by(username="Hammad").first()
    xiaoming = User.query.filter_by(username="小明").first()
    zhangwei = User.query.filter_by(username="张伟").first()
    lili = User.query.filter_by(username="李丽").first()

    # 创建帖子数据
    posts_data = [
        {
            "title": "欢迎来到西芋中文学习社区",
            "content": (
                "欢迎来到社区！这里是中文学习者的聚集地，大家可以分享学习心得、"
                "文化体验和语言练习。"
            ),
            "image": "/public/post-welcome.png",
            "tags": "社区,欢迎,学习",
            "timestamp": int(time.time()),
            "likes": 5,
            "user": xiyu_teacher,
        },
        {
            "title": "端午节为什么要吃粽子？传统习俗大揭秘！",
            "content": (
                "端午节的传统，一起写字吧！今天是端午节，让我们一起了解这个传统节日的文化内涵，"
                "学习相关的汉字和词汇。粽子、龙舟、艾草，每一个元素都有深厚的文化底蕴。"
            ),
            "image": "/public/post-duanwu.png",
            "tags": "文化,传统,美食",
            "timestamp": int(time.time()) - 86400,
            "likes": 3,
            "user": yiu,
        },
        {
            "title": "我的江南水乡之旅：乌镇印象",
            "content": (
                "我在西湖看到了龙舟比赛，好热闹！江南水乡的美景让人流连忘返，"
                "古典建筑与现代生活的完美融合，每一处风景都值得细细品味。"
            ),
            "image": None,
            "tags": "旅行,摄影,江南",
            "timestamp": int(time.time()) - 172800,
            "likes": 8,
            "user": hammad,
        },
        {
            "title": "大熊猫宝宝诞生啦！",
            "content": (
                "动物园喜迎新生命，大熊猫宝宝的诞生让大家都十分激动，"
                "一起来看看这只可爱的小家伙吧。"
            ),
            "image": "/public/post-panda.jpg",
            "tags": "新闻,自然,可爱",
            "timestamp": int(time.time()) - 259200,
            "likes": 12,
            "user": xiaoming,
        },
        {
            "title": "分享我的书法练习心得",
            "content": "坚持每日临摹，让我在书法上有了很大进步。欢迎大家交流练习方法。",
            "image": None,
            "tags": "文化,书法,学习",
            "timestamp": int(time.time()) - 345600,
            "likes": 6,
            "user": zhangwei,
        },
    ]

    post_instances = []
    for post_data in posts_data:
        post = Post(
            title=post_data["title"],
            content=post_data["content"],
            image=post_data["image"],
            tags=post_data["tags"],
            timestamp=post_data["timestamp"],
            likes=post_data["likes"],
            user_id=post_data["user"].id,
        )
        post_instances.append(post)

    try:
        db.session.add_all(post_instances)
        db.session.commit()
        print(f"成功迁移 {len(post_instances)} 条帖子数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"帖子数据迁移失败：{str(e)}")
        raise

    # 创建评论数据
    post1 = Post.query.filter_by(title="欢迎来到西芋中文学习社区").first()
    post2 = Post.query.filter_by(title="端午节为什么要吃粽子？传统习俗大揭秘！").first()
    post3 = Post.query.filter_by(title="我的江南水乡之旅：乌镇印象").first()
    post4 = Post.query.filter_by(title="大熊猫宝宝诞生啦！").first()
    post5 = Post.query.filter_by(title="分享我的书法练习心得").first()

    comments_data = [
        {
            "content": "谢谢分享！",
            "timestamp": int(time.time()),
            "user": xiaoming,
            "post": post1,
        },
        {
            "content": "写得真好！",
            "timestamp": int(time.time()) - 86000,
            "user": zhangwei,
            "post": post2,
        },
        {
            "content": "我也在现场，看到了你说的场面。",
            "timestamp": int(time.time()) - 170000,
            "user": lili,
            "post": post3,
        },
        {
            "content": "熊猫太可爱了！",
            "timestamp": int(time.time()) - 260000,
            "user": yiu,
            "post": post4,
        },
        {
            "content": "书法贵在坚持。",
            "timestamp": int(time.time()) - 350000,
            "user": xiyu_teacher,
            "post": post5,
        },
    ]

    comment_instances = []
    for comment_data in comments_data:
        comment = Comment(
            content=comment_data["content"],
            timestamp=comment_data["timestamp"],
            user_id=comment_data["user"].id,
            post_id=comment_data["post"].id,
        )
        comment_instances.append(comment)

    try:
        db.session.add_all(comment_instances)
        db.session.commit()
        print(f"成功迁移 {len(comment_instances)} 条评论数据到数据库！")
    except Exception as e:
        db.session.rollback()
        print(f"评论数据迁移失败：{str(e)}")
        raise


if __name__ == "__main__":
    # 如果直接运行此脚本，需要创建应用上下文
    from flask import Flask
    from app import app as backend_app

    # 明确类型注解
    app: Flask = backend_app  # type: ignore[assignment,has-type]

    with app.app_context():
        seed_words()
        seed_dictionary_entries()
        seed_duel_phrases()
        seed_culture_courses()
        seed_scene_studies()
        seed_listening_data()
        seed_community_data()
