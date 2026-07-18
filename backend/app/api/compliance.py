from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.agents.compliance import get_compliance_overview, get_gaps, remediate_gap

router = APIRouter(prefix="/api/compliance", tags=["compliance"])

@router.get("/overview")
async def overview(db: AsyncSession = Depends(get_db)):
    return await get_compliance_overview(db)

@router.get("/gaps")
async def gaps(db: AsyncSession = Depends(get_db)):
    return await get_gaps(db)

@router.post("/remediate/{gap_id}")
async def remediate(gap_id: int, db: AsyncSession = Depends(get_db)):
    return await remediate_gap(gap_id, db)
