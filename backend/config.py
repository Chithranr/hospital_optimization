import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

class Config:
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    DB_TYPE = os.getenv('DB_TYPE', 'sqlite').lower()

    if DB_TYPE == 'mysql':
        SQLALCHEMY_DATABASE_URI = (
            f"mysql+pymysql://{os.getenv('DB_USER', 'root')}:{os.getenv('DB_PASSWORD', 'rootpass')}"
            f"@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', 3306)}/{os.getenv('DB_NAME', 'hospital_optimization')}"
        )
    else:
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(BASE_DIR, os.getenv('SQLITE_DB', 'hospital_optimization.db'))}"

    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'supersecretkey')
    JWT_ACCESS_TOKEN_EXPIRES = int(os.getenv('JWT_EXPIRES_SECONDS', 86400))
    CORS_HEADERS = 'Content-Type'
    SIMULATION_INTERVAL_SECONDS = int(os.getenv('SIMULATION_INTERVAL_SECONDS', 20))
