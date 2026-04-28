# backend/default_data.py


# 注意：pronunciation.py 路由已迁移到数据库，但此函数仍被其他路由使用
def get_pronunciation_words():
    return [
        {
            "id": 1,
            "chinese": "你好",
            "pinyin": "nǐ hǎo",
            "english": "hello",
            "level": "beginner",
        },
        {
            "id": 2,
            "chinese": "谢谢",
            "pinyin": "xiè xiè",
            "english": "thank you",
            "level": "beginner",
        },
        {
            "id": 3,
            "chinese": "再见",
            "pinyin": "zài jiàn",
            "english": "goodbye",
            "level": "beginner",
        },
        {
            "id": 4,
            "chinese": "早上好",
            "pinyin": "zǎo shang hǎo",
            "english": "good morning",
            "level": "beginner",
        },
        {
            "id": 5,
            "chinese": "晚安",
            "pinyin": "wǎn ān",
            "english": "good night",
            "level": "beginner",
        },
        {
            "id": 6,
            "chinese": "朋友",
            "pinyin": "péng yǒu",
            "english": "friend",
            "level": "hsk1-2",
        },
        {
            "id": 7,
            "chinese": "学校",
            "pinyin": "xué xiào",
            "english": "school",
            "level": "hsk1-2",
        },
        {
            "id": 8,
            "chinese": "老师",
            "pinyin": "lǎo shī",
            "english": "teacher",
            "level": "hsk1-2",
        },
        {
            "id": 9,
            "chinese": "学生",
            "pinyin": "xué shēng",
            "english": "student",
            "level": "hsk1-2",
        },
        {
            "id": 10,
            "chinese": "电脑",
            "pinyin": "diàn nǎo",
            "english": "computer",
            "level": "hsk1-2",
        },
        {
            "id": 11,
            "chinese": "经验",
            "pinyin": "jīng yàn",
            "english": "experience",
            "level": "hsk3-4",
        },
        {
            "id": 12,
            "chinese": "发展",
            "pinyin": "fā zhǎn",
            "english": "development",
            "level": "hsk3-4",
        },
        {
            "id": 13,
            "chinese": "机会",
            "pinyin": "jī huì",
            "english": "opportunity",
            "level": "hsk3-4",
        },
        {
            "id": 14,
            "chinese": "文化",
            "pinyin": "wén huà",
            "english": "culture",
            "level": "hsk3-4",
        },
        {
            "id": 15,
            "chinese": "问题",
            "pinyin": "wèn tí",
            "english": "problem",
            "level": "hsk3-4",
        },
        {
            "id": 16,
            "chinese": "繁荣",
            "pinyin": "fán róng",
            "english": "prosperity",
            "level": "hsk5-6",
        },
        {
            "id": 17,
            "chinese": "措施",
            "pinyin": "cuò shī",
            "english": "measure",
            "level": "hsk5-6",
        },
        {
            "id": 18,
            "chinese": "影响",
            "pinyin": "yǐng xiǎng",
            "english": "influence",
            "level": "hsk5-6",
        },
        {
            "id": 19,
            "chinese": "战略",
            "pinyin": "zhàn lüè",
            "english": "strategy",
            "level": "hsk5-6",
        },
        {
            "id": 20,
            "chinese": "理论",
            "pinyin": "lǐ lùn",
            "english": "theory",
            "level": "hsk5-6",
        },
        {
            "id": 21,
            "chinese": "移动支付",
            "pinyin": "yí dòng zhī fù",
            "english": "mobile payment",
            "level": "advanced",
        },
        {
            "id": 22,
            "chinese": "外卖",
            "pinyin": "wài mài",
            "english": "takeout",
            "level": "advanced",
        },
        {
            "id": 23,
            "chinese": "网购",
            "pinyin": "wǎng gòu",
            "english": "online shopping",
            "level": "advanced",
        },
        {
            "id": 24,
            "chinese": "二维码",
            "pinyin": "èr wéi mǎ",
            "english": "QR code",
            "level": "advanced",
        },
        {
            "id": 25,
            "chinese": "共享单车",
            "pinyin": "gòng xiǎng dān chē",
            "english": "bike sharing",
            "level": "advanced",
        },
    ]


# 注意：duel.py 路由已迁移到数据库，但此函数仍被 seed.py 使用
def get_duel_phrases():
    return [
        "今天天气真好，我们一起去爬山吧。",
        "学习中文可以让你更好地了解中国文化。",
        "请用普通话大声读出这句话。",
        "端午节大家都会吃粽子和赛龙舟。",
        "我最喜欢的中国菜是宫保鸡丁。",
        "他正在准备参加汉语水平考试。",
        "地铁站离这里大约五百米。",
        "谢谢大家的积极参与和配合。",
        "完成作业后别忘了检查一遍。",
        "新开的咖啡店装潢很有国潮风格。",
        "快来看这部最近大火的电视剧。",
        "他的中文水平越来越高了。",
        "今天的作业是写一篇关于环保的短文。",
        "你知道北京故宫有多大吗？",
        "请大家下午三点准时开会。",
        "中国的高铁技术在世界上非常先进。",
        "春节期间，家家户户都会贴春联。",
        "这家餐厅的麻婆豆腐做得特别正宗。",
        "学会使用筷子是学习中文的第一步。",
        "太极拳是中国传统的养生运动。",
        "现在很多年轻人喜欢穿汉服拍照。",
        "中医讲究望闻问切四种诊断方法。",
        "书法是中国文化的重要组成部分。",
        "移动支付让我们的生活变得更方便。",
        "中国的茶文化有着悠久的历史传统。",
    ]


