import os
from dotenv import load_dotenv
from flask import Flask, request
from flask_cors import CORS
from werkzeug.middleware.proxy_fix import ProxyFix

from models import db, Word
from routes.ai_chat import ai_chat_bp
from routes.audio_collection import audio_collection_bp
from routes.community import community_bp
from routes.culture import culture_bp
from routes.dictionary import dictionary_bp
from routes.duel import duel_bp
from routes.home import home_bp
from routes.listening import listening_bp
from routes.misc import misc_bp
from routes.pronunciation import pronunciation_bp
from routes.static import static_bp
from routes.user import user_bp
from routes.videos import videos_bp
from seed import (
    seed_culture_courses,
    seed_dictionary_entries,
    seed_duel_phrases,
    seed_listening_data,
    seed_scene_studies,
    seed_community_data,
    seed_words,
)

# Load environment variables from .env file
load_dotenv()


def _env_flag(name: str, default: bool = False) -> bool:
    return os.environ.get(name, str(default)).lower() in ("true", "1", "yes", "on")


def _env_int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


def _split_origins(value: str | None) -> list[str]:
    if not value:
        return []
    return [origin.strip() for origin in value.split(",") if origin.strip()]


def create_app():
    app = Flask(__name__)
    debug_enabled = _env_flag("FLASK_DEBUG", False)

    trusted_proxy_count = _env_int("TRUSTED_PROXY_COUNT", 0)
    if trusted_proxy_count > 0:
        app.wsgi_app = ProxyFix(
            app.wsgi_app,
            x_for=trusted_proxy_count,
            x_proto=trusted_proxy_count,
            x_host=trusted_proxy_count,
            x_port=trusted_proxy_count,
        )

    cors_origins = _split_origins(os.environ.get("CORS_ORIGINS"))
    if cors_origins:
        CORS(
            app,
            resources={r"/api/*": {"origins": cors_origins}},
            supports_credentials=True,
        )
    elif debug_enabled:
        CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Database configuration
    database_url = os.environ.get("DATABASE_URL", "sqlite:///database.db")
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Secret key for session management
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key")
    app.config["DEBUG"] = debug_enabled
    app.config["MAX_CONTENT_LENGTH"] = _env_int("MAX_UPLOAD_MB", 20) * 1024 * 1024
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = os.environ.get(
        "SESSION_COOKIE_SAMESITE", "Lax"
    )
    app.config["SESSION_COOKIE_SECURE"] = _env_flag(
        "SESSION_COOKIE_SECURE", False
    )
    app.config["PREFERRED_URL_SCHEME"] = os.environ.get(
        "PREFERRED_URL_SCHEME", "https"
    )
    app.config["JSON_AS_ASCII"] = False

    # Initialize database
    db.init_app(app)

    # Configure upload folders
    upload_folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
    app.config["UPLOAD_FOLDER"] = upload_folder
    audio_collection_folder = os.environ.get("AUDIO_COLLECTION_DIR")
    if audio_collection_folder:
        if not os.path.isabs(audio_collection_folder):
            audio_collection_folder = os.path.join(
                os.path.dirname(os.path.abspath(__file__)),
                audio_collection_folder,
            )
    else:
        audio_collection_folder = os.path.join(
            os.path.dirname(os.path.abspath(__file__)), "collected_audio"
        )
    app.config["AUDIO_COLLECTION_FOLDER"] = audio_collection_folder

    # Set static folder for frontend assets
    frontend_dist = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist"
    )
    app.static_folder = frontend_dist

    # Ensure upload directory exists
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder)
    if not os.path.exists(audio_collection_folder):
        os.makedirs(audio_collection_folder)

    # Register Blueprints
    app.register_blueprint(user_bp)
    app.register_blueprint(community_bp)
    app.register_blueprint(audio_collection_bp)
    app.register_blueprint(pronunciation_bp)
    app.register_blueprint(dictionary_bp)
    app.register_blueprint(listening_bp)
    app.register_blueprint(ai_chat_bp)
    app.register_blueprint(culture_bp)
    app.register_blueprint(duel_bp)
    app.register_blueprint(misc_bp)
    app.register_blueprint(static_bp)
    app.register_blueprint(videos_bp)
    app.register_blueprint(home_bp)

    # Create database tables and seed with demo data
    # Note: We always recreate the database schema using SQLAlchemy models
    with app.app_context():
        try:
            # 首先确保数据库表已创建
            db.create_all()

            # 检查是否需要初始化演示数据
            if Word.query.count() == 0:
                print("检测到空数据库，正在初始化演示数据...")
                seed_words()
                seed_dictionary_entries()
                seed_duel_phrases()
                seed_culture_courses()
                seed_scene_studies()
                seed_listening_data()
                seed_community_data()
                print("演示数据初始化完成！")
        except Exception as e:
            print(f"自动初始化演示数据失败: {str(e)}")
            print("请手动运行 'python app.py' 或 'flask seed' 命令来重新初始化数据")

    @app.after_request
    def add_security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault(
            "Referrer-Policy", "strict-origin-when-cross-origin"
        )
        if request.is_secure:
            response.headers.setdefault(
                "Strict-Transport-Security",
                "max-age=31536000; includeSubDomains",
            )
        return response

    return app


app = create_app()


@app.cli.command("seed")
def seed_cli():
    """运行数据迁移脚本"""
    print("开始执行数据迁移...")

    # 首先确保数据库表已创建
    try:
        db.create_all()
        print("数据库表创建完成")
    except Exception as e:
        print(f"创建数据库表时出错: {str(e)}")
        return

    # 然后运行种子数据
    try:
        seed_words()
        seed_dictionary_entries()
        seed_duel_phrases()
        seed_culture_courses()
        seed_scene_studies()
        seed_listening_data()
        seed_community_data()
        print("数据迁移完成！")
    except Exception as e:
        print(f"种子数据创建失败: {str(e)}")


if __name__ == "__main__":
    # Read configuration from environment variables with defaults
    host = os.environ.get("FLASK_RUN_HOST", "0.0.0.0")
    port = int(os.environ.get("FLASK_RUN_PORT", "5000"))
    debug = _env_flag("FLASK_DEBUG", False)

    print(f"Starting 西芋老师 backend server on http://{host}:{port}")
    app.run(debug=debug, host=host, port=port)
