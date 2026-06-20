from ..database import get_db
from ..cache import get_cached, set_cached
from ..models.schemas import SessionSummary, SessionsResponse
import json


async def get_sessions(page: int, limit: int) -> SessionsResponse:
    cache_key = f"sessions:p{page}:l{limit}"
    cached = await get_cached(cache_key)
    if cached:
        return SessionsResponse(**cached)

    db = get_db()

    pipeline = [
        {"$sort": {"last_seen": -1}},
        {"$skip": (page - 1) * limit},
        {"$limit": limit},
        {
            "$project": {
                "_id": 0,
                "session_id": "$_id",
                "first_seen": 1,
                "last_seen": 1,
                "event_count": 1,
                "page_views": 1,
                "clicks": 1,
                "unique_pages": {"$size": "$pages_visited"},
            }
        },
    ]

    sessions_raw = await db.sessions.aggregate(pipeline).to_list(None)
    total = await db.sessions.count_documents({})

    sessions = []
    for s in sessions_raw:
        sessions.append(
            SessionSummary(
                session_id=s["session_id"],
                first_seen=s["first_seen"],
                last_seen=s["last_seen"],
                event_count=s.get("event_count", 0),
                page_views=s.get("page_views", 0),
                clicks=s.get("clicks", 0),
                unique_pages=s.get("unique_pages", 0),
            )
        )

    result = SessionsResponse(sessions=sessions, total=total, page=page, limit=limit)
    await set_cached(cache_key, result.model_dump(mode="json"))
    return result


async def get_session_events(session_id: str) -> list:
    db = get_db()
    events = (
        await db.events.find(
            {"session_id": session_id},
            {"_id": 0},
            sort=[("timestamp", 1)],
        ).to_list(None)
    )
    for e in events:
        if "timestamp" in e and hasattr(e["timestamp"], "isoformat"):
            e["timestamp"] = e["timestamp"].isoformat()
        if "created_at" in e and hasattr(e["created_at"], "isoformat"):
            e["created_at"] = e["created_at"].isoformat()
    return events
