import json
import redis.asyncio as aioredis
from .config import settings

_redis: aioredis.Redis = None


def get_redis() -> aioredis.Redis:
    global _redis
    if _redis is None:
        _redis = aioredis.from_url(settings.redis_url, decode_responses=True)
    return _redis


async def get_cached(key: str):
    r = get_redis()
    val = await r.get(key)
    if val:
        return json.loads(val)
    return None


async def set_cached(key: str, value, ttl: int = None):
    r = get_redis()
    ttl = ttl or settings.cache_ttl
    await r.setex(key, ttl, json.dumps(value))
