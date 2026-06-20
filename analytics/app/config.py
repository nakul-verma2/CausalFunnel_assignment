from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    mongo_uri: str
    redis_url: str
    mongo_db_name: str = "analytics"
    redis_key_prefix: str = "analytics:"
    cache_ttl: int = 10

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()

