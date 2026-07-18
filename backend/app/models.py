from sqlalchemy import Column, Integer, Text, String, DateTime, JSON, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from pgvector.sqlalchemy import Vector
from datetime import datetime
from app.database import Base

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True)
    filename = Column(Text, nullable=False)
    doc_type = Column(Text, nullable=False)
    equipment_tag = Column(Text)
    content = Column(Text, nullable=False)
    doc_metadata = Column(JSONB, default={})
    created_at = Column(DateTime, default=datetime.utcnow)

class Chunk(Base):
    __tablename__ = "chunks"
    id = Column(Integer, primary_key=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"))
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    embedding = Column(Vector(384))
    created_at = Column(DateTime, default=datetime.utcnow)

class WorkOrder(Base):
    __tablename__ = "work_orders"
    id = Column(Integer, primary_key=True)
    wo_number = Column(Text, unique=True, nullable=False)
    equipment_tag = Column(Text, nullable=False)
    equipment_name = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    failure_mode = Column(Text)
    priority = Column(Text, nullable=False)
    status = Column(Text, nullable=False)
    assigned_to = Column(Text)
    opened_at = Column(DateTime, default=datetime.utcnow)
    closed_at = Column(DateTime)
    root_cause = Column(Text)
    corrective_action = Column(Text)

class ComplianceItem(Base):
    __tablename__ = "compliance_items"
    id = Column(Integer, primary_key=True)
    regulation = Column(Text, nullable=False)
    clause = Column(Text, nullable=False)
    requirement = Column(Text, nullable=False)
    status = Column(Text, nullable=False)
    last_audited = Column(DateTime)
    evidence_doc = Column(Text)
    gap_description = Column(Text)

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True)
    incident_number = Column(Text, unique=True, nullable=False)
    incident_type = Column(Text, nullable=False)
    equipment_tag = Column(Text)
    location = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    root_cause = Column(Text)
    corrective_actions = Column(Text)
    recurrence_risk = Column(Text)
    occurred_at = Column(DateTime)
    reported_by = Column(Text)
