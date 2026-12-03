# COALGUARD AI
## AI-Powered Smart Governance & Compliance Intelligence Platform for Coal Mines

> **SIH 2026 · Problem Statement 26024**  
> *AI-Based Smart Governance and Compliance Monitoring System for Coal Mines*

---

## 🎯 Project Overview

CoalGuard AI transforms fragmented mine governance data into **proactive, explainable, and actionable intelligence**. It is a centralized AI-enabled governance and compliance platform specifically designed for Indian coal mining operations — going far beyond a traditional CRUD dashboard.

**Core Principle:** `DETECT → PREDICT → EXPLAIN → RECOMMEND → ACT → VERIFY`

---

## 🏭 Problem Statement

Coal mines in India face complex governance challenges:
- Fragmented compliance tracking across multiple regulations
- Reactive rather than predictive safety management
- Manual inspection and audit workflows
- Poor visibility into contractor compliance
- Delayed detection of environmental anomalies
- No unified AI-driven risk intelligence

---

## 💡 Solution Architecture

CoalGuard AI implements a **"Predict → Explain → Recommend → Act → Verify"** governance cycle:

```
Operational Data + Compliance Data + Inspection Data + Safety Data + Environmental Data
                                    ↓
                            AI Monitoring Layer
                                    ↓
                         Anomaly Detection Engine
                                    ↓
                        Multi-Agent Risk Engine
                                    ↓
                    AI Reasoning (IBM Granite)
                                    ↓
                     AI Recommendation + Explanation
                                    ↓
                       Human Approval Workflow
                                    ↓
                        Corrective Action Creation
                                    ↓
                          Verification & Closure
                                    ↓
                      Governance Intelligence Update
```

---

## ⚡ Key Features

| Feature | Description |
|---------|-------------|
| 🔢 AI Governance Risk Score | Weighted 0-100 risk score calculated from real data |
| 🔮 Predictive Compliance Radar | Forecast which compliance areas will escalate |
| 🗺️ Mine Risk Intelligence | Per-mine AI command center with full explainability |
| 🧠 AI Root-Cause Explanation | WHY is the score high? WHAT are the top factors? |
| ✅ Corrective Action Copilot | AI-recommended action → Assign → Track → Verify |
| 📚 Regulatory Knowledge Assistant | RAG-based Q&A grounded in mine data |
| 🏗️ Contractor Risk Intelligence | Per-contractor risk scoring and violation tracking |
| 🌿 Environmental Anomaly Detection | Real-time threshold monitoring with AI alerts |
| 📊 AI Executive Report Generator | Generate & download governance reports |
| 🤖 Multi-Agent Architecture | 8 specialized AI governance agents |

---

## 🤖 AI Architecture

### Multi-Agent System
```
1. Governance Monitoring Agent   → Continuous operations oversight
2. Compliance Analysis Agent     → Regulatory compliance tracking
3. Safety Intelligence Agent     → Incident & hazard analysis
4. Environmental Intelligence    → Sensor anomaly detection
5. Contractor Risk Agent         → Contractor compliance scoring
6. Predictive Risk Agent         → Escalation probability forecasting
7. Recommendation Agent          → Action generation & prioritization
8. Reporting Agent               → Report compilation & delivery
```

### IBM Integration (watsonx / Granite)
```
Knowledge Question
        ↓
Mine Data Context (from DB)
        ↓
IBM Granite Prompt (RAG)
        ↓
Grounded Response with Sources
        ↓
Confidence Score + Citations
```

The platform uses IBM Granite for:
- Natural language reasoning
- Compliance summarization
- AI explanations
- Recommendation generation
- Knowledge assistant responses

Set `IBM_CLOUD_API_KEY` and `IBM_PROJECT_ID` to enable live IBM responses. Without credentials, the platform uses a rule-based fallback that queries the database directly.

---

## 🏗️ RAG Pipeline

