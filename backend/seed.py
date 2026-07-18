"""
Seed script — inserts mock industrial documents, work orders, compliance items, and incidents.
Run automatically on first startup via main.py.
"""

import asyncio
from app.database import AsyncSessionLocal
from app.models import Document, Chunk, WorkOrder, ComplianceItem, Incident
from app.embeddings import embed_texts
from datetime import datetime, timedelta
import random

MOCK_DOCUMENTS = [
    {
        "filename": "SOP-PUMP-001-Centrifugal-Pump-Operation.txt",
        "doc_type": "sop",
        "equipment_tag": "P-101",
        "content": """STANDARD OPERATING PROCEDURE
Equipment: Centrifugal Pump P-101 (Cooling Water Circuit)
Revision: 4 | Date: 2024-01-15 | Author: Engineering Dept

1. PRE-START CHECKS
1.1 Verify suction valve (V-101A) is fully open. Partially open suction valves cause cavitation.
1.2 Check gland packing or mechanical seal for leaks. Replace if drip rate exceeds 1 drop/min.
1.3 Confirm bearing housing oil level is between MIN and MAX marks on sight glass.
1.4 Ensure coupling guard is in place and secured. Do NOT start pump without guard.
1.5 Check pump casing is fully primed — vent valve on discharge elbow must release water, not air.

2. STARTUP SEQUENCE
2.1 Start motor at no-load (discharge valve V-101B closed).
2.2 Slowly open discharge valve over 30 seconds. Never open suddenly — risk of water hammer.
2.3 Verify discharge pressure reaches 3.5–4.2 bar within 60 seconds of full valve opening.
2.4 Check bearing temperature does not exceed 70°C within first 15 minutes.
2.5 Confirm flow rate on FI-101 is 120–150 m³/hr.

3. NORMAL OPERATION PARAMETERS
- Flow: 120–150 m³/hr
- Discharge pressure: 3.5–4.2 bar
- Suction pressure: 0.8–1.2 bar
- Bearing temperature: < 70°C
- Vibration: < 4.5 mm/s RMS
- Motor current: 42–48 A

4. SHUTDOWN
4.1 Close discharge valve V-101B slowly before stopping motor.
4.2 Do not leave pump idle with suction valve closed — risk of vapour lock on restart.
4.3 Log shutdown time and reason in DCS.

5. COMMON FAULTS
- High vibration (>4.5 mm/s): Check for cavitation, impeller wear, or misalignment.
- High bearing temperature: Verify lubrication level and cooling water to bearing cooler.
- Low flow: Check for suction strainer blockage or impeller erosion.
- Seal leakage: Inspect mechanical seal faces for scoring; replace seal cartridge if required.

SAFETY: Lock-out/Tag-out (LOTO) before any maintenance. Hot work permit required within 5m of pump during operation."""
    },
    {
        "filename": "SOP-BOILER-001-HRB-Startup-Shutdown.txt",
        "doc_type": "sop",
        "equipment_tag": "B-201",
        "content": """STANDARD OPERATING PROCEDURE
Equipment: Heat Recovery Boiler B-201 (Steam Generation, 15 Bar)
Revision: 7 | Date: 2024-03-10

1. PRE-STARTUP CHECKLIST
1.1 Confirm drum water level is at normal operating level (NWL) — between -25mm and +25mm of centre line.
1.2 All safety valves must be tested within the past 30 days — check logbook.
1.3 Verify steam drum pressure gauge is reading zero before light-off.
1.4 Open all drains on steam header to atmosphere to prevent water carry-over.
1.5 Confirm feedwater pump FWP-201 is on standby with auto-start enabled.

2. LIGHT-OFF PROCEDURE
2.1 Perform 5-minute purge of furnace before ignition — open FD fan fully.
2.2 Light pilot burner first. Confirm pilot flame established on CCTV monitor within 10 seconds.
2.3 Slowly increase fuel gas to main burner — do not exceed 20% firing rate in first 30 minutes.
2.4 Raise steam pressure at max 1 bar/10 minutes to avoid thermal shock on drum welds.
2.5 Do not open steam supply valve to header until drum pressure reaches 12 bar minimum.

3. OPERATING PARAMETERS
- Drum pressure: 14.5–15.5 bar
- Drum level: ±25mm NWL
- Flue gas outlet temperature: 180–220°C
- Feedwater temperature: 80–95°C
- Steam output: 8–12 T/hr
- Blowdown: continuous 1.5%, intermittent every 4 hours

4. SAFETY INTERLOCKS (DO NOT BYPASS)
- Low-low drum level (< -100mm): Burner trip — automatic
- High drum pressure (> 16.5 bar): Safety valve lifts — automatic
- Flame failure: Fuel gas trip — automatic within 2 seconds
- High flue gas temperature (> 350°C): Alarm and investigate immediately

REGULATORY: PESO registration renewal due annually. Last inspection: 2024-02-01. Next due: 2025-02-01."""
    },
    {
        "filename": "Maintenance-History-P-101-2023-2024.txt",
        "doc_type": "maintenance",
        "equipment_tag": "P-101",
        "content": """EQUIPMENT MAINTENANCE HISTORY REPORT
Equipment: Centrifugal Pump P-101
Period: January 2023 – December 2024

WO-2023-0041 | Date: 2023-02-14 | Priority: High
Failure: High vibration alarm at 6.8 mm/s. Production impact: 4 hours downtime.
Finding: Impeller cavitation damage — 3 vanes eroded. Suction strainer 60% blocked.
Root Cause: Strainer cleaning interval too long (was 90 days, now changed to 30 days).
Action: Replaced impeller. Cleaned strainer. Updated PM schedule.
Labour: 8 hrs. Parts: Impeller ₹42,000.

WO-2023-0189 | Date: 2023-07-22 | Priority: Medium
Failure: Mechanical seal leaking at ~15 drops/min.
Root Cause: Seal face scoring due to particulate in cooling water.
Action: Replaced mechanical seal cartridge. Added 50-micron filter on seal flush line.
Labour: 4 hrs. Parts: Seal kit ₹28,000.

WO-2023-0341 | Date: 2023-11-08 | Priority: Critical
Failure: Bearing failure — high temperature 94°C, seized during operation.
Root Cause: Grease nipple blocked — bearing starved of lubrication for unknown duration.
Action: Replaced both bearings DE and NDE. Replaced coupling insert (damaged by vibration).
Note: Grease lubrication interval now weekly. Consider converting to oil bath lubrication.
Labour: 12 hrs. Parts: Bearings + coupling ₹67,000. Downtime: 18 hours.

WO-2024-0055 | Date: 2024-02-19 | Priority: Medium
Failure: Low flow alarm — FI-101 reading 98 m³/hr vs normal 135 m³/hr.
Root Cause: Impeller wear — clearance increased beyond tolerance (measured 1.8mm, limit 0.5mm).
Action: Replaced impeller. Adjusted wear ring clearance.
Labour: 6 hrs. Parts: Impeller ₹44,000.

WO-2024-0228 | Date: 2024-08-30 | Priority: High
Failure: Vibration 5.9 mm/s. Motor running hot (72°C frame temperature).
Root Cause: Coupling misalignment after concrete plinth repair work in July.
Action: Laser alignment. Vibration reduced to 2.1 mm/s.
Labour: 3 hrs. No parts. Downtime: 6 hours.

RELIABILITY SUMMARY (2023-2024):
- Total work orders: 5
- Total downtime: 46 hours
- Total maintenance cost: ₹2,81,000
- MTBF: 4.8 months
- Most frequent failure mode: Impeller wear / cavitation (2 of 5 events)"""
    },
    {
        "filename": "Incident-Report-NM-2024-018-Gas-Leak.txt",
        "doc_type": "incident",
        "equipment_tag": "V-301",
        "content": """NEAR-MISS INCIDENT REPORT
Incident No: NM-2024-018
Type: Near-Miss — Hazardous Gas Release
Date: 2024-05-14 | Time: 14:32 | Location: Unit 3 — Gas Compression Bay
Reported By: Shift Supervisor Ramesh Kumar
Severity: High (potential for serious injury)

DESCRIPTION:
During routine patrol, field technician noticed strong H2S smell near gas-liquid separator V-301. 
Portable H2S detector alarmed at 8 ppm (TLV-TWA = 1 ppm, IDLH = 50 ppm). Area evacuated.
On investigation, found that drain valve DV-301C had partially opened — threaded stem corrosion 
had weakened the packing, allowing valve to back-seat to partial open under process pressure.

ROOT CAUSE:
Corrosion under insulation (CUI) on drain valve stem — insulation was damaged and retaining 
moisture. Valve was not on the monthly valve check list. Last inspection of this valve: >18 months.

CONTRIBUTING FACTORS:
1. Drain valve not included in valve inspection schedule (administrative gap)
2. Insulation damage on V-301 drain nozzle not captured in last turnaround inspection (2023-01)
3. H2S monitor in bay was offline for calibration on the day (area monitor would have alarmed earlier)

IMMEDIATE ACTIONS TAKEN:
1. Area evacuated — no injuries
2. Valve stem replaced and packing renewed
3. H2S portable monitors issued to all field technicians in Unit 3 until area monitor restored
4. Insulation renewed on V-301 drain nozzle

CORRECTIVE ACTIONS (OPEN):
CA-1: Add all drain and vent valves on Unit 3 to monthly valve inspection checklist — Due: 2024-06-01 — Owner: Maintenance Planner
CA-2: Conduct CUI survey on all insulated piping in Units 2 and 3 — Due: 2024-09-01 — Owner: Inspection Dept
CA-3: Review area gas detector coverage and ensure no single point of failure — Due: 2024-07-01 — Owner: Safety Dept

LESSONS FOR DISSEMINATION: 
All maintenance and operations teams should be briefed on CUI risk on small-bore drain valves. 
Similar configuration exists at V-201, V-205, and V-402."""
    },
    {
        "filename": "OISD-STD-118-Compliance-Checklist-2024.txt",
        "doc_type": "regulatory",
        "equipment_tag": None,
        "content": """OISD STANDARD 118 — LAYOUT FOR OIL AND GAS INSTALLATIONS
INTERNAL COMPLIANCE CHECKLIST — Audit Period: Q4 2024

Section 4 — EQUIPMENT SPACING REQUIREMENTS
4.1 Separation distance between fired heater and process vessels: Required 15m | Actual 18m ✓ COMPLIANT
4.2 Flammable liquid storage minimum distance from property boundary: Required 30m | Actual 35m ✓ COMPLIANT
4.3 Transformer located in hazardous area classification: ISSUE — one transformer (TR-01) is within Zone 1 boundary. 
    Action required: Relocate or reclassify. STATUS: GAP — raised with engineering for area re-study.

Section 6 — FIRE PROTECTION
6.1 Fire water ring main pressure test (annually): Last test: 2024-03-15 ✓ COMPLIANT
6.2 Foam system hydrostatic test: OVERDUE — last test 2022-11-01, more than 24 months ago. STATUS: GAP
6.3 Fixed gas detection system functional test (quarterly): Last Q3 2024 test complete ✓ COMPLIANT
6.4 Emergency shutdown valve (ESDV) full-stroke test (annually): ESDVs 3, 7, 12 overdue ✓ 3 of 15 GAP

Section 8 — CONTROL ROOM
8.1 Control room blast resistance certification: Valid until 2026-04-01 ✓ COMPLIANT
8.2 Emergency communication (PA system) test: Test conducted 2024-10-01 ✓ COMPLIANT

Section 10 — PERMIT TO WORK SYSTEM
10.1 PTW system audit by safety officer (monthly): October and November 2024 audits complete ✓ COMPLIANT
10.2 Hot work permit records retention (3 years minimum): 2021 records missing from archive. STATUS: GAP

FACTORY ACT COMPLIANCE
Schedule 2 — Pressure Vessel Registration:
- Boiler B-201: PESO registered, valid 2025-02-01 ✓
- Vessel V-301: IBR certificate expired 2024-06-01. RENEWAL OVERDUE. STATUS: CRITICAL GAP

SUMMARY:
Total requirements checked: 34
Compliant: 28
Gaps identified: 6 (1 critical, 3 high, 2 medium)
Next scheduled audit: Q1 2025"""
    },
]

