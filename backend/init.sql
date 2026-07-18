CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  doc_type TEXT NOT NULL,  -- 'sop', 'maintenance', 'incident', 'regulatory', 'inspection'
  equipment_tag TEXT,
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chunks (
  id SERIAL PRIMARY KEY,
  document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding vector(384),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS chunks_embedding_idx ON chunks USING ivfflat (embedding vector_cosine_ops);

CREATE TABLE IF NOT EXISTS work_orders (
  id SERIAL PRIMARY KEY,
  wo_number TEXT UNIQUE NOT NULL,
  equipment_tag TEXT NOT NULL,
  equipment_name TEXT NOT NULL,
  description TEXT NOT NULL,
  failure_mode TEXT,
  priority TEXT NOT NULL,  -- 'critical', 'high', 'medium', 'low'
  status TEXT NOT NULL,    -- 'open', 'in_progress', 'closed'
  assigned_to TEXT,
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  root_cause TEXT,
  corrective_action TEXT
);

CREATE TABLE IF NOT EXISTS compliance_items (
  id SERIAL PRIMARY KEY,
  regulation TEXT NOT NULL,       -- 'Factory Act', 'OISD', 'PESO', 'Environmental'
  clause TEXT NOT NULL,
  requirement TEXT NOT NULL,
  status TEXT NOT NULL,           -- 'compliant', 'gap', 'under_review'
  last_audited TIMESTAMPTZ,
  evidence_doc TEXT,
  gap_description TEXT
);

CREATE TABLE IF NOT EXISTS incidents (
  id SERIAL PRIMARY KEY,
  incident_number TEXT UNIQUE NOT NULL,
  incident_type TEXT NOT NULL,    -- 'near_miss', 'minor', 'major', 'fatality'
  equipment_tag TEXT,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  root_cause TEXT,
  corrective_actions TEXT,
  recurrence_risk TEXT,           -- 'high', 'medium', 'low'
  occurred_at TIMESTAMPTZ,
  reported_by TEXT
);
