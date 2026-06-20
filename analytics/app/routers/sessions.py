from fastapi import APIRouter, Query
from ..services.session_service import get_sessions, get_session_events
from ..models.schemas import SessionsResponse

router = APIRouter()


@router.get("", response_model=SessionsResponse)
async def list_sessions(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    return await get_sessions(page, limit)


@router.get("/{session_id}/events")
async def session_events(session_id: str):
    events = await get_session_events(session_id)
    return {"session_id": session_id, "events": events}