MOCK_WORK_ORDERS = [
    {
        "wo_number": "WO-2025-0012",
        "equipment_tag": "P-101",
        "equipment_name": "Centrifugal Pump P-101",
        "description": "High vibration alarm triggered at 6.2 mm/s. Operator reported unusual noise from bearing housing.",
        "failure_mode": "High vibration",
        "priority": "critical",
        "status": "open",
        "assigned_to": "Mechanical Team A",
        "opened_at": datetime.utcnow() - timedelta(hours=3),
    },
    {
        "wo_number": "WO-2025-0009",
        "equipment_tag": "B-201",
        "equipment_name": "Heat Recovery Boiler B-201",
        "description": "Steam drum level oscillating ±80mm — exceeding normal ±25mm band. Feedwater control valve FCV-201 hunting.",
        "failure_mode": "Level control instability",
        "priority": "high",
        "status": "in_progress",
        "assigned_to": "Instrumentation Team",
        "opened_at": datetime.utcnow() - timedelta(days=1),
    },
    {
        "wo_number": "WO-2025-0007",
        "equipment_tag": "V-301",
        "equipment_name": "Gas-Liquid Separator V-301",
        "description": "Corrosion identified on drain nozzle external surface during CUI survey. Wall thickness below minimum per ASME B31.3.",
        "failure_mode": "Corrosion under insulation",
        "priority": "high",
        "status": "open",
        "assigned_to": "Inspection Dept",
        "opened_at": datetime.utcnow() - timedelta(days=3),
    },
    {
        "wo_number": "WO-2025-0003",
        "equipment_tag": "C-101",
        "equipment_name": "Air Compressor C-101",
        "description": "Inter-stage relief valve PRV-101B lifting intermittently at normal operating pressure.",
        "failure_mode": "PRV malfunction",
        "priority": "medium",
        "status": "open",
        "assigned_to": "Mechanical Team B",
        "opened_at": datetime.utcnow() - timedelta(days=5),
    },
    {
        "wo_number": "WO-2024-0312",
        "equipment_tag": "P-101",
        "equipment_name": "Centrifugal Pump P-101",
        "description": "Mechanical seal leaking at 20 drops/min during normal operation.",
        "failure_mode": "Seal failure",
        "priority": "medium",
        "status": "closed",
        "assigned_to": "Mechanical Team A",
        "opened_at": datetime.utcnow() - timedelta(days=45),
        "closed_at": datetime.utcnow() - timedelta(days=43),
        "root_cause": "Seal face contaminated by particulates. Flush filter element had not been replaced in 6 months.",
        "corrective_action": "Replaced seal cartridge. Replaced flush filter element. Added filter change to monthly PM checklist.",
    },
]

