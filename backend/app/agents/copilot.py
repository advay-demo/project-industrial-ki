import anthropic
from app.config import settings
from app.agents.rag import retrieve_chunks, build_context
from sqlalchemy.ext.asyncio import AsyncSession

SYSTEM_PROMPT = """You are the Expert Knowledge Copilot for an industrial plant's unified knowledge base. You assist maintenance engineers, safety officers, and field technicians.

Your knowledge base contains: Standard Operating Procedures (SOPs), maintenance work orders, equipment manuals, incident and near-miss reports, and regulatory compliance documents.

Rules:
- Answer only from the provided source context. Do not hallucinate facts.
- Always cite sources using [Source N] notation where N matches the source index provided.
- If the context is insufficient, say so clearly and suggest what document type might contain the answer.
- For safety-critical questions, always add a "⚠ Safety Note" if relevant.
- Give confidence: High / Medium / Low based on how directly the sources answer the question.
- Be concise but complete. Field technicians need fast, actionable answers.
- Format: plain text with minimal markdown. Use bullet points only for steps or lists."""

async def stream_copilot_response(query: str, history: list[dict], db: AsyncSession):
    """Stream SSE response tokens from the copilot agent."""
    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    chunks = await retrieve_chunks(query, db, k=6)
    context = build_context(chunks)

    sources_meta = [
        {"index": i + 1, "filename": c["filename"], "doc_type": c["doc_type"], "similarity": c["similarity"]}
        for i, c in enumerate(chunks)
    ]

    messages = []
    for msg in history[-6:]:  # keep last 3 turns
        messages.append({"role": msg["role"], "content": msg["content"]})

    user_message = f"""Context from knowledge base:

{context}

---

Question: {query}"""

    messages.append({"role": "user", "content": user_message})

    # Yield sources metadata first as a special SSE event
    import json
    yield f"data: {json.dumps({'type': 'sources', 'sources': sources_meta})}\n\n"

    async with client.messages.stream(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=messages,
    ) as stream:
        async for text in stream.text_stream:
            yield f"data: {json.dumps({'type': 'token', 'text': text})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
