from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import ingest, copilot, maintenance, compliance, lessons
from app.database import engine
from app.models import Base
import asyncio
import subprocess
import os

app = FastAPI(title="Industrial Knowledge Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router)
app.include_router(copilot.router)
app.include_router(maintenance.router)
app.include_router(compliance.router)
app.include_router(lessons.router)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    # Seed mock data if DB is empty
    from app.database import AsyncSessionLocal
    from sqlalchemy import text
    async with AsyncSessionLocal() as db:
        result = await db.execute(text("SELECT COUNT(*) FROM work_orders"))
        count = result.scalar()
        if count == 0:
            import sys
            sys.path.insert(0, "/app")
            exec(open("/app/seed.py").read())

@app.get("/api/health")
async def health():
    return {"status": "ok"}
