from datetime import datetime
from typing import Optional
from ..database import get_db
from ..cache import get_cached, set_cached
from ..models.schemas import HeatmapResponse, ClickPoint


async def get_heatmap(page_url: str, from_dt: Optional[datetime], to_dt: Optional[datetime]) -> HeatmapResponse:
    cache_key = f"heatmap:{page_url}:{from_dt}:{to_dt}"
    cached = await get_cached(cache_key)
    if cached:
        return HeatmapResponse(**cached)

    db = get_db()

    match_filter = {
        "event_type": "click",
        "page_url": page_url,
    }
    if from_dt or to_dt:
        match_filter["timestamp"] = {}
        if from_dt:
            match_filter["timestamp"]["$gte"] = from_dt
        if to_dt:
            match_filter["timestamp"]["$lte"] = to_dt

    pipeline = [
        {"$match": match_filter},
        {
            "$project": {
                "_id": 0,
                "x": "$coordinates.x",
                "y": "$coordinates.y",
                "x_pct": {
                    "$divide": ["$coordinates.x", "$coordinates.viewport_width"]
                },
                "y_pct": {
                    "$divide": ["$coordinates.y", "$coordinates.viewport_height"]
                },
            }
        },
    ]

    points_raw = await db.events.aggregate(pipeline).to_list(None)
    points = [
        ClickPoint(
            x=p["x"],
            y=p["y"],
            x_pct=round(p["x_pct"], 4),
            y_pct=round(p["y_pct"], 4),
        )
        for p in points_raw
        if p.get("x") is not None and p.get("y") is not None
    ]

    result = HeatmapResponse(page_url=page_url, total_clicks=len(points), points=points)
    await set_cached(cache_key, result.model_dump(mode="json"), ttl=30)
    return result
