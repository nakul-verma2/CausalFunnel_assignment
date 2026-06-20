from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class SessionSummary(BaseModel):
    session_id: str
    first_seen: datetime
    last_seen: datetime
    event_count: int
    page_views: int
    clicks: int
    unique_pages: int


class SessionsResponse(BaseModel):
    sessions: List[SessionSummary]
    total: int
    page: int
    limit: int


class Coordinates(BaseModel):
    x: int
    y: int
    viewport_width: int
    viewport_height: int
    x_pct: float
    y_pct: float


class EventRecord(BaseModel):
    session_id: str
    event_type: str
    page_url: str
    timestamp: datetime
    coordinates: Optional[Coordinates] = None
    user_agent: str
    referrer: str


class ClickPoint(BaseModel):
    x: int
    y: int
    x_pct: float
    y_pct: float


class HeatmapResponse(BaseModel):
    page_url: str
    total_clicks: int
    points: List[ClickPoint]
