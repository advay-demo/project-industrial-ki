import anthropic
import json
from app.config import settings
from app.agents.rag import retrieve_chunks, build_context
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from app.models import WorkOrder

SYSTEM_PROMPT = """You are a Maintenance Intelligence & Root Cause Analysis (RCA) Agent for an industrial plant.

Given equipment failure data, work order history, and relevant documentation from the knowledge base, you:
1. Identify the most likely root cause using the 5-Why methodology
2. Recommend corrective actions with priority
3. Predict if similar failures are likely to recur and on which equipment
4. Suggest preventive maintenance schedule changes

Respond ONLY with valid JSON in this exact schema:
{
  "root_cause": "string — primary identified cause",
  "why_chain": ["why 1", "why 2", "why 3", "why 4", "why 5"],
  "contributing_factors": ["factor 1", "factor 2"],
  "corrective_actions": [
    {"action": "string", "priority": "immediate|short_term|long_term", "owner": "string"}
  ],
  "recurrence_risk": "high|medium|low",
  "recurrence_rationale": "string",
  "similar_equipment_at_risk": ["tag1", "tag2"],
  "pm_recommendation": "string"
}"""

async def analyse_work_order(wo_id: int, db: AsyncSession) -> dict:
    result = await db.execute(select(WorkOrder).where(WorkOrder.id == wo_id))
    wo = result.scalar_one_or_none()
    if not wo:
        return {"error": "Work order not found"}

    query = f"{wo.equipment_name} {wo.failure_mode or ''} {wo.description}"
    chunks = await retrieve_chunks(query, db, k=5)
    context = build_context(chunks)

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    user_content = f"""Work Order: {wo.wo_number}
Equipment: {wo.equipment_name} ({wo.equipment_tag})
Description: {wo.description}
Failure Mode: {wo.failure_mode or 'Unknown'}
Priority: {wo.priority}
Root Cause (initial): {wo.root_cause or 'Not yet determined'}

Relevant documents from knowledge base:
{context}"""

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_content}],
    )

    raw = response.content[0].text.strip()
    try:
        return json.loads(raw)
    except Exception:
        return {"error": "Failed to parse RCA response", "raw": raw}


async def get_maintenance_summary(db: AsyncSession) -> dict:
    """Return aggregate stats for the maintenance dashboard."""
    result = await db.execute(text("""
        SELECT
            COUNT(*) FILTER (WHERE status = 'open') AS open_count,
            COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress_count,
            COUNT(*) FILTER (WHERE status = 'closed') AS closed_count,
            COUNT(*) FILTER (WHERE priority = 'critical' AND status != 'closed') AS critical_open,
            COUNT(*) FILTER (WHERE priority = 'high' AND status != 'closed') AS high_open
        FROM work_orders
    """))
    row = result.fetchone()
    return {
        "open": row.open_count,
        "in_progress": row.in_progress_count,
        "closed": row.closed_count,
        "critical_open": row.critical_open,
        "high_open": row.high_open,
    }
