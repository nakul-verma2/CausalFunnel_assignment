from fastapi import APIRouter, Query
from typing import Optional
from datetime import datetime
from ..services.heatmap_service import get_heatmap
from ..models.schemas import HeatmapResponse

router = APIRouter()


@router.get("", response_model=HeatmapResponse)
async def heatmap(
    page_url: str = Query(..., description="Full URL to get heatmap for"),
    from_dt: Optional[datetime] = Query(None, alias="from"),
    to_dt: Optional[datetime] = Query(None, alias="to"),
):
    return await get_heatmap(page_url, from_dt, to_dt)
