from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path


class Settings(BaseSettings):
    # App
    APP_NAME: str = "BirdSense"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    # Database
    DATABASE_URL: str = "sqlite:///./birdsense.db"

    # JWT
    SECRET_KEY: str = "change-this-secret-key-in-production-32chars!!"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # Files
    UPLOAD_DIR: str = "uploads"
    MAX_AUDIO_SIZE_MB: int = 10
    ALLOWED_AUDIO_TYPES: str = "audio/mpeg,audio/wav,audio/wave,audio/x-wav,audio/ogg,audio/flac,audio/mp4"

    # ML
    MODEL_PATH: str = "model/bird_classifier.joblib"
    SCALER_PATH: str = "model/scaler.joblib"
    LABEL_ENCODER_PATH: str = "model/label_encoder.joblib"
    CONFIDENCE_THRESHOLD: float = 0.60
    SAMPLE_RATE: int = 22050
    N_MFCC: int = 40
    HOP_LENGTH: int = 512
    N_FFT: int = 2048

    # Admin seed
    ADMIN_EMAIL: str = "admin@birdsense.com"
    ADMIN_PASSWORD: str = "admin123"
    ADMIN_NAME: str = "Admin"

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        p.mkdir(parents=True, exist_ok=True)
        return p

    @property
    def model_path(self) -> Path:
        return Path(self.MODEL_PATH)

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
