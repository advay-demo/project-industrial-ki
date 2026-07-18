import anthropic
import json
from app.config import settings
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from app.models import ComplianceItem

SYSTEM_PROMPT = """You are a Regulatory Compliance Intelligence Agent for an Indian industrial plant.

Given a compliance gap, generate a remediation plan. Respond ONLY with valid JSON:
{
  "severity": "critical|high|medium|low",
  "remediation_steps": ["step 1", "step 2", "step 3"],
  "estimated_days": number,
  "evidence_required": ["doc 1", "doc 2"],
  "regulatory_reference": "string — exact clause or section"
}"""

async def get_compliance_overview(db: AsyncSession) -> dict:
    result = await db.execute(text("""
        SELECT
            regulation,
            COUNT(*) FILTER (WHERE status = 'compliant') AS compliant,
            COUNT(*) FILTER (WHERE status = 'gap') AS gaps,
            COUNT(*) FILTER (WHERE status = 'under_review') AS under_review,
            COUNT(*) AS total
        FROM compliance_items
        GROUP BY regulation
        ORDER BY regulation
    """))
    rows = result.fetchall()
    return {
        "by_regulation": [
            {
                "regulation": r.regulation,
                "compliant": r.compliant,
                "gaps": r.gaps,
                "under_review": r.under_review,
                "total": r.total,
                "score": round((r.compliant / r.total) * 100) if r.total else 0,
            }
            for r in rows
        ]
    }

async def get_gaps(db: AsyncSession) -> list[dict]:
    result = await db.execute(
        select(ComplianceItem).where(ComplianceItem.status == "gap")
    )
    items = result.scalars().all()
    return [
        {
            "id": item.id,
            "regulation": item.regulation,
            "clause": item.clause,
            "requirement": item.requirement,
            "gap_description": item.gap_description,
            "last_audited": item.last_audited.isoformat() if item.last_audited else None,
        }
        for item in items
    ]

async def remediate_gap(gap_id: int, db: AsyncSession) -> dict:
    result = await db.execute(select(ComplianceItem).where(ComplianceItem.id == gap_id))
    item = result.scalar_one_or_none()
    if not item:
        return {"error": "Gap not found"}

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    user_content = f"""Regulation: {item.regulation}
Clause: {item.clause}
Requirement: {item.requirement}
Gap Description: {item.gap_description}"""

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=512,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_content}],
    )
    raw = response.content[0].text.strip()
    try:
        return json.loads(raw)
    except Exception:
        return {"error": "Parse failed", "raw": raw}
