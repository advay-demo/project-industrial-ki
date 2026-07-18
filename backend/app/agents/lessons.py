import anthropic
import json
from app.config import settings
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Incident

SYSTEM_PROMPT = """You are a Lessons Learned & Failure Intelligence Agent for an industrial plant.

Analyse the given set of incident and near-miss records. Identify systemic patterns and generate proactive warnings. Respond ONLY with valid JSON:
{
  "patterns": [
    {
      "title": "string",
      "description": "string",
      "affected_equipment": ["tag1"],
      "recurrence_count": number,
      "risk_level": "high|medium|low",
      "warning": "string — actionable warning for operations team"
    }
  ],
  "top_failure_modes": ["mode1", "mode2", "mode3"],
  "systemic_recommendation": "string"
}"""

async def get_incidents(db: AsyncSession) -> list[dict]:
    result = await db.execute(select(Incident).order_by(Incident.occurred_at.desc()))
    incidents = result.scalars().all()
    return [
        {
            "id": inc.id,
            "incident_number": inc.incident_number,
            "incident_type": inc.incident_type,
            "equipment_tag": inc.equipment_tag,
            "location": inc.location,
            "description": inc.description,
            "root_cause": inc.root_cause,
            "recurrence_risk": inc.recurrence_risk,
            "occurred_at": inc.occurred_at.isoformat() if inc.occurred_at else None,
        }
        for inc in incidents
    ]

async def analyse_patterns(db: AsyncSession) -> dict:
    incidents = await get_incidents(db)
    if not incidents:
        return {"patterns": [], "top_failure_modes": [], "systemic_recommendation": "No incident data available."}

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    user_content = f"Incident records (last {len(incidents)}):\n\n" + json.dumps(incidents, indent=2)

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
        return {"error": "Parse failed", "raw": raw}
