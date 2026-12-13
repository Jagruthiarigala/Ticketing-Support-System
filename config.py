import os

# Custom dependency-free .env loader to read configuration from .env file
def load_dotenv():
    base_dir = os.path.abspath(os.path.dirname(__file__))
    dot_env_path = os.path.join(base_dir, '.env')
    if os.path.exists(dot_env_path):
        with open(dot_env_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith('#'):
                    continue
                if '=' in line:
                    key, val = line.split('=', 1)
                    key = key.strip()
                    val = val.strip().strip("'").strip('"')
                    os.environ[key] = val

load_dotenv()

class Config:
    # Core Flask Configuration
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key-12345!')
    
    # Database Configuration
    # Fallback to local sqlite database in the project directory
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', f'sqlite:///{os.path.join(BASE_DIR, "ticketing_system.db")}')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Upload Configurations
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'app', 'static', 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB limit
    ALLOWED_EXTENSIONS = {'pdf', 'docx', 'xlsx', 'png', 'jpg', 'jpeg'}
    
    # JWT Settings
    JWT_SECRET = os.environ.get('JWT_SECRET', 'jwt-secret-key-67890!')
    JWT_EXPIRY_HOURS = 24