#     ]
# 注意：dictionary.py 路由已迁移到数据库，但此函数仍被 seed.py 使用
def get_dictionary_entries():
    return [
        {
            "id": 1,
            "word": "端午",
            "pinyin": "duān wǔ",
            "definition": "Dragon Boat Festival",
            "example": "端午节我们一起去看龙舟比赛。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 2,
            "word": "粽子",
            "pinyin": "zòng zi",
            "definition": "sticky rice dumpling",
            "example": "我喜欢吃甜粽子。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 3,
            "word": "春节",
            "pinyin": "chūn jié",
            "definition": "Spring Festival",
            "example": "春节期间大家都会放鞭炮。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 4,
            "word": "红包",
            "pinyin": "hóng bāo",
            "definition": "red envelope for gift money",
            "example": "长辈给孩子发红包。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 5,
            "word": "龙舟",
            "pinyin": "lóng zhōu",
            "definition": "dragon boat",
            "example": "龙舟比赛十分精彩。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 6,
            "word": "舞狮",
            "pinyin": "wǔ shī",
            "definition": "lion dance",
            "example": "春节常见舞狮表演。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 7,
            "word": "饺子",
            "pinyin": "jiǎo zi",
            "definition": "dumpling",
            "example": "北方人在春节包饺子。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 8,
            "word": "旗袍",
            "pinyin": "qí páo",
            "definition": "traditional Chinese dress",
            "example": "她穿着漂亮的旗袍。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 9,
            "word": "古风",
            "pinyin": "gǔ fēng",
            "definition": "ancient-style aesthetic",
            "example": "古风音乐很受欢迎。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 10,
            "word": "汉字",
            "pinyin": "hàn zì",
            "definition": "Chinese character",
            "example": "书法家写的汉字非常美。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 11,
            "word": "直播",
            "pinyin": "zhí bō",
            "definition": "live streaming",
            "example": "他在网上做游戏直播。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 12,
            "word": "热搜",
            "pinyin": "rè sōu",
            "definition": "trending search",
            "example": "这件事马上登上热搜。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 13,
            "word": "网络梗",
            "pinyin": "wǎng luò gěng",
            "definition": "internet meme",
            "example": "这个网络梗大家都知道。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 14,
            "word": "文化",
            "pinyin": "wén huà",
            "definition": "culture",
            "example": "中国文化源远流长。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 15,
            "word": "社交媒体",
            "pinyin": "shè jiāo méi tǐ",
            "definition": "social media",
            "example": "人们通过社交媒体分享生活。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 16,
            "word": "国潮",
            "pinyin": "guó cháo",
            "definition": "Chinese style trend",
            "example": "年轻人都喜欢国潮品牌。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 17,
            "word": "直播带货",
            "pinyin": "zhí bō dài huò",
            "definition": "live-stream shopping",
            "example": "他靠直播带货赚了很多钱。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 18,
            "word": "汉服",
            "pinyin": "hàn fú",
            "definition": "traditional Han clothing",
            "example": "她穿着汉服参加活动。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 19,
            "word": "手办",
            "pinyin": "shǒu bàn",
            "definition": "figurine",
            "example": "他收藏了很多动漫手办。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 20,
            "word": "B站",
            "pinyin": "B zhàn",
            "definition": "Bilibili platform",
            "example": "我常在B站看视频。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 21,
            "word": "火锅",
            "pinyin": "huǒ guō",
            "definition": "hot pot",
            "example": "冬天我们喜欢一起吃火锅。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 22,
            "word": "长城",
            "pinyin": "cháng chéng",
            "definition": "Great Wall",
            "example": "长城是中国的象征之一。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 23,
            "word": "故宫",
            "pinyin": "gù gōng",
            "definition": "Forbidden City",
            "example": "北京故宫是明清两代的皇宫。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 24,
            "word": "熊猫",
            "pinyin": "xióng māo",
            "definition": "panda",
            "example": "熊猫是中国的国宝。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 25,
            "word": "功夫",
            "pinyin": "gōng fu",
            "definition": "Kung Fu (martial arts)",
            "example": "他对中国功夫很感兴趣。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 26,
            "word": "太极",
            "pinyin": "tài jí",
            "definition": "Tai Chi",
            "example": "早上公园里有很多人打太极。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 27,
            "word": "书法",
            "pinyin": "shū fǎ",
            "definition": "calligraphy",
            "example": "他的书法写得非常漂亮。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 28,
            "word": "京剧",
            "pinyin": "jīng jù",
            "definition": "Peking Opera",
            "example": "京剧是中国的传统戏剧。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 29,
            "word": "中秋节",
            "pinyin": "zhōng qiū jié",
            "definition": "Mid-Autumn Festival",
            "example": "中秋节我们会吃月饼。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 30,
            "word": "月饼",
            "pinyin": "yuè bǐng",
            "definition": "mooncake",
            "example": "这种月饼口味很独特。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 31,
            "word": "茶",
            "pinyin": "chá",
            "definition": "tea",
            "example": "中国人喜欢喝茶。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 32,
            "word": "丝绸",
            "pinyin": "sī chóu",
            "definition": "silk",
            "example": "丝绸是中国古代的重要发明。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 33,
            "word": "瓷器",
            "pinyin": "cí qì",
            "definition": "porcelain, china",
            "example": "景德镇的瓷器非常有名。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 34,
            "word": "高铁",
            "pinyin": "gāo tiě",
            "definition": "high-speed rail",
            "example": "中国的高铁网络非常发达。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 35,
            "word": "微信",
            "pinyin": "wēi xìn",
            "definition": "WeChat (social media app)",
            "example": "我们用微信保持联系。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 36,
            "word": "支付宝",
            "pinyin": "zhī fù bǎo",
            "definition": "Alipay (mobile payment app)",
            "example": "在中国，支付宝非常普及。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 37,
            "word": "淘宝",
            "pinyin": "táo bǎo",
            "definition": "Taobao (online shopping platform)",
            "example": "很多人喜欢在淘宝上购物。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 38,
            "word": "抖音",
            "pinyin": "dǒu yīn",
            "definition": "TikTok (short video app)",
            "example": "抖音上有很多有趣的短视频。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 39,
            "word": "快递",
            "pinyin": "kuài dì",
            "definition": "express delivery",
            "example": "你的快递明天就能到。",
            "image": "/public/placeholder.svg",
        },
        {
            "id": 40,
            "word": "外卖小哥",
            "pinyin": "wài mài xiǎo gē",
            "definition": "food delivery person",
            "example": "外卖小哥把午饭送来了。",
            "image": "/public/placeholder.svg",
        },
    ]


#         },
#     ]


