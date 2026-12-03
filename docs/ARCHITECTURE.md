# COALGUARD AI — Architecture Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)               │
│  Landing → Login → Dashboard → 15+ Module Pages         │
│  Recharts · Lucide · Tailwind CSS v4 Dark Theme          │
└─────────────────────────┬───────────────────────────────┘
                          │ REST API (Axios proxy)
                          ↓
┌─────────────────────────────────────────────────────────┐
│                FastAPI Backend (Python)                  │
│  /api/auth  /api/mines  /api/compliance  /api/ai  ...   │
│  JWT Auth · RBAC · CORS · Pydantic Validation           │
└───────┬─────────────────────────────────────┬───────────┘
        │                                     │
        ↓                                     ↓
┌───────────────────────┐      ┌──────────────────────────┐
│  PostgreSQL Database  │      │    AI Agent Orchestrator  │
│  SQLAlchemy ORM       │      │  8 Specialized Agents    │
│  16 Core Tables       │      │  IBM-compatible design   │
│  Seeded Demo Data     │      └──────────┬───────────────┘
└───────────────────────┘                 │
                                          ↓
                          ┌───────────────────────────────┐
                          │       IBM Granite Model        │
                          │  ibm/granite-13b-instruct-v2  │
                          │  IBM watsonx API              │
                          └──────────┬────────────────────┘
                                     │
                                     ↓
                          ┌───────────────────────────────┐
                          │        RAG Pipeline            │
                          │  Document → Chunks → Embed    │
                          │  → Vector DB → Retrieval      │
                          │  → Grounded Response          │
                          └───────────────────────────────┘
```

## AI Risk Engine Data Flow

```
Mine Operational Data
        +
Compliance Records (overdue, critical, no-evidence)
        +
Safety Observations (unresolved, hotspots, incidents)
        +
Environmental Readings (anomalies, threshold breaches)
        +
Contractor Data (violations, low compliance)
        +
Corrective Actions (overdue, open count)
        +
Inspection Findings (critical, unresolved)
        ↓
   Weighted Risk Calculation
   (Compliance: 30%, Safety: 25%, Env: 20%, Contractor: 15%, Ops: 10%)
        ↓
   AI Governance Risk Score (0-100)
        ↓
   Risk Level: LOW / MEDIUM / HIGH / CRITICAL
        ↓
   Contributing Factors (ranked by impact)
        ↓
   Recommended Action (generated from factor pattern)
        ↓
   Confidence Score (based on data richness)
        ↓
   [Labelled: "AI Risk Estimate — Simulated Data"]
```

## Governance Workflow

```
Finding Detected (Inspection / Compliance / Safety / Environmental)
        ↓
AI Analysis (risk engine evaluates severity and impact)
        ↓
AI Recommended Action (generated from pattern matching + IBM Granite)
        ↓
Assign Responsible Person (with department and deadline)
        ↓
OPEN → IN_PROGRESS → PENDING_VERIFICATION
        ↓
Evidence Upload (proof of corrective action taken)
        ↓
Verification by Officer
        ↓
COMPLETED (with audit log entry)
        ↓
Governance Risk Score Updated
```

## Module Interaction Map

```
┌──────────────┐     ┌─────────────────┐     ┌──────────────────┐
│  Compliance  │────▶│  AI Risk Engine  │────▶│  Alert Center    │
└──────────────┘     │                 │     └──────────────────┘
┌──────────────┐     │  (weighted risk  │     ┌──────────────────┐
│  Inspections │────▶│   calculation)   │────▶│  Corrective      │
└──────────────┘     │                 │     │  Actions         │
┌──────────────┐     │  IBM Granite    │     └──────────────────┘
│  Safety      │────▶│  reasoning      │     ┌──────────────────┐
└──────────────┘     │                 │────▶│  AI Reports      │
┌──────────────┐     │  RAG Knowledge  │     └──────────────────┘
│  Environment │────▶│  Assistant      │     ┌──────────────────┐
└──────────────┘     └─────────────────┘────▶│  Dashboard KPIs  │
┌──────────────┐                             └──────────────────┘
│  Contractors │──────────────────────────────────────────────────▶
└──────────────┘
┌──────────────┐
│  Production  │──────────────────────────────────────────────────▶
└──────────────┘
```
