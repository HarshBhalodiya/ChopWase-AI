from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db

router = APIRouter()


@router.get("/health")
async def health(db: AsyncSession = Depends(get_db)) -> dict:
    start = datetime.now(timezone.utc)
    await db.execute(text("SELECT 1"))
    latency_ms = (datetime.now(timezone.utc) - start).total_seconds() * 1000
    return {
        "status": "ok",
        "version": settings.API_VERSION,
        "database": "connected",
        "db_latency_ms": round(latency_ms, 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }