from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.embeddings import embed_text
from app.models import Document
import json

async def retrieve_chunks(query: str, db: AsyncSession, k: int = 6) -> list[dict]:
    """Return top-k chunks closest to query embedding, with source document info."""
    query_vec = embed_text(query)
    vec_str = "[" + ",".join(str(x) for x in query_vec) + "]"

    sql = text("""
        SELECT
            c.id,
            c.content,
            c.chunk_index,
            d.filename,
            d.doc_type,
            d.equipment_tag,
            1 - (c.embedding <=> CAST(:vec AS vector)) AS similarity
        FROM chunks c
        JOIN documents d ON d.id = c.document_id
        ORDER BY c.embedding <=> CAST(:vec AS vector)
        LIMIT :k
    """)

    result = await db.execute(sql, {"vec": vec_str, "k": k})
    rows = result.fetchall()

    return [
        {
            "chunk_id": row.id,
            "content": row.content,
            "chunk_index": row.chunk_index,
            "filename": row.filename,
            "doc_type": row.doc_type,
            "equipment_tag": row.equipment_tag,
            "similarity": round(float(row.similarity), 3),
        }
        for row in rows
    ]

def build_context(chunks: list[dict]) -> str:
    parts = []
    for i, chunk in enumerate(chunks, 1):
        parts.append(
            f"[Source {i}: {chunk['filename']} | {chunk['doc_type']} | similarity: {chunk['similarity']}]\n{chunk['content']}"
        )
    return "\n\n---\n\n".join(parts)