MOCK_COMPLIANCE = [
    {"regulation": "OISD-118", "clause": "6.2", "requirement": "Foam system hydrostatic test every 24 months", "status": "gap", "last_audited": datetime(2024, 10, 1), "gap_description": "Last test November 2022 — overdue by 11 months"},
    {"regulation": "OISD-118", "clause": "4.3", "requirement": "Transformer location outside hazardous area Zone 1", "status": "gap", "last_audited": datetime(2024, 10, 1), "gap_description": "TR-01 currently within Zone 1 boundary — area re-study in progress"},
    {"regulation": "OISD-118", "clause": "6.4", "requirement": "ESDV full-stroke test annually", "status": "gap", "last_audited": datetime(2024, 10, 1), "gap_description": "ESDVs 3, 7, 12 overdue for annual test"},
    {"regulation": "Factory Act", "clause": "IBR Schedule", "requirement": "IBR certificate renewal for pressure vessels", "status": "gap", "last_audited": datetime(2024, 10, 1), "gap_description": "V-301 IBR certificate expired 2024-06-01 — CRITICAL"},
    {"regulation": "OISD-118", "clause": "10.2", "requirement": "Hot work permit records retention 3 years", "status": "gap", "last_audited": datetime(2024, 10, 1), "gap_description": "2021 hot work permit records missing from archive"},
    {"regulation": "OISD-118", "clause": "6.1", "requirement": "Fire water ring main annual pressure test", "status": "compliant", "last_audited": datetime(2024, 3, 15)},
    {"regulation": "OISD-118", "clause": "8.1", "requirement": "Control room blast resistance certification", "status": "compliant", "last_audited": datetime(2024, 4, 1)},
    {"regulation": "Factory Act", "clause": "PESO Sch-2", "requirement": "Boiler PESO registration", "status": "compliant", "last_audited": datetime(2024, 2, 1)},
    {"regulation": "OISD-118", "clause": "6.3", "requirement": "Fixed gas detection quarterly functional test", "status": "compliant", "last_audited": datetime(2024, 9, 15)},
    {"regulation": "Environmental", "clause": "CPCB Std-5", "requirement": "Stack emission monitoring quarterly", "status": "under_review", "last_audited": datetime(2024, 8, 1)},
]

