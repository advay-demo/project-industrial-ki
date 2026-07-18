from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import WorkOrder
from app.agents.maintenance import analyse_work_order, get_maintenance_summary

router = APIRouter(prefix="/api/maintenance", tags=["maintenance"])

@router.get("/summary")
async def summary(db: AsyncSession = Depends(get_db)):
    return await get_maintenance_summary(db)

@router.get("/work-orders")
async def list_work_orders(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(WorkOrder).order_by(WorkOrder.opened_at.desc()))
    wos = result.scalars().all()
    return [
        {
            "id": wo.id,
            "wo_number": wo.wo_number,
            "equipment_tag": wo.equipment_tag,
            "equipment_name": wo.equipment_name,
            "description": wo.description,
            "failure_mode": wo.failure_mode,
            "priority": wo.priority,
            "status": wo.status,
            "assigned_to": wo.assigned_to,
            "opened_at": wo.opened_at.isoformat() if wo.opened_at else None,
        }
        for wo in wos
    ]

@router.post("/analyse/{wo_id}")
async def run_rca(wo_id: int, db: AsyncSession = Depends(get_db)):
    return await analyse_work_order(wo_id, db)
