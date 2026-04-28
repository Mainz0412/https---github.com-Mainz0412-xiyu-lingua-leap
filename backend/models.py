from flask_sqlalchemy import SQLAlchemy
from flask_sqlalchemy.model import Model
from werkzeug.security import check_password_hash, generate_password_hash
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from sqlalchemy.orm import RelationshipProperty

db: SQLAlchemy = SQLAlchemy()
BaseModel: Any = db.Model


class Word(BaseModel):
    """发音词汇模型"""

    __tablename__ = "word"

    id = db.Column(db.Integer, primary_key=True)
    chinese = db.Column(db.String(100), nullable=False, comment="中文词汇")
    pinyin = db.Column(db.String(200), nullable=False, comment="拼音")
    english = db.Column(db.String(200), nullable=False, comment="英文翻译")
    level = db.Column(db.String(50), nullable=False, comment="难度级别")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<Word {self.id}: {self.chinese} ({self.pinyin})>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "chinese": self.chinese,
            "pinyin": self.pinyin,
            "english": self.english,
            "level": self.level,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class DictionaryEntry(BaseModel):
    """词典条目模型"""

    __tablename__ = "dictionary_entry"

    id = db.Column(db.Integer, primary_key=True)
    word = db.Column(db.String(100), nullable=False, comment="词汇")
    pinyin = db.Column(db.String(200), nullable=False, comment="拼音")
    definition = db.Column(db.String(500), nullable=False, comment="定义/翻译")
    example = db.Column(db.String(500), nullable=True, comment="例句")
    image = db.Column(db.String(200), nullable=True, comment="图片路径")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<DictionaryEntry {self.id}: {self.word} ({self.pinyin})>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "word": self.word,
            "pinyin": self.pinyin,
            "definition": self.definition,
            "example": self.example,
            "image": self.image,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class DuelPhrase(BaseModel):
    """对决短语模型"""

    __tablename__ = "duel_phrase"

    id = db.Column(db.Integer, primary_key=True)
    phrase = db.Column(db.String(500), nullable=False, comment="短语内容")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<DuelPhrase {self.id}: {self.phrase[:20]}...>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "phrase": self.phrase,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


# 文化课程和标签的多对多关系表
culture_course_tags = db.Table(
    "culture_course_tags",
    db.Column(
        "culture_course_id",
        db.Integer,
        db.ForeignKey("culture_course.id"),
        primary_key=True,
    ),
    db.Column("tag_id", db.Integer, db.ForeignKey("tag.id"), primary_key=True),
)

# 场景学习和词汇的多对多关系表
scene_study_vocabulary = db.Table(
    "scene_study_vocabulary",
    db.Column(
        "scene_study_id", db.Integer, db.ForeignKey("scene_study.id"), primary_key=True
    ),
    db.Column(
        "vocabulary_id", db.Integer, db.ForeignKey("vocabulary.id"), primary_key=True
    ),
)