def get_culture_courses():
    return [
        {
            "id": 1,
            "title": "中国茶文化简介",
            "description": "了解中国茶文化的历史和主要类型",
            "thumbnail": "/public/placeholder.svg",
            "level": "beginner",
            "duration": "5:30",
            "tags": ["文化", "历史", "饮食"],
        },
        {
            "id": 2,
            "title": "中国传统节日：春节",
            "description": "了解中国最重要的传统节日和相关习俗",
            "thumbnail": "/public/placeholder.svg",
            "level": "beginner",
            "duration": "7:15",
            "tags": ["传统", "节日", "习俗"],
        },
        {
            "id": 3,
            "title": "汉字的演变",
            "description": "探索汉字从甲骨文到现代汉字的发展历程",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk1-2",
            "duration": "8:45",
            "tags": ["汉字", "历史", "语言"],
        },
        {
            "id": 4,
            "title": "中国四大发明",
            "description": "纸、指南针、火药和印刷术的历史及影响",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk1-2",
            "duration": "10:20",
            "tags": ["科技", "历史", "发明"],
        },
        {
            "id": 5,
            "title": "中国传统音乐欣赏",
            "description": "古琴、二胡、笛子等传统乐器的介绍",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk3-4",
            "duration": "12:00",
            "tags": ["音乐", "艺术", "传统"],
        },
        {
            "id": 6,
            "title": "中国地理与气候",
            "description": "中国不同地区的地理特点和气候特色",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk3-4",
            "duration": "9:30",
            "tags": ["地理", "气候", "自然"],
        },
        {
            "id": 7,
            "title": "中国哲学思想简介",
            "description": "儒家、道家和佛教思想的基本概念",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk5-6",
            "duration": "15:45",
            "tags": ["哲学", "思想", "历史"],
        },
        {
            "id": 8,
            "title": "中国现代文学巨匠",
            "description": "鲁迅、老舍等现代文学作家及其作品",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk5-6",
            "duration": "14:10",
            "tags": ["文学", "作家", "现代"],
        },
        {
            "id": 9,
            "title": "丝绸之路历史",
            "description": "古代丝绸之路的形成与影响",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk5-6",
            "duration": "11:30",
            "tags": ["历史", "贸易", "文化"],
        },
        {
            "id": 10,
            "title": "现代中国科技发展",
            "description": "从高铁到移动支付的科技创新",
            "thumbnail": "/public/placeholder.svg",
            "level": "advanced",
            "duration": "13:20",
            "tags": ["科技", "发展", "创新"],
        },
        {
            "id": 11,
            "title": "中国书法艺术",
            "description": "探索中国书法的基本技法和美学原理",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk3-4",
            "duration": "16:30",
            "tags": ["艺术", "书法", "传统"],
        },
        {
            "id": 12,
            "title": "中国园林建筑",
            "description": "苏州园林、北京四合院等传统建筑风格",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk5-6",
            "duration": "18:45",
            "tags": ["建筑", "园林", "艺术"],
        },
        {
            "id": 13,
            "title": "中医养生文化",
            "description": "了解中医理论和日常养生方法",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk3-4",
            "duration": "14:20",
            "tags": ["中医", "养生", "健康"],
        },
        {
            "id": 14,
            "title": "中国武术入门",
            "description": "太极拳、功夫等传统武术的基本介绍",
            "thumbnail": "/public/placeholder.svg",
            "level": "hsk1-2",
            "duration": "12:15",
            "tags": ["武术", "运动", "传统"],
        },
        {
            "id": 15,
            "title": "现代中国电影发展",
            "description": "从第五代导演到当代电影的发展历程",
            "thumbnail": "/public/placeholder.svg",
            "level": "advanced",
            "duration": "20:30",
            "tags": ["电影", "艺术", "现代"],
        },
    ]