```
Document Upload (PDF/TXT/DOCX)
        ↓
Text Extraction
        ↓
Chunking (configurable size)
        ↓
Embeddings Generation
        ↓
Vector Database Storage
        ↓
Query → Semantic Retrieval
        ↓
Context + Question → IBM Granite
        ↓
Grounded Response (never fabricates regulations)
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** + Vite 8
- **Tailwind CSS v4** (dark enterprise theme)
- **React Router v6** (full routing)
- **Recharts** (area, bar, pie, radar, line charts)
- **Lucide React** (icons)
- **Axios** (API client)

### Backend
- **FastAPI** (Python 3.11+)
- **SQLAlchemy 2.0** (ORM)
- **PostgreSQL** (primary database)
- **Pydantic v2** (validation)
- **JWT** (python-jose)
- **bcrypt** (password hashing)

### AI / IBM Ecosystem
- **IBM watsonx** (AI model serving)
- **IBM Granite** (ibm/granite-13b-instruct-v2)
- **RAG Pipeline** (structured retrieval)
- **Multi-Agent Architecture** (IBM-compatible orchestration)

---

## 🗄️ Database Schema

```
users               → JWT auth, RBAC roles
mines               → Indian coal mine data (Gevra, Kusmunda, etc.)
compliance_records  → Regulatory compliance items with AI priority scores
inspections         → Scheduled/completed mine inspections
inspection_findings → Individual findings with severity
safety_observations → Near misses, incidents, PPE violations
environmental_readings → Sensor readings (AQI, Dust, Noise, etc.)
contractors         → Contractor workforce & risk data
workers             → Worker training, certification, attendance
production_records  → Daily production vs target with anomaly flags
grievances          → Worker grievances with AI classification
corrective_actions  → AI-recommended action workflow
alerts              → Real-time governance alerts
ai_insights         → AI-generated risk analyses
audit_logs          → Full action audit trail
documents           → RAG knowledge base documents
```

---

## 📡 API Documentation

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/login` | JWT login |
| `GET /api/dashboard/stats` | Executive dashboard KPIs |
| `GET /api/mines/` | All mines (AI ranked by risk) |
| `GET /api/mines/{id}/risk-score` | AI risk score with explainability |
| `GET /api/mines/{id}/compliance-forecast` | Predictive compliance risk |
| `GET /api/compliance/` | Compliance records (filtered) |
| `GET /api/inspections/` | Inspections & findings |
| `GET /api/safety/hotspots` | AI-detected safety hotspots |
| `GET /api/environment/summary` | Env. readings with AI alerts |
| `GET /api/contractors/` | Contractor risk data |
| `GET /api/corrective-actions/` | Action workflow |
| `GET /api/alerts/` | Governance alerts |
| `POST /api/ai/knowledge-query` | RAG knowledge assistant |
| `GET /api/ai/org-risk` | Organization AI risk score |
| `GET /api/ai/agents/status` | Multi-agent status |
| `GET /api/ai/reports/generate` | AI report generation |

Full interactive docs: `http://localhost:8000/api/docs`

---

## 🚀 Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 14+

### 1. Clone Repository
```bash
git clone <repo-url>
cd coalguard-ai
```

### 2. Database Setup (PostgreSQL)
```bash
# Create database
psql -U postgres -c "CREATE DATABASE coalguard;"

# Or with custom user
psql -U postgres -c "CREATE USER coalguard_user WITH PASSWORD 'yourpassword';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE coalguard TO coalguard_user;"
```

### 3. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp ../.env.example .env
# Edit .env with your DATABASE_URL and credentials

# Run backend (auto-seeds demo data on first start)
uvicorn main:app --reload --port 8000
```

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### 5. Environment Configuration
Copy `.env.example` to `backend/.env` and configure:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/coalguard
JWT_SECRET=your-secure-32-char-secret-key
IBM_CLOUD_API_KEY=your-ibm-api-key        # Optional: for live IBM Granite
IBM_PROJECT_ID=your-project-id            # Optional: for live IBM Granite
IBM_REGION=us-south
IBM_GRANITE_MODEL=ibm/granite-13b-instruct-v2
```

---

## 🔐 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Super Admin | `admin` | `admin123` |
| Manager | `manager` | `manager123` |
| Inspector | `inspector` | `inspector123` |
| Safety Officer | `safety` | `safety123` |
| Environment Officer | `enviro` | `enviro123` |
| Viewer | `viewer` | `viewer123` |

---

## 📊 Demo Data

The platform auto-seeds realistic demo data on first startup:
- **6 Indian coal mines**: Gevra, Kusmunda, Dipka, Singrauli, Talcher, Manuguru
- **~90 compliance records** with AI priority scores
- **~48 inspections** with findings
- **~100 safety observations** with AI hotspot detection
- **~1,260 environmental readings** over 30 days per mine
- **~48 contractors** with risk scores
- **~300 workers** with training/certification status
- **~360 production records** (60 days each mine)
- **~36 grievances** with AI classification
- **~48 corrective actions** (including overdue)
- **~24 AI insights** with explainability

All data is clearly labelled **"DEMO / SIMULATED DATA"**.

---

## 🔮 Future Scope

1. **Live Sensor Integration** — SCADA/IoT connection for real-time mine data
2. **Mobile App** — Field inspector mobile application
3. **Digital Twin** — Full 3D mine governance visualization
4. **Federated Learning** — Privacy-preserving cross-mine AI models
5. **Regulatory API** — Direct DGMS regulatory database integration
6. **Blockchain Audit Trail** — Immutable compliance evidence chain
7. **Computer Vision** — PPE compliance detection via CCTV
8. **NLP Document Parsing** — Automatic regulation extraction
9. **Predictive Maintenance** — Equipment failure prediction
10. **Multi-language Support** — Hindi, regional language interfaces

---

## ⚠️ Important Disclaimers

- All AI risk scores are **estimates** computed from simulated operational data
- Scores are clearly labelled "AI Risk Estimate — Simulated Data"
- The platform does **not** make certified regulatory conclusions
- IBM Granite integration requires valid IBM Cloud credentials
- Demo mode uses rule-based knowledge assistant without IBM API

---

*CoalGuard AI — Transforming fragmented mine governance data into proactive, explainable and actionable intelligence.*  
*SIH 2026 · Problem Statement 26024*