class Tag(BaseModel):
    """标签模型 - 用于文化课程"""

    __tablename__ = "tag"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False, unique=True, comment="标签名称")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<Tag {self.id}: {self.name}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "name": self.name,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class CultureCourse(BaseModel):
    """文化课程模型"""

    __tablename__ = "culture_course"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, comment="课程标题")
    description = db.Column(db.String(500), nullable=False, comment="课程描述")
    thumbnail = db.Column(db.String(200), nullable=True, comment="缩略图路径")
    level = db.Column(db.String(50), nullable=False, comment="难度级别")
    duration = db.Column(db.String(20), nullable=False, comment="课程时长")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    # 多对多关系：文化课程和标签
    tags = db.relationship(
        "Tag",
        secondary=culture_course_tags,
        lazy="subquery",
        backref=db.backref("culture_courses", lazy=True),
    )

    def __repr__(self):
        return f"<CultureCourse {self.id}: {self.title}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        # 获取标签列表
        tag_names = []
        try:
            tag_names = [tag.name for tag in self.tags]  # type: ignore[attr-defined]
        except Exception:
            tag_names = []

        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "thumbnail": self.thumbnail,
            "level": self.level,
            "duration": self.duration,
            "tags": tag_names,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Vocabulary(BaseModel):
    """词汇模型 - 用于场景学习"""

    __tablename__ = "vocabulary"

    id = db.Column(db.Integer, primary_key=True)
    chinese = db.Column(db.String(100), nullable=False, comment="中文词汇")
    pinyin = db.Column(db.String(200), nullable=False, comment="拼音")
    english = db.Column(db.String(200), nullable=False, comment="英文翻译")
    level = db.Column(db.String(50), nullable=False, comment="难度级别")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<Vocabulary {self.id}: {self.chinese} ({self.pinyin})>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "chinese": self.chinese,
            "pinyin": self.pinyin,
            "english": self.english,
            "level": self.level,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class SceneStudy(BaseModel):
    """场景学习模型"""

    __tablename__ = "scene_study"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, comment="场景标题")
    description = db.Column(db.String(500), nullable=False, comment="场景描述")
    image = db.Column(db.String(200), nullable=True, comment="场景图片路径")
    level = db.Column(db.String(50), nullable=False, comment="难度级别")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    # 多对多关系：场景学习和词汇
    vocabulary = db.relationship(
        "Vocabulary",
        secondary=scene_study_vocabulary,
        lazy="subquery",
        backref=db.backref("scene_studies", lazy=True),
    )

    def __repr__(self):
        return f"<SceneStudy {self.id}: {self.title}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        # 获取词汇列表
        vocab_list = []
        try:
            vocab_list = [vocab.to_dict() for vocab in self.vocabulary]  # type: ignore[attr-defined]
        except Exception:
            vocab_list = []

        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "image": self.image,
            "level": self.level,
            "vocabulary": vocab_list,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class ListeningCategory(BaseModel):
    """听力分类模型"""

    __tablename__ = "listening_category"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, comment="分类名称")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    # 一对多关系：一个分类可以有多个听力项目
    listening_items = db.relationship(
        "ListeningItem", backref="category", lazy=True, cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<ListeningCategory {self.id}: {self.name}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "name": self.name,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class ListeningItem(BaseModel):
    """听力项目模型"""

    __tablename__ = "listening_item"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, comment="标题")
    description = db.Column(db.String(500), nullable=True, comment="描述")
    cover = db.Column(db.String(200), nullable=True, comment="封面图片路径")
    duration = db.Column(db.String(20), nullable=True, comment="时长")
    source = db.Column(db.String(100), nullable=True, comment="来源")
    play_count = db.Column(db.Integer, default=0, comment="播放次数")
    likes = db.Column(db.Integer, default=0, comment="点赞数")
    tags = db.Column(db.String(200), nullable=True, comment="标签,逗号分隔")
    content = db.Column(db.Text, nullable=True, comment="听力内容文本")
    media_url = db.Column(db.String(200), nullable=True, comment="音频/视频文件路径")
    category_id = db.Column(
        db.Integer,
        db.ForeignKey("listening_category.id"),
        nullable=True,
        comment="分类ID",
    )
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<ListeningItem {self.id}: {self.title}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        tag_list = []
        if self.tags:
            tag_list = [tag.strip() for tag in self.tags.split(",") if tag.strip()]

        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "cover": self.cover,
            "duration": self.duration,
            "source": self.source,
            "playCount": self.play_count,
            "likes": self.likes,
            "tags": tag_list,
            "content": self.content,
            "mediaUrl": self.media_url,
            "category_id": self.category_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class DailyListeningSummary(BaseModel):
    """每日听力摘要模型"""

    __tablename__ = "daily_listening_summary"

    id = db.Column(db.Integer, primary_key=True)
    summary = db.Column(db.String(500), nullable=False, comment="摘要内容")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<DailyListeningSummary {self.id}: {self.summary[:30]}...>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "summary": self.summary,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class User(BaseModel):
    """用户模型 - 用于社区功能"""

    __tablename__ = "user"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), nullable=False, unique=True, comment="用户名")
    email = db.Column(db.String(120), nullable=False, unique=True, comment="邮箱")
    password_hash = db.Column(db.String(128), nullable=False, comment="密码哈希")
    avatar = db.Column(db.String(200), nullable=True, comment="头像路径")
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    # 一对多关系：一个用户可以有多个帖子
    posts = db.relationship(
        "Post", backref="author", lazy=True, cascade="all, delete-orphan"
    )

    # 一对多关系：一个用户可以有多个评论
    comments = db.relationship(
        "Comment", backref="author", lazy=True, cascade="all, delete-orphan"
    )

    def set_password(self, password: str) -> None:
        """设置用户密码哈希"""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """校验密码"""
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.id}: {self.username}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "avatar": self.avatar,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Post(BaseModel):
    """帖子模型"""

    __tablename__ = "post"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=True, comment="帖子标题")
    content = db.Column(db.Text, nullable=False, comment="帖子内容")
    image = db.Column(db.String(200), nullable=True, comment="帖子图片路径")
    tags = db.Column(db.String(500), nullable=True, comment="标签，以逗号分隔")
    likes = db.Column(db.Integer, default=0, comment="点赞数")
    timestamp = db.Column(db.Integer, nullable=False, comment="发布时间戳")
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, comment="作者用户ID"
    )
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    # 一对多关系：一个帖子可以有多个评论
    comments = db.relationship(
        "Comment", backref="post", lazy=True, cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Post {self.id}: {self.title or self.content[:20]}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        # 处理标签
        tag_list = []
        if self.tags:
            tag_list = [tag.strip() for tag in self.tags.split(",") if tag.strip()]

        # 获取作者信息
        author_name = "未知用户"
        author_avatar = None  # 默认头像路径
        if hasattr(self, "author") and self.author:
            author_name = self.author.username
            author_avatar = self.author.avatar  # 如果有头像，则使用

        # 获取评论数量
        comments_count = 0
        try:
            comments_count = len(list(self.comments))  # type: ignore[arg-type]
        except Exception:
            comments_count = 0

        return {
            "id": self.id,
            "title": self.title,
            "content": self.content,
            "image": self.image,
            "tags": tag_list,
            "likes": self.likes,
            "timestamp": self.timestamp,
            "author": author_name,
            "avatar": author_avatar,
            "comments": comments_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Comment(BaseModel):
    """评论模型"""

    __tablename__ = "comment"

    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False, comment="评论内容")
    timestamp = db.Column(db.Integer, nullable=False, comment="评论时间戳")
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False, comment="评论者用户ID"
    )
    post_id = db.Column(
        db.Integer, db.ForeignKey("post.id"), nullable=False, comment="所属帖子ID"
    )
    created_at = db.Column(
        db.DateTime, default=db.func.current_timestamp(), comment="创建时间"
    )
    updated_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp(),
        onupdate=db.func.current_timestamp(),
        comment="更新时间",
    )

    def __repr__(self):
        return f"<Comment {self.id}: {self.content[:20]}>"

    def to_dict(self):
        """转换为字典格式，用于API返回"""
        # 获取作者信息和头像
        author_name = "未知用户"
        author_avatar = None  # 默认头像路径
        if hasattr(self, "author") and self.author:
            author_name = self.author.username
            author_avatar = self.author.avatar  # 如果有头像，则使用

        return {
            "id": self.id,
            "content": self.content,
            "timestamp": self.timestamp,
            "author": author_name,
            "avatar": author_avatar,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