def get_scene_studies():
    return [
        {
            "id": 1,
            "title": "餐厅点餐",
            "description": "学习在中国餐厅如何点餐的常用词汇和表达",
            "image": "/public/placeholder.svg",
            "level": "beginner",
            "vocabulary": [
                {
                    "id": 101,
                    "chinese": "菜单",
                    "pinyin": "cài dān",
                    "english": "menu",
                    "level": "beginner",
                },
                {
                    "id": 102,
                    "chinese": "服务员",
                    "pinyin": "fú wù yuán",
                    "english": "waiter/waitress",
                    "level": "beginner",
                },
                {
                    "id": 103,
                    "chinese": "筷子",
                    "pinyin": "kuài zi",
                    "english": "chopsticks",
                    "level": "beginner",
                },
            ],
        },
        {
            "id": 2,
            "title": "问路",
            "description": "学习如何用中文询问和指引方向",
            "image": "/public/placeholder.svg",
            "level": "beginner",
            "vocabulary": [
                {
                    "id": 104,
                    "chinese": "左边",
                    "pinyin": "zuǒ biān",
                    "english": "left side",
                    "level": "beginner",
                },
                {
                    "id": 105,
                    "chinese": "右边",
                    "pinyin": "yòu biān",
                    "english": "right side",
                    "level": "beginner",
                },
                {
                    "id": 106,
                    "chinese": "直走",
                    "pinyin": "zhí zǒu",
                    "english": "go straight",
                    "level": "beginner",
                },
            ],
        },
        {
            "id": 3,
            "title": "购物场景",
            "description": "在中国商场或市场购物时的常用表达",
            "image": "/public/placeholder.svg",
            "level": "hsk1-2",
            "vocabulary": [
                {
                    "id": 107,
                    "chinese": "打折",
                    "pinyin": "dǎ zhé",
                    "english": "discount",
                    "level": "hsk1-2",
                },
                {
                    "id": 108,
                    "chinese": "便宜",
                    "pinyin": "pián yi",
                    "english": "cheap",
                    "level": "hsk1-2",
                },
                {
                    "id": 109,
                    "chinese": "贵",
                    "pinyin": "guì",
                    "english": "expensive",
                    "level": "hsk1-2",
                },
            ],
        },
        {
            "id": 4,
            "title": "医院就诊",
            "description": "学习在医院就诊时的重要词汇和对话",
            "image": "/public/placeholder.svg",
            "level": "hsk3-4",
            "vocabulary": [
                {
                    "id": 110,
                    "chinese": "挂号",
                    "pinyin": "guà hào",
                    "english": "to register (at a hospital)",
                    "level": "hsk3-4",
                },
                {
                    "id": 111,
                    "chinese": "药",
                    "pinyin": "yào",
                    "english": "medicine",
                    "level": "hsk3-4",
                },
                {
                    "id": 112,
                    "chinese": "症状",
                    "pinyin": "zhèng zhuàng",
                    "english": "symptoms",
                    "level": "hsk3-4",
                },
            ],
        },
        {
            "id": 5,
            "title": "商务会议",
            "description": "商务环境中的正式会议用语",
            "image": "/public/placeholder.svg",
            "level": "hsk5-6",
            "vocabulary": [
                {
                    "id": 113,
                    "chinese": "合作",
                    "pinyin": "hé zuò",
                    "english": "cooperation",
                    "level": "hsk5-6",
                },
                {
                    "id": 114,
                    "chinese": "谈判",
                    "pinyin": "tán pàn",
                    "english": "negotiation",
                    "level": "hsk5-6",
                },
                {
                    "id": 115,
                    "chinese": "合同",
                    "pinyin": "hé tong",
                    "english": "contract",
                    "level": "hsk5-6",
                },
            ],
        },
        {
            "id": 6,
            "title": "机场办理登机",
            "description": "在机场值机和登机的常用表达",
            "image": "/public/placeholder.svg",
            "level": "hsk3-4",
            "vocabulary": [
                {
                    "id": 116,
                    "chinese": "登机牌",
                    "pinyin": "dēng jī pái",
                    "english": "boarding pass",
                    "level": "hsk3-4",
                },
                {
                    "id": 117,
                    "chinese": "托运",
                    "pinyin": "tuō yùn",
                    "english": "check in luggage",
                    "level": "hsk3-4",
                },
            ],
        },
        {
            "id": 7,
            "title": "地铁出行",
            "description": "使用地铁时的常见词汇和句式",
            "image": "/public/placeholder.svg",
            "level": "hsk1-2",
            "vocabulary": [
                {
                    "id": 118,
                    "chinese": "地铁站",
                    "pinyin": "dì tiě zhàn",
                    "english": "metro station",
                    "level": "hsk1-2",
                },
                {
                    "id": 119,
                    "chinese": "换乘",
                    "pinyin": "huàn chéng",
                    "english": "transfer",
                    "level": "hsk1-2",
                },
            ],
        },
        {
            "id": 8,
            "title": "银行办事",
            "description": "在银行开户、存取款等常用表达",
            "image": "/public/placeholder.svg",
            "level": "hsk1-2",
            "vocabulary": [
                {
                    "id": 120,
                    "chinese": "开户",
                    "pinyin": "kāi hù",
                    "english": "open an account",
                    "level": "hsk1-2",
                },
                {
                    "id": 121,
                    "chinese": "存款",
                    "pinyin": "cún kuǎn",
                    "english": "deposit",
                    "level": "hsk1-2",
                },
                {
                    "id": 122,
                    "chinese": "取款",
                    "pinyin": "qǔ kuǎn",
                    "english": "withdraw",
                    "level": "hsk1-2",
                },
            ],
        },
        {
            "id": 9,
            "title": "酒店入住",
            "description": "酒店预订、入住和退房的常用词汇",
            "image": "/public/placeholder.svg",
            "level": "hsk3-4",
            "vocabulary": [
                {
                    "id": 123,
                    "chinese": "预订",
                    "pinyin": "yù dìng",
                    "english": "reservation",
                    "level": "hsk3-4",
                },
                {
                    "id": 124,
                    "chinese": "入住",
                    "pinyin": "rù zhù",
                    "english": "check in",
                    "level": "hsk3-4",
                },
                {
                    "id": 125,
                    "chinese": "退房",
                    "pinyin": "tuì fáng",
                    "english": "check out",
                    "level": "hsk3-4",
                },
                {
                    "id": 126,
                    "chinese": "房卡",
                    "pinyin": "fáng kǎ",
                    "english": "room card",
                    "level": "hsk3-4",
                },
            ],
        },
        {
            "id": 10,
            "title": "快递收发",
            "description": "寄送和接收快递包裹的实用表达",
            "image": "/public/placeholder.svg",
            "level": "hsk1-2",
            "vocabulary": [
                {
                    "id": 127,
                    "chinese": "快递",
                    "pinyin": "kuài dì",
                    "english": "express delivery",
                    "level": "hsk1-2",
                },
                {
                    "id": 128,
                    "chinese": "包裹",
                    "pinyin": "bāo guǒ",
                    "english": "package",
                    "level": "hsk1-2",
                },
                {
                    "id": 129,
                    "chinese": "签收",
                    "pinyin": "qiān shōu",
                    "english": "sign for receipt",
                    "level": "hsk1-2",
                },
            ],
        },
    ]


def get_daily_listening_summary():
    return [
        "中国航天新进展引发关注",
        "端午假期旅游人数创下新高",
        "新一季文化节目即将开播",
        "知名电影节开幕吸引影迷",
        "新科技产品在华发布",
    ]


