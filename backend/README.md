# 西芋老师后端 API

这是西芋老师中文学习平台的 Flask 后端实现，为前端应用提供了所有必要的 API 服务。该后端经过重构，采用了模块化的蓝图（Blueprint）架构，以提高代码的可维护性和可扩展性。

## 安装与运行

### 环境要求
- Python 3.13+
- [uv](https://github.com/astral-sh/uv) (推荐) 或 pip

### 安装依赖
```bash
# 进入后端目录
cd backend

# 使用 uv (推荐, 建议在虚拟环境中使用)
uv sync

# 或者使用 pip (如果已有 requirements.txt 或 uv.lock)
# uv pip install -r requirements.txt
# uv pip install -r uv.lock # 如果使用 uv.lock
```

### 运行服务器

在生产或完整测试环境下，后端会托管前端构建的静态文件。请先在项目根目录构建前端：

```bash
# 在项目根目录运行
bun install
bun run build
```

然后启动后端服务器：

```bash
# 在 backend 目录运行
python app.py
# 或者: flask --app app:app --debug run
```

服务器将在 `http://localhost:5000` 上运行。

## 数据库架构

本项目采用**数据库重新初始化**的策略，而不是传统的数据库迁移方式：

### 数据库初始化流程

1. **表结构创建**: 每次应用启动时，使用 `db.create_all()` 根据 `models.py` 中的当前模型定义重新创建所有数据库表。
2. **数据填充**: 检查数据库是否为空，如果为空则自动从 `default_data.py` 中加载所有默认数据。
3. **数据来源**: 所有应用数据都来自 `default_data.py` 中的静态定义，确保每次启动都有一致的初始状态。

### 为什么选择重新初始化而不是迁移？

- **简化开发**: 不需要管理复杂的数据库版本控制和迁移脚本
- **快速重置**: 开发过程中可以轻松重置到干净的数据状态
- **数据一致性**: 每次启动都确保数据状态与 `default_data.py` 中的定义完全一致
- **适合演示项目**: 对于学习平台演示项目，重新初始化比增量迁移更合适

### 手动重置数据库

如果需要手动重置数据库，可以：

1. 删除数据库文件（如果使用 SQLite）
2. 重新启动应用，系统会自动重新创建表并填充数据
3. 或者运行 `flask seed` 命令重新填充数据

## 项目架构

后端采用 Flask 框架构建，核心架构如下：

- **`app.py`**: 应用主入口。负责创建 Flask 应用实例、配置 CORS、数据库初始化 (SQLAlchemy)、注册所有功能模块化的蓝图，并处理静态文件服务和数据库表创建及种子数据填充。
- **`models.py`**: 定义所有 SQLAlchemy 数据库模型 (如 `User`, `Post`, `Word`, `DictionaryEntry` 等)。
- **`routes/`**: 存放所有 API 路由蓝图的目录。每个 `.py` 文件代表一个独立的功能模块，使得代码结构清晰，易于管理。
    - **`helpers.py`**: 包含辅助函数，如 API 响应格式化工具 (`format_success_response`, `format_error_response`) 和文件上传校验 (`allowed_file`)。
- **`default_data.py`**: 提供应用的默认初始数据列表，用于数据库初始化。这些数据每次应用启动时都会重新加载。
- **`seed.py`**: 包含将 `default_data.py` 中的数据填充到数据库的脚本，可通过 `flask seed` 命令执行。
- **`uploads/`**: 用于存放用户上传文件（如音频录音）的目录。
- **`pyproject.toml`**: Python 项目配置文件，定义项目元数据和依赖 (uv/PEP 621)。
- **`uv.lock`**: `uv` 生成的依赖锁定文件，确保构建一致性。

## API 文档

所有 API 端点都遵循统一的 `kebab-case` (中划线) 命名规范。API 响应通过 `helpers.py` 中的函数进行格式化：
- 成功响应: `{"success": true, "data": <payload>, "message": "操作成功", "errors": null}`
- 错误响应: `{"success": false, "data": null, "message": "<error_message>", "errors": {"code": "<ERROR_CODE>", "details": "<error_message>"}}`, 并附带相应的 HTTP 状态码。

---

### 用户 (`user_bp` - 前缀: `/api/users`)

#### 注册新用户
- **端点**: `POST /register`
- **描述**: 创建一个新用户账户。
- **请求体 (JSON)**:
    - `username` (string, required): 用户名。
    - `email` (string, required): 邮箱地址。
    - `password` (string, required): 密码。
    - `avatar` (string, optional): 用户头像 URL。
- **响应**: 成功时返回用户对象。

#### 用户登录
- **端点**: `POST /login`
- **描述**: 验证用户身份。
- **请求体 (JSON)**:
    - `email` (string, required): 邮箱地址。
    - `password` (string, required): 密码。
- **响应**: 成功时返回用户对象。

#### 获取用户资料
- **端点**: `GET /profile`
- **描述**: 获取指定用户的公开资料。
- **查询参数**:
    - `user_id` (int, required): 要获取资料的用户ID。
- **响应**: 成功时返回用户对象。

#### 更新用户资料
- **端点**: `PUT /profile`
- **描述**: 更新指定用户的资料。
- **请求体 (JSON)**:
    - `user_id` (int, required): 要更新资料的用户ID。
    - `username` (string, optional): 新的用户名。
    - `avatar` (string, optional): 新的头像 URL。
- **响应**: 成功时返回更新后的用户对象。

#### 获取用户统计
- **端点**: `GET /stats`
- **描述**: 获取用户的学习统计数据 (当前为随机模拟数据)。
- **响应**: 包含 `totalWords`, `completedWords`, `totalExerciseTime`, `accuracyRate`, `streak`, `lastLogin` 的对象。

---

### 社区 (`community_bp` - 前缀: `/api/community`)

#### 获取帖子列表
- **端点**: `GET /posts`
- **描述**: 获取所有社区帖子，按时间倒序排列。
- **响应**: 包含帖子对象数组。

#### 发布新帖子
- **端点**: `POST /posts`
- **描述**: 创建一个新的社区帖子。如果提供的作者用户不存在，则会创建新用户。
- **请求体 (JSON)**:
    - `author` (string, optional, default: "匿名"): 作者用户名。
    - `content` (string, required, default: ""): 帖子内容。
    - `avatar` (string, optional): 作者头像URL (仅当创建新用户时使用)。
    - `title` (string, optional): 帖子标题。
    - `image` (string, optional): 帖子图片URL。
    - `tags` (array of strings, optional): 帖子标签列表。
- **响应**: 成功时返回新创建的帖子对象。

#### 获取单个帖子
- **端点**: `GET /posts/<int:post_id>`
- **描述**: 根据 ID 获取单个帖子的详细信息。
- **路径参数**: `post_id` (int): 帖子ID。
- **响应**: 帖子对象。

#### 点赞帖子
- **端点**: `POST /posts/<int:post_id>/like`
- **描述**: 为指定帖子增加一个点赞。
- **路径参数**: `post_id` (int): 帖子ID。
- **响应**: 更新后的帖子对象。

#### 获取帖子评论
- **端点**: `GET /posts/<int:post_id>/comments`
- **描述**: 获取指定帖子的所有评论，按时间顺序排列。
- **路径参数**: `post_id` (int): 帖子ID。
- **响应**: 包含评论对象数组。

#### 发表评论
- **端点**: `POST /posts/<int:post_id>/comments`
- **描述**: 为指定帖子添加新评论。如果提供的作者用户不存在，则会创建新用户。
- **路径参数**: `post_id` (int): 帖子ID。
- **请求体 (JSON)**:
    - `author` (string, optional, default: "匿名"): 评论者用户名。
    - `content` (string, required, default: ""): 评论内容。
- **响应**: 成功时返回新创建的评论对象。

#### 获取热门帖子
- **端点**: `GET /trending`
- **描述**: 获取点赞数最高的10条帖子。
- **响应**: 包含帖子对象数组。

---

### AI 聊天 (`ai_chat_bp` - 前缀: `/api/ai`)

#### 发送聊天消息
- **端点**: `POST /chat`
- **描述**: 与 AI 进行对话并获取回复 (AI回复基于数据库内容模拟生成)。
- **请求体 (JSON)**:
    - `message` (string, required): 用户发送的消息。
- **响应**: `{"reply": "string"}` AI 的回复文本。

---

### 词典 (`dictionary_bp` - 前缀: `/api/dictionary`)

#### 搜索词条
- **端点**: `GET /search`
- **描述**: 根据关键词搜索词典条目 (词汇、拼音或定义)。若无关键词则返回所有条目。
- **查询参数**:
    - `q` (string, optional): 搜索关键词。
- **响应**: 包含词典条目对象数组。

#### (模拟) 评估发音
- **端点**: `POST /pronounce`
- **描述**: 对词典中某个词的发音进行模拟评分。
- **请求体 (JSON)**:
    - `word_id` (int, required): 词典条目ID。
- **响应**: `{"isCorrect": boolean, "score": int, "feedback": "string"}` (随机数据)。

#### (模拟) 验证笔画顺序
- **端点**: `POST /verify-strokes`
- **描述**: 验证汉字书写的笔画顺序是否正确（模拟）。
- **请求体 (JSON)**:
    - `word_id` (int, required): 词典条目ID。
- **响应**: `{"correctOrder": true, "mistakes": [], "wordId": int}` (固定数据)。

---

### 发音 (`pronunciation_bp` - 前缀: `/api/pronunciation`)

#### 获取发音词汇
- **端点**: `GET /words`
- **描述**: 根据难度级别获取用于发音练习的词汇列表。
- **查询参数**:
    - `level` (string, optional, default: "beginner"): 难度级别。
- **响应**: 包含发音词汇对象数组。

#### 获取词汇音频
- **端点**: `GET /audio/<int:word_id>`
- **描述**: 获取指定词汇的示范音频 URL (实际为预设路径模式)。
- **路径参数**: `word_id` (int): 词汇ID。
- **响应**: `{"audioUrl": "string", "wordId": int}`.

#### (模拟) 验证发音
- **端点**: `POST /verify`
- **描述**: 评估用户的发音并返回分数和反馈 (不直接处理音频文件，音频应先通过 `/api/audio/upload` 上传)。
- **请求体 (JSON)**:
    - `word_id` (int, required): 词汇ID。
- **响应**: `{"isCorrect": boolean, "feedback": "string", "scoreDetails": object}` (随机评分数据)。

---

### 首页内容 (`home_bp` - 前缀: `/api/home`)
提供首页各模块所需的数据，通常为精选或随机内容。

#### 获取热议话题
- **端点**: `GET /hot-topics`
- **响应**: 热议话题对象列表 (基于高点赞帖子或默认数据)。

#### 获取每日诗词
- **端点**: `GET /daily-poetry`
- **响应**: 每日诗词对象 (基于随机词典条目或默认数据)。

#### 获取推荐词汇
- **端点**: `GET /recommended-vocabulary`
- **响应**: 推荐词汇对象列表 (基于随机词汇或默认数据)。

#### 获取听力推荐
- **端点**: `GET /listening-items`
- **响应**: 首页听力条目对象列表 (基于随机听力项目或默认数据)。

---

### 听力 (`listening_bp` - 前缀: `/api/listening`)

#### 每日听力摘要
- **端点**: `GET /daily-summary`
- **响应**: 每日听力摘要字符串列表。

#### 听力推荐项目
- **端点**: `GET /recommendations`
- **响应**: 所有听力项目的列表。

#### 听力内容分类
- **端点**: `GET /categories`
- **响应**: 所有听力内容分类的列表。

#### 听力项目详情
- **端点**: `GET /<int:item_id>`
- **路径参数**: `item_id` (int): 听力项目ID。
- **响应**: 单个听力项目的详细信息。

#### 每日听力总览
- **端点**: `GET /daily-overview`
- **响应**: 包含每日听力总览信息的对象 (目前为硬编码数据)。

---

### 文化课程 (`culture_bp` - 前缀: `/api/culture-courses`)

#### 获取所有文化课程
- **端点**: `GET /`
- **响应**: 所有文化课程的列表。

#### 获取课程详情
- **端点**: `GET /<int:course_id>`
- **路径参数**: `course_id` (int): 课程ID。
- **响应**: 特定文化课程的详细信息。

#### 获取课程视频数据
- **端点**: `GET /<int:course_id>/video`
- **路径参数**: `course_id` (int): 课程ID。
- **响应**: 包含视频URL、字幕、文本等数据的对象 (目前为模拟数据)。

---

### 对决 (`duel_bp` - 前缀: `/api/duel`)
(注意: 对决状态存储在服务器内存中，重启会丢失)

#### 开始对决
- **端点**: `POST /start`
- **描述**: 创建一个新的对决房间。
- **请求体 (JSON)**:
    - `players` (array of strings, required): 参与对决的玩家列表。
    - `targetScore` (int, required, default: 3): 目标分数。
- **响应**: `{"duelId": "string", "phrase": "string", "players": [], "scores": {}, "targetScore": int}`.

#### 提交对决尝试
- **端点**: `POST /submit`
- **描述**: 玩家提交发音进行评分，并获取下一轮或游戏结束状态 (评分和短语为随机模拟)。
- **请求体 (Form-Data)**:
    - `duel_id` (string, required): 对决ID。
    - `player` (string, required): 玩家名称。
    - `audio` (file, optional): 用户录制的音频文件 (当前后端模拟评分，不实际处理此文件)。
- **响应**: `{"score": int, "nextPhrase": "string", "scores": {}, "gameOver": boolean, "winner": "string" (optional)}`.

---

### 杂项与聚合 (`misc_bp` - 前缀: `/api`)
此蓝图包含多个模块的聚合或辅助端点。

#### 获取场景学习列表 (按级别)
- **端点**: `GET /scenes/studies`
- **查询参数**: `level` (string, optional, default: "beginner")
- **响应**: 指定级别的场景学习材料列表。

#### 获取所有场景摘要
- **端点**: `GET /scenes`
- **响应**: 所有场景学习材料的简要列表。

#### 获取场景详情
- **端点**: `GET /scenes/<int:scene_id>`
- **路径参数**: `scene_id` (int):
- **响应**: 单个场景学习材料的详细数据。

#### (模拟) 记录发音进度
- **端点**: `POST /progress/pronunciation`
- **请求体 (JSON)**: (具体字段用于未来扩展，当前为模拟响应)
    - `word_id` (int, required)
    - `is_correct` (boolean, required)
- **响应**: `{"updatedStats": {"totalCompleted": int, "streak": int, ...}}` (随机数据)。

#### (模拟) 记录视频进度
- **端点**: `POST /progress/video`
- **请求体 (JSON)**:
    - `course_id` (int, required)
    - `progress` (float, optional, default: 0): 观看进度百分比 (0-100)。
    - `current_time` (float, optional, default: 0): 当前观看时间点 (秒)。
- **响应**: `{"courseId": int, "lastPosition": float, "completionStatus": "string", ...}` (模拟数据)。

#### 获取推荐内容 (按级别)
- **端点**: `GET /content/recommendations`
- **查询参数**: `level` (string, optional, default: "beginner")
- **响应**: `{"words": [], "courses": [], "scenes": []}` 包含词汇、课程和场景的推荐列表。

#### (模拟) 获取会话得分
- **端点**: `GET /score/session/<session_id>`
- **路径参数**: `session_id` (string): 会话ID (格式如 "pronunciation_timestamp")。
- **响应**: 基于 `session_type` (从ID解析) 的模拟得分对象。

#### (模拟) 获取相关视频
- **端点**: `GET /video/related/<int:video_id>`
- **路径参数**: `video_id` (int): 视频ID。
- **响应**: 硬编码的相关视频列表。

#### (模拟) 数字人视频流
- **端点**: `POST /digital-human/stream`
- **请求体 (JSON)**:
    - `message` (string, required)
    - `emotion` (string, optional, default: "neutral")
- **响应**: `{"videoUrl": "string", "audioUrl": "string", "state": "string", "subtitles": []}` (模拟数据)。

---

### 静态文件与上传 (`static_bp`)

#### 上传音频文件
- **端点**: `POST /api/audio/upload`
- **描述**: 上传音频文件 (如用户发音录音)。
- **请求体 (Multipart Form-Data)**:
    - `audio` (file, required): 音频文件。
- **响应**: `{"fileUrl": "/uploads/<filename>", "fileId": "string"}`.

#### 访问上传的文件
- **端点**: `GET /uploads/<filename>`
- **描述**: 提供对已上传文件的直接访问。

#### 访问公共静态资源 (前端资源)
- **端点**: `GET /public/<path:path>`
- **描述**: 提供对 `dist/public` 目录下前端公共静态资源的访问。

#### 服务前端应用 (SPA Handler)
- **端点**: `GET /` 及 `GET /<path:path>` (未被其他API路由捕获的路径)
- **描述**: 服务前端单页应用。若请求路径对应 `dist/` 中的静态文件，则返回该文件；否则返回 `dist/index.html`。
---

## 开发工具与代码质量

后端项目使用多种工具确保代码质量和一致性：

### 代码格式化 - Black

- **配置**: 在 [`pyproject.toml`](pyproject.toml:25) 中配置
- **行长度**: 88 字符
- **目标版本**: Python 3.12+
- **排除目录**: `uploads/`

### 静态类型检查 - mypy

- **配置**: 在 [`pyproject.toml`](pyproject.toml:30) 中配置
- **Python 版本**: 3.12
- **严格模式**: 启用未类型化定义检查和未使用配置警告
- **排除目录**: `uploads/`

### 使用方法

在 `backend` 目录下执行以下命令：

```bash
# 使用 uv 运行 (推荐)
uv run black .          # 自动格式化代码
uv run mypy .           # 运行静态类型检查

# 传统方式 (需要先激活虚拟环境)
black .                 # 自动格式化代码
mypy .                  # 运行静态类型检查

# 检查代码格式但不修改
uv run black --check .  # 仅检查格式是否符合规范
```

### 开发建议

- 在提交代码前务必运行 `uv run black .` 格式化代码
- 定期运行 `uv run mypy .` 检查类型错误
- 建议在 IDE 中配置 Black 和 mypy 插件以获得实时反馈
