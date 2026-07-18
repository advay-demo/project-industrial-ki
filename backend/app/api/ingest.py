from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import Document, Chunk
from app.embeddings import embed_texts
import pdfplumber
import io

router = APIRouter(prefix="/api/ingest", tags=["ingest"])

def chunk_text(text: str, chunk_size: int = 400, overlap: int = 80) -> list[str]:
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return [c for c in chunks if len(c.strip()) > 30]

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = "sop",
    equipment_tag: str = None,
    db: AsyncSession = Depends(get_db),
):
    content_bytes = await file.read()

    if file.filename.endswith(".pdf"):
        with pdfplumber.open(io.BytesIO(content_bytes)) as pdf:
            text = "\n\n".join(page.extract_text() or "" for page in pdf.pages)
    else:
        text = content_bytes.decode("utf-8", errors="ignore")

    if not text.strip():
        raise HTTPException(400, "Could not extract text from document")

    doc = Document(
        filename=file.filename,
        doc_type=doc_type,
        equipment_tag=equipment_tag,
        content=text,
        doc_metadata={"original_size": len(content_bytes)},
    )
    db.add(doc)
    await db.flush()

    chunks_text = chunk_text(text)
    embeddings = embed_texts(chunks_text)

    for i, (chunk_content, emb) in enumerate(zip(chunks_text, embeddings)):
        chunk = Chunk(
            document_id=doc.id,
            chunk_index=i,
            content=chunk_content,
            embedding=emb,
        )
        db.add(chunk)

    await db.commit()
    return {
        "document_id": doc.id,
        "filename": file.filename,
        "chunks_created": len(chunks_text),
        "doc_type": doc_type,
    }

@router.get("/documents")
async def list_documents(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Document).order_by(Document.created_at.desc()))
    docs = result.scalars().all()
    return [
        {
            "id": d.id,
            "filename": d.filename,
            "doc_type": d.doc_type,
            "equipment_tag": d.equipment_tag,
            "created_at": d.created_at.isoformat(),
        }
        for d in docs
    ]
