from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        extra="ignore",
    )

    SPORTSDB_API_KEY: str = "3"
    SPORTSDB_BASE_URL: str = "https://www.thesportsdb.com/api/v1/json"
    CRICKET_API_KEY: str = ""
    FRONTEND_URL: str = "http://localhost:5173"
    DATA_DIR: str = "data"
    MODEL_DIR: str = "trained_models"
    DEFAULT_LEAGUE_ID: int = 4328

    @property
    def api_base(self) -> str:
        return f"{self.SPORTSDB_BASE_URL}/{self.SPORTSDB_API_KEY}"

    @property
    def data_path(self) -> Path:
        path = BASE_DIR / self.DATA_DIR
        path.mkdir(parents=True, exist_ok=True)
        return path

    @property
    def model_path(self) -> Path:
        path = BASE_DIR / self.MODEL_DIR
        path.mkdir(parents=True, exist_ok=True)
        return path


settings = Settings()