def get_listening_items_data():
    """提供用于数据库填充的完整听力项目数据"""
    items = [
        {
            "id": 1,
            "title": "端午节的诗歌",
            "description": "端午节纪念屈原，人们会赛龙舟、吃粽子。通过诗歌感受传统文化内涵。",
            "cover": "/public/listen-duanwu.png",
            "duration": "3:45",
            "source": "西芋之声",
            "play_count": 15243,
            "likes": 230,
            "tags": "节日,诗歌,传统",
            "content": "听众朋友们，大家好，欢迎收听本期的“西芋之声”。农历五月初五，是中华民族古老的传统节日——端午节。它又被称为端阳节、龙舟节、重午节等。关于端午的起源，流传最广的说法是为了纪念伟大的爱国诗人屈原。然而，端午节的习俗远早于屈原的时代，它融合了古代的星象崇拜、龙图腾祭祀以及避瘟保健等多种民俗，文化内涵极其丰富。\n\n在这一天，中国南北各地都有着异彩纷呈的庆祝活动。其中，吃粽子和赛龙舟是最具代表性的两大习俗。粽子，用翠绿的粽叶包裹着雪白的糯米，或甜或咸，风味各异，象征着人们对屈原的祭奠和对丰收的期盼。而江河之上，百舸争流，龙舟竞渡，鼓声震天，展现了团结协作、奋勇争先的民族精神。\n\n除了这两项活动，人们还会在家门口悬挂艾草与菖蒲，传说这能驱邪避瘟、净化空气。孩子们会佩戴五彩丝线编织的“长命缕”和精致的香囊，据说可以辟邪祈福，带来健康。在一些地区，还有饮雄黄酒、点雄黄于孩童额头的习俗，以求驱除毒虫，护佑平安。\n\n千百年来，无数文人墨客为端午节留下了不朽的诗篇。今天，就让我们一同品味其中的几首，感受古人眼中的端午情思。\n\n首先，我们来欣赏唐代诗人杜甫的《端午日赐衣》。这首诗描绘了唐代宫廷在端午节赐予臣子衣物的习俗，反映了节日的庄重与皇恩的浩荡。\n\n（朗诵，配乐）\n宫衣亦有名，端午被恩荣。\n细葛含风软，香罗叠雪轻。\n自天题处湿，当暑著来清。\n意内称长短，终身荷圣情。\n\n这首诗不仅描绘了夏日衣料的轻薄舒适，更表达了诗人对皇恩的感激之情。通过这首诗，我们可以窥见唐代端午节的宫廷文化一角。\n\n接下来，让我们感受另一首充满家国情怀的诗篇。南宋末年的民族英雄文天祥，在他的《端午》一诗中，抒发了身处逆境却壮志不屈的情感。\n\n（朗诵，配乐）\n堪笑楚江空渺渺，不能洗得直臣冤。\n至今父老乡邻谈，精魄常随尺素翻。\n\n诗中，文天祥感叹浩渺的楚江也洗不清屈原这样的忠臣的冤屈。直到今天，乡亲父老们谈论起他，仿佛他的精魂还在随着书卷飘动。这既是对屈原的凭吊，也是诗人自己爱国情怀的写照。\n\n最后，让我们回到宋代诗人张耒的《和端午》，这首诗同样直接表达了对屈原的怀念与惋惜。\n\n（朗诵，配乐）\n竞渡深悲千载冤，忠魂一去讵能还。\n国亡身殒今何有，只留离骚在世间。\n\n诗中提到了赛龙舟（竞渡）这一习俗，并将其与屈原的千古奇冤联系起来。诗人感叹，虽然国家和屈原的生命都已逝去，但他的精神和伟大的作品《离骚》却永远流传在世间，激励着后人。\n\n从古代诗词到今天的我们，端午节的内涵在不断丰富。它不仅是品尝粽子、观看龙舟赛的欢乐时刻，更是一个传承民族精神、感受文化自信的重要载体。无论是纪念屈原的爱国情操，还是祈求安康的传统习俗，都体现了中华民族对历史的尊重和对生活的热爱。\n\n（结束音乐）\n\n希望今天的节目，能让您在诗词的韵味中，更深切地感受到端午节的魅力。西芋之声祝您端午安康，阖家幸福。我们下期再会。",
            "media_url": "/public/placeholder.mp3",
            "category_id": 3,
        },
        {
            "id": 2,
            "title": "北京胡同漫游",
            "description": "带你穿梭老北京胡同，了解京味文化和胡同里的生活故事。",
            "cover": "/public/listen-hutong.jpg",
            "duration": "4:20",
            "source": "京城记",
            "play_count": 9876,
            "likes": 180,
            "tags": "城市,历史,文化",
            "content": "北京的胡同，是这座古老都城的血脉。它们不仅仅是城市的交通网络，更是普通百姓生活的舞台。漫步在纵横交错的胡同里，仿佛能听到历史的回声。从元代的规划到明清的繁荣，再到现代的变迁，每一条胡同都有说不完的故事。灰色的砖墙、古老的门楼、悠闲的居民，共同构成了一幅独特的京城生活画卷。让我们一起走进胡同深处，感受那份宁静与地道的京味儿。",
            "media_url": "/public/placeholder.mp3",
            "category_id": 5,
        },
        {
            "id": 3,
            "title": "传统音乐赏析",
            "description": "欣赏古筝、二胡等传统乐器，感受中国音乐之美。",
            "cover": "/public/listen-music.webp",
            "duration": "5:10",
            "source": "国乐堂",
            "play_count": 20456,
            "likes": 450,
            "tags": "音乐,艺术,传统",
            "content": "中国传统音乐是中华文化宝库中的璀璨明珠。它以独特的五声音阶为基础，旋律优美，意境深远。无论是如高山流水般清澈的古琴，还是如泣如诉般婉转的二胡，亦或是清脆悠扬的笛子，每一种乐器都有其独特的表现力。本期节目将带您欣赏几段经典的传统音乐作品，一同感受那份跨越时空的艺术魅力。",
            "media_url": "/public/placeholder.mp3",
            "category_id": 3,
        },
        {
            "id": 4,
            "title": "民俗故事精选",
            "description": "聆听牛郎织女、白蛇传等经典民间故事。",
            "cover": "/public/listen-folk.png",
            "duration": "8:15",
            "source": "故事会",
            "play_count": 11234,
            "likes": 150,
            "tags": "故事,传统,神话",
            "content": "中国民间故事充满了智慧、想象和对美好生活的向往。从牛郎织女的忠贞爱情，到白蛇传的曲折传奇，再到愚公移山的坚韧不拔，这些故事代代相传，塑造了中华民族的品格。它们不仅是儿童的睡前读物，更是成年人回味无穷的文化瑰宝。",
            "media_url": "/public/placeholder.mp3",
            "category_id": 3,
        },
        {
            "id": 5,
            "title": "美食文化漫谈",
            "description": "探讨中国八大菜系及其背后的文化故事。",
            "cover": "/public/listen-food.png",
            "duration": "7:30",
            "source": "舌尖上的中国",
            "play_count": 17689,
            "likes": 320,
            "tags": "美食,文化,历史",
            "content": "中国饮食文化博大精深，八大菜系——川、鲁、粤、苏、闽、浙、湘、徽，各有千秋。每一道菜的背后，都蕴含着独特的地域风情、历史典故和烹饪哲学。本期节目将带您领略不同菜系的魅力，探讨美食与文化之间密不可分的关系。",
            "media_url": "/public/placeholder.mp3",
            "category_id": 3,
        },
    ]

    # 添加HSK听力数据
    hsk_category_id = 6  # 对应 "HSK真题"
    start_id = len(items) + 1
    for level in range(1, 7):
        for i in range(1, 5):
            item_id = start_id + (level - 1) * 4 + (i - 1)
            items.append(
                {
                    "id": item_id,
                    "title": f"HSK{level}级听力（第{i}套）",
                    "description": f"HSK{level}级听力练习，第{i}套。",
                    "cover": "/public/listen-hsk.jpg",
                    "duration": "15:00",
                    "source": "考试中心",
                    "play_count": 1000 + item_id,
                    "likes": 50 + item_id,
                    "tags": f"HSK,HSK{level},考试,真题",
                    "content": f"这是HSK{level}级听力第{i}套的文本内容。稍后将由人工填入。",
                    "media_url": ("/public/placeholder.mp3"),
                    "category_id": hsk_category_id,
                }
            )
            if level == 6 and i == 4:
                items[-1]["media_url"] = "/public/H61007.mp3"
                items[-1][
                    "content"
                ] = """第一部分

第1到15题，请选出与所听内容一致的一项。现在开始第1题：  

1. 一家时装店门口，有个人对一个女孩儿说：“你可以和我说几句话吗？”女孩儿好奇地问：“为什么？”“我妻子进去一个多小时了，但如果她看见我和你说话......”没等他说完，他妻子已快步走出时装店，挽着他离开了。  

2. 唐三彩是一种盛行于唐代的陶器，以黄、白、绿为基本颜色。唐三彩已经有一千三百多年的历史了，它吸收了中国国画、雕塑等工艺美术的特点，是一种具有中国独特风格的传统工艺品。  

3. 研究发现，人们在一生中发挥的能力只不过是他全部潜能的百分之八，还有百分之九十二都在沉睡。因此，人的一生是一个不断成长的过程，需要不断挖掘自己的潜力，才能把自己的潜力发挥到最大程度。  

4. 袁隆平被美国科学院选聘为外籍院士，院长介绍他当选的理由是：“袁隆平先生发明杂交水稻技术，为全世界粮食安全做出了杰出的贡献，增产的粮食每年为世界解决了七千万人的吃饭问题。”  

5. 今明两天，本市大部分地区将出现高温天气，此次高温将持续到本周五，周六气温会有所下降，午后有小雨。再次提醒大家近期应尽量避免午后高温时段的户外活动。  

6. 许多时候，我们只看到了成功者头上巨大的光环，却往往忽视了这背后流淌过的汗水。如果你只付出一丁点儿努力，就不要奢望丰厚的回报。一分耕耘，一分收获，付出多少就会得到多少，这个世界就是这么公平。  

7. 看别人的生活时，我们总喜欢放大他们的幸福，忽略他们生活中的不幸；而在看待自己的生活时，往往忽略了自己的幸福，夸大了自己的烦恼，所以，我们对自己的生活总是有太多的不满。  

8. “福如东海，寿比南山”是祝愿老年人吉祥如意、身体健康、长命百岁的意思，是中国人在给老年人祝寿时经常要说的话，它体现了中国的孝道文化，包含着晚辈对长辈的孝心和祝福。  

9. 父亲是儿子的第一个男子汉榜样。从父亲身上，男孩儿学习如何举手投足、如何待人接物、如何关爱女性。每个父亲都很容易从儿子身上发现自己的影子，每个儿子长大以后，也会发现自己越来越像父亲。  

10. 承德避暑山庄是名副其实的避暑胜地。山庄内的温度一般要比庄外低三到五度，所以每年夏天都会有大量的游客前往避暑山庄。山庄内的荷花也极富盛名，七八月份荷花开满池塘，花期要一直持续到九月末。  

11. 唠叨，在某种程度上帮助女性延长了记忆和寿命。在唠叨中，她们对某一事或某一人的关注和记忆必然得到加强。女性比男性更乐于与人言语交流，而言语交流是不可或缺的心理宣泄方式。  

12. 李先生为人吝啬。一天，他的两个朋友约他星期天聚会，一个朋友说：“我带面包和牛奶。”另一个朋友说：“我带一箱啤酒去。”李先生说：“那......我带我弟弟......”  

13. 很难想象，没有书本，知识将如何传播。仅仅是口耳相传，传播的力度实在太有限了。书本通过印刷，可以大量地复制，这便有了知识的传播和思想的交流。有人说印刷术是“文明之母”，这是一点儿也不过分的。  

14. 微笑，不论是对上司，还是对门卫，应该都是一样的。微笑是对他人的尊重，同时也是对生活的尊重。微笑是有回报的，就像物理学上所说的力的平衡，你对别人的微笑越多，别人对你的微笑也会越多。  

15. 风遇到防护林时，速度会减小百分之七十到八十。等穿过防护林，到距离防护林林木高度约二十倍的地方时，风会恢复到原来的速度。所以防护林必须是平行排列的许多林带，两排间距不要超过林木高度的二十倍。  

第二部分

第16到30题，请选出正确答案。现在开始第16到20题：  

第16到20题是根据下面一段采访：  

男：这期节目我们请到的嘉宾是著名节目主持人陈鲁豫小姐。鲁豫你好，我们知道你的访谈节目《鲁豫有约》很受观众的欢迎，我个人也非常喜欢看，不过我注意到早期的《鲁豫有约》和后期的不大一样，是这样吗？  
女：对，是这样的。前期和后期其实很像是两个节目，节目的状态、内容、人物都发生了变化。早期我们请的嘉宾一定是有经历、有阅历的人，我们一起回顾一些历史。后期我们的节目主要是关注了现在的社会话题。  
男：确实是这样的。我还注意到你的节目中有一个很特别的道具，就是黄色的沙发，是你自己选择的吗？  
女：是的。首先，我觉得沙发可以让我和嘉宾坐得很舒服、很放松。另外，黄色是对观众以及现场嘉宾的视觉缓和，符合视觉心理。也就是说，主要还是为了让大家舒服。  
男：你的老板评价你的三个特点是“准确的提问、及时真挚的感叹和温和的聆听”，你怎么看？  
女：我觉得倾听是一件非常重要的事情。首先，倾听需要足够的自信，爱抢话的主持人其实是不自信的主持人。其二，对待不同的人，我会用不同的语言方式去交流。还有一点，我很敏感，作为一个采访者，我认为敏感也是必须的。  
男：可能也正是因为这样，每次我看你的节目，我都觉得你是在访问心灵。  
女：我认为不可能访问心灵的全部。最好的状态也只是对方把他的心灵打开了一扇窗，展示了一个角落。访问心灵，是我想达到的目标。《南方周末》的记者有一次采访我，问到我的秘密武器是什么，我觉得是“让嘉宾在我采访的过程中爱上我”。我所说的“爱”指的是嘉宾对我的欣赏和信赖，我觉得这和你所说的访问心灵是一个意思。访问心灵就是让嘉宾把心打开，但只有嘉宾信任自己，才会把心打开。  

16. 女的是做什么的？  
17. 《鲁豫有约》后期节目关注什么？  
18. 女的选用黄色沙发的主要目的是什么？  
19. 关于倾听，女的有什么看法？  
20. 女的有一个秘密武器是什么？  

第21到25题是根据下面一段采访：  

女：我们今天有幸邀请到了台湾著名的收藏家王度先生，聊一聊老人家的收藏经历。请问您是什么时候开始对文物收藏感兴趣的？  
男：上个世纪六十年代，那时候我在美国留学打工，有一天，在一家店里看到六把小紫砂壶，非常漂亮。老板开价每把一百美元，我当时月薪只有三百美元，于是省吃俭用全部都买下了。后来请人一鉴定，才知道其中一把壶已经流传了四百多年，我的收藏就是这么开始的。后来，我去几个博物馆参观，一看那么多中国文物都在外国人的博物馆里，我就说，我将来有钱啊，一定要做收藏，都给它们买回来。现在我想开了，在他们的博物馆，成千上万的人去参观，看到的也是中国的东西。  
女：听说您的收藏品台湾和大陆都有，捐出去的比卖的多。  
男：这没有什么不好，只是你要换个角度想。有舍才有得。捐给博物馆，它们可以永久替我保存。凡有学校、博物馆能保护好这些文物，我都捐。  
女：您把所有的财产都用来收藏文物，甚至卖房子也要买文物，您觉得值得吗？  
男：我认为我做的，比我父亲留给我房子还要好。当时不知道，现在我认为我做对了。钱再多，就多一个零嘛，一百亿和一千亿根本没有区别。但我保护文物五十年如一日，现在树也长大了，花也开了，开始结果了，是该收获的时候了。  
女：您去年获得了北京大学的荣誉博士学位，这对您来说算是一种收获吗？  
男：我一个小商人，能拿到北大的博士学位，不是因为我有钱，是因为我保护中华文物五十年。  
女：五十年您收获了一个荣誉博士，您今后还打算收获些什么？  
男：老天对我已经太厚爱了，我得到了我所有想要的东西。但我还有一个梦想，我收藏了一对明朝的刀，已经收藏三十年了。别人出多少钱，我都不会卖。我想等我死了以后一把送给大陆，一把送给台湾，希望将来能存在一起，这两把刀应该留在我们中国。  

21. 男的收藏的第一件文物是什么？  
22. 男的获得了哪个大学的荣誉博士学位？  
23. 男的收藏文物多少年了？  
24. 关于男的，下列哪项正确？  
25. 男的还有什么愿望？  

第26到30题是根据下面一段采访：  

女：国外对针灸一直很有兴趣，先请您谈谈这其中的原因吧。  
男：针灸疗法简便易行，行之有效，在治疗很多疾病中可以起到立竿见影的作用。比如说牙疼、腰疼这类疼痛性疾病，很多好的医生可以做到一针下去病痛顿除，所以很容易被大家接受。再者，它对人体没有任何伤害，是一种纯自然疗法，非常符合现代人对疾病的治疗理论，所以国外对针灸的兴趣是非常大的。当然，针灸还可以治很多慢性病，它主要是通过治疗来调动人体自身的抗病抵御能力，这也是国外人对针灸感兴趣的原因之一。  
女：从西方只认同针灸的实践来看，您是否认为中医推广的力度还远远不够？  
男：我很同意你的看法，中医要发展还是任重道远，特别是中药服用比较复杂，要煎煮，口感也不好，不方便携带，所以如果给药途径没有重大变革，推广会有难度。现在有免煎颗粒，比过去就好得多了。再者，我们的宣传也不到位，大家没有认识到整体调整、调动自身免疫功能来战胜疾病的好处。  
女：有人说，中医是养生，西医是治病。您赞同这种说法吗？  
男：其实西医也有很多是养生的理论，中医也有很多治病的办法。看问题应该理性，应该平和，所以对这种说法我不能完全赞同。  
女：您如何看待中西医结合这一问题？  
男：我曾在《百家讲坛》中专门讲到中西医结合的问题，中医和西医尽管是两种医学理论体系，但是它们的研究客体是一个，都是人，所以它们在理论上有一定的通用性，在治疗上有很大的互补性。我常说，中医是寸，寸有所长；西医是尺，尺有所短，我们如果能很好地把它们结合在一起，来治疗疾病，将会事半功倍。  

26. 关于针灸疗法，下列哪项正确？  
27. 中药有什么缺点？  
28. 关于中医推广，男的是什么看法？  
29. 男的怎样看待中医和西医？  
30. 这段对话主要谈的是什么？  

第三部分

第31到50题，请选出正确答案。现在开始第31到33题：  

第31到33题是根据下面一段话：  

一位父亲把儿子送到一个武术老师那里，请他培养儿子的男子汉气概。一年后，父亲来接儿子回家。武术老师安排了一场武术比赛，让这位父亲看看他的培养成果。在比赛中，男孩儿被打倒了十多次，但每次他都重新站起来。父亲对此很不满意：“我儿子怎么总是被打倒啊？”武术老师说：“难道你没看到你儿子一被打倒，就又马上站起来了吗？这种顽强的毅力就是真正的男子汉气概。”于是那位父亲满意地带着儿子回去了。  

的确，人是脆弱的，难免会有倒下的时候，但倒下并不可怕，只要倒下后能站起来，继续人生的目标，就是好样的。人活着就要有一种精神，一种不畏惧挫折、不断站起来的精神。  

31. 武术老师为什么安排比赛？  
32. 那位父亲对什么不满意？  
33. 根据这段话，什么是真正的男子汉气概？  

第34到36题是根据下面一段话：  

好工作不是让你能发挥到别人的水平，而是发挥出你自己的能力。其实能力包括很多方面，这里特别强调一点，那就是性格——性格决定命运。比方说，有一些人性格相对比较外向，有热情有活力，总是愿意研究新鲜事物，能忍受不确定感，适合做些灵活度比较高的工作。而与之相对，有的人做事按部就班，墨守成规。这种性格也适合做很多事情，比如一些规则性强的工作，但是它也存在很大的缺陷，就是创造性可能不够，缺乏灵活度。  

所以，每个人在找工作的时候要想到职业规划这个问题，就是你的性格特点是什么，你适合找什么样的工作，什么工作能发挥你的特长，而不是别人说这个工作好，社会推崇这个工作，你就非要去做。  

34. 性格内向的人适合做什么样的工作？  
35. 根据这段话，可以知道什么？  
36. 这段话主要谈什么？  

第37到40题是根据下面一段话：  

华南虎又称“中国虎”，是中国特有的虎种，它们曾经生活在中国中部和南部。华南虎的特点是头圆，耳短，四肢粗大有力，尾较长，全身橙黄色并布满黑色横纹，胸腹部杂有较多的乳白色。较其他虎种更为原始，更接近老虎的直系祖先——中华古猫。华南虎雄虎从头到尾身长约一点八米，重约一百五十到两百二十五公斤。雌虎从头至尾身长约一点六至一点七米，体重约一百一十公斤。华南虎主要生活在森林山地，多单独生活，不成群，多在夜间活动，嗅觉发达，行动敏捷，善于游泳，但不善于爬树。  

所有的老虎种类中，华南虎是最为濒临灭绝的一种，目前几乎在野外灭绝，仅在各地动物园、繁殖基地里人工饲养着不到一百只。华南虎不仅在生态系统中发挥着极其重要的作用，而且它的起源、扩散以及分布区的变迁过程，在研究虎的起源和演化等方面具有不可替代的科学价值。  

华南虎，现在成了举世瞩目的明星。只是聚光灯下空空落落，主角缺席。我们不知野生华南虎身在何处，甚至，不知道它们是否已经永远告别了这个世界。  

37. 与其他虎种相比，华南虎有什么特点？  
38. 关于华南虎，下列哪项正确？  
39. 华南虎现状怎么样？  
40. 关于野生华南虎，说话人是什么看法？  

第41到43题是根据下面一段话：  

世界博览会简称世博会，被誉为世界经济、科技、文化的“奥林匹克”盛会。世博会集人类文明之大成，其特点是举办时间长、展出规模大、参展国家多、影响深远。世博会是人类的聚会，人们从世界各地汇聚一处，展示各自的产品与技艺，赞美各自的故乡和祖国。  

早在公元五世纪，波斯就举办了第一个超越集市功能的展览会。十八世纪末，人们逐渐想到举办与集市相似但只展不卖的展览会。而现代意义的世博会则发源于十九世纪中叶工业革命萌芽之际。世博会已经先后举办过四十届。二零一零年第四十一届世博会在中国上海举行，它以“城市，让生活更美好”为主题，有超过二百四十个国家和地区组织参展。  

41. 世博会有什么特点？  
42. 现代意义上的世博会发源于什么时候？  
43. 上海世博会的主题是什么？  

第44到47题是根据下面一段话：  

适当的自责是有责任感的表现，但自责过度会给自己很大的心理压力。过于追求完美的人，因为对自己要求很高，凡事都要求周密，希望一切事情的进展和变化都在自己的掌握之中，如果没能达到自己预期的目标，便把问题归咎于自己，这无形中便成了他们的负担——过于在意别人的看法和自己曾经犯过的错误。追求完美的人一定活得比一般人累。而且与他们工作或生活在一起的人，也会因为被他们要求，而活得比较累。  

一般人与完美无缺的人交往时，总难免因为自己不如对方而有点儿自卑。如果发现精明人也和自己一样有缺点，就会减轻自己的自卑，感到安全，也就更愿意与之交往。你想，谁会愿意和那些容易让自己感到自卑的人交往呢？所以不太完美的人更容易让人觉得可亲、可爱。  

从另一个角度来看，世界上不可能存在真正完美、没有缺点的人。如果一个人总是表现得很完美，很容易让人怀疑其中有造假的成分。或者说，故意把自己表现得很完美，这本身恐怕就是一个缺点。  

44. “把问题归咎于自己”是什么意思？  
45. 下列哪项是说话人的观点？  
46. 根据这段话，什么样的人让人觉得可亲、可爱？  
47. 这段话主要谈什么？  

第48到50题是根据下面一段话：  

关于儿童何时开始学习外语的问题，有的人主张越早越好，有的人主张在一个适当的年龄，还有人认为三至六岁的小孩儿，学习语言的能力处于巅峰状态，是学习第二种语言的最理想时期。  

在这个年龄段的孩子，学习第二种语言就像学习母语一样容易，并且无须任何种类的正式功课，只需要用母亲教小孩子学习母语的方式教就可以了。也就是说，他只需要常常听某一个人或某些人流利地对他说第二种语言即可。记住，不要在差不多同一时间内既对孩子说母语，又对孩子说第二种语言，这会令孩子无所适从。应该在某些特定的时间或特定地方，只对孩子说第二种语言，或者特定的人对孩子只说第二种语言。  

48. 关于孩子学外语，下列哪项正确？  
49. “这会令孩子无所适从”是什么意思？  
50. 这段话主要告诉我们什么？  

听力考试现在结束。"""
    return items


def get_listening_categories():
    return [
        {"id": 1, "name": "中文教材"},
        {"id": 2, "name": "中文新闻"},
        {"id": 3, "name": "中国文化"},
        {"id": 4, "name": "时事评论"},
        {"id": 5, "name": "旅游观光"},
        {"id": 6, "name": "HSK真题"},
    ]


def get_ai_reply(message: str) -> str:
    """Return a simple AI reply referencing a random dictionary entry."""
    # 注意：这个函数仍然引用了已注释的 get_dictionary_entries()
    # 如果需要使用，应该从数据库中获取词典条目
    return f"关于\u201c{message}\u201d的回复。这是一个简单的AI回复示例。"