MOCK_INCIDENTS = [
    {
        "incident_number": "NM-2024-018",
        "incident_type": "near_miss",
        "equipment_tag": "V-301",
        "location": "Unit 3",
        "description": "Corrosion under insulation on drain valve stem.",
        "root_cause": "Insulation damaged, CUI occurred.",
        "corrective_actions": "Replaced valve, renewed insulation, added to PM.",
        "recurrence_risk": "high",
        "occurred_at": datetime.utcnow() - timedelta(days=90),
        "reported_by": "Ramesh Kumar"
    },
    {
        "incident_number": "NM-2024-019",
        "incident_type": "minor",
        "equipment_tag": "P-101",
        "location": "Unit 2",
        "description": "Pump seal leak caused minor spill of cooling water.",
        "root_cause": "Particulates in water scored seal faces.",
        "corrective_actions": "Replaced seal, installed flush filter.",
        "recurrence_risk": "medium",
        "occurred_at": datetime.utcnow() - timedelta(days=60),
        "reported_by": "Sunil T"
    }
]

def chunk_text(text: str, chunk_size: int = 400, overlap: int = 80) -> list[str]:
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return [c for c in chunks if len(c.strip()) > 30]

async def seed_data():
    print("Starting database seed...")
    async with AsyncSessionLocal() as session:
        # Seed Documents & Chunks
        for doc_data in MOCK_DOCUMENTS:
            text = doc_data["content"]
            doc = Document(
                filename=doc_data["filename"],
                doc_type=doc_data["doc_type"],
                equipment_tag=doc_data["equipment_tag"],
                content=text,
                doc_metadata={"seeded": True}
            )
            session.add(doc)
            await session.flush()
            
            chunks_text = chunk_text(text)
            embeddings = embed_texts(chunks_text)
            
            for i, (chunk_content, emb) in enumerate(zip(chunks_text, embeddings)):
                chunk = Chunk(
                    document_id=doc.id,
                    chunk_index=i,
                    content=chunk_content,
                    embedding=emb
                )
                session.add(chunk)
        
        # Seed Work Orders
        for wo_data in MOCK_WORK_ORDERS:
            wo = WorkOrder(**wo_data)
            session.add(wo)
            
        # Seed Compliance Items
        for comp_data in MOCK_COMPLIANCE:
            comp = ComplianceItem(**comp_data)
            session.add(comp)
            
        # Seed Incidents
        for inc_data in MOCK_INCIDENTS:
            inc = Incident(**inc_data)
            session.add(inc)

        await session.commit()
        print("Database seeded successfully!")

if __name__ == "__main__":
    asyncio.run(seed_data())
