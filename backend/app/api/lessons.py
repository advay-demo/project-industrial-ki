from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.agents.lessons import get_incidents, analyse_patterns

router = APIRouter(prefix="/api/lessons", tags=["lessons"])

@router.get("/incidents")
async def incidents(db: AsyncSession = Depends(get_db)):
    return await get_incidents(db)

@router.post("/analyse")
async def analyse(db: AsyncSession = Depends(get_db)):
    return await analyse_patterns(db)
