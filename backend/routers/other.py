from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import Contractor, Worker, ProductionRecord, Grievance, CorrectiveAction, Alert, AIInsight
from schemas import ContractorOut, WorkerOut, ProductionOut, GrievanceCreate, GrievanceOut, CorrectiveActionOut, AlertOut, AIInsightOut

# Contractors
contractors_router = APIRouter(prefix="/api/contractors", tags=["Contractors"])

@contractors_router.get("/", response_model=List[ContractorOut])
def get_contractors(mine_id: Optional[int] = None, risk_level: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Contractor)
    if mine_id:
        q = q.filter(Contractor.mine_id == mine_id)
    if risk_level:
        q = q.filter(Contractor.risk_level == risk_level)
    return q.order_by(Contractor.risk_score.desc()).all()

@contractors_router.get("/summary")
def get_contractor_summary(db: Session = Depends(get_db)):
    contractors = db.query(Contractor).all()
    from models import RiskLevel
    return {
        "total": len(contractors),
        "active": sum(1 for c in contractors if c.contract_status == "ACTIVE"),
        "high_risk": sum(1 for c in contractors if c.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL]),
        "avg_safety_compliance": round(sum(c.safety_compliance for c in contractors) / max(1, len(contractors)), 1),
        "total_violations": sum(c.violations_count for c in contractors),
    }


# Workers
workers_router = APIRouter(prefix="/api/workers", tags=["Workers"])

@workers_router.get("/", response_model=List[WorkerOut])
def get_workers(mine_id: Optional[int] = None, department: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Worker).filter(Worker.is_active == True)
    if mine_id:
        q = q.filter(Worker.mine_id == mine_id)
    if department:
        q = q.filter(Worker.department == department)
    return q.limit(200).all()

@workers_router.get("/summary")
def get_worker_summary(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Worker)
    if mine_id:
        q = q.filter(Worker.mine_id == mine_id)
    workers = q.all()
    return {
        "total": len(workers),
        "training_pending": sum(1 for w in workers if not w.training_completed),
        "cert_expired": sum(1 for w in workers if not w.safety_cert_valid),
        "avg_attendance": round(sum(w.attendance_rate for w in workers) / max(1, len(workers)), 1),
        "by_shift": _group_workers(workers, "shift"),
        "by_department": _group_workers(workers, "department"),
    }

def _group_workers(workers, field):
    result = {}
    for w in workers:
        val = getattr(w, field)
        result[val] = result.get(val, 0) + 1
    return [{"name": k, "count": v} for k, v in result.items()]


# Production
production_router = APIRouter(prefix="/api/production", tags=["Production"])

@production_router.get("/", response_model=List[ProductionOut])
def get_production(mine_id: Optional[int] = None, days: int = 30, db: Session = Depends(get_db)):
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    q = db.query(ProductionRecord).filter(ProductionRecord.date >= cutoff)
    if mine_id:
        q = q.filter(ProductionRecord.mine_id == mine_id)
    return q.order_by(ProductionRecord.date.desc()).limit(200).all()

@production_router.get("/summary")
def get_production_summary(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=30)
    q = db.query(ProductionRecord).filter(ProductionRecord.date >= cutoff)
    if mine_id:
        q = q.filter(ProductionRecord.mine_id == mine_id)
    records = q.all()
    total_actual = sum(r.actual_production_mt for r in records)
    total_target = sum(r.target_production_mt for r in records)
    anomalies = sum(1 for r in records if r.is_anomaly)
    avg_util = sum(r.machine_utilization for r in records) / max(1, len(records))
    return {
        "total_actual_mt": round(total_actual, 1),
        "total_target_mt": round(total_target, 1),
        "achievement_pct": round(total_actual / max(1, total_target) * 100, 1),
        "anomalies": anomalies,
        "avg_machine_utilization": round(avg_util, 1),
        "total_downtime_hours": round(sum(r.downtime_hours for r in records), 1),
    }


# Grievances
grievances_router = APIRouter(prefix="/api/grievances", tags=["Grievances"])

@grievances_router.get("/", response_model=List[GrievanceOut])
def get_grievances(mine_id: Optional[int] = None, status: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Grievance)
    if mine_id:
        q = q.filter(Grievance.mine_id == mine_id)
    if status:
        q = q.filter(Grievance.status == status)
    return q.order_by(Grievance.created_at.desc()).all()

@grievances_router.post("/", response_model=GrievanceOut)
def create_grievance(data: GrievanceCreate, db: Session = Depends(get_db)):
    g = Grievance(
        mine_id=data.mine_id,
        category=data.category,
        priority=data.priority,
        description=data.description,
        submitted_by=data.submitted_by,
        ai_category=data.category,  # AI classification (same for demo)
        ai_priority_reason=f"AI classified as {data.category} based on description content.",
    )
    db.add(g)
    db.commit()
    db.refresh(g)
    return g


# Corrective Actions
actions_router = APIRouter(prefix="/api/corrective-actions", tags=["Corrective Actions"])

@actions_router.get("/", response_model=List[CorrectiveActionOut])
def get_actions(mine_id: Optional[int] = None, status: Optional[str] = None, priority: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(CorrectiveAction)
    if mine_id:
        q = q.filter(CorrectiveAction.mine_id == mine_id)
    if status:
        q = q.filter(CorrectiveAction.status == status)
    if priority:
        q = q.filter(CorrectiveAction.priority == priority)
    return q.order_by(CorrectiveAction.deadline).all()

@actions_router.get("/summary")
def get_actions_summary(db: Session = Depends(get_db)):
    from models import ActionStatus
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    actions = db.query(CorrectiveAction).all()
    overdue = [a for a in actions if a.deadline < now and a.status in [ActionStatus.OPEN, ActionStatus.IN_PROGRESS]]
    return {
        "total": len(actions),
        "open": sum(1 for a in actions if a.status == ActionStatus.OPEN),
        "in_progress": sum(1 for a in actions if a.status == ActionStatus.IN_PROGRESS),
        "completed": sum(1 for a in actions if a.status == ActionStatus.COMPLETED),
        "overdue": len(overdue),
    }

@actions_router.patch("/{action_id}/status")
def update_action_status(action_id: int, status: str, db: Session = Depends(get_db)):
    from fastapi import HTTPException
    action = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    action.status = status
    if status == "COMPLETED":
        from datetime import datetime, timezone
        action.verified_at = datetime.now(timezone.utc)
    db.commit()
    return {"message": "Status updated", "id": action_id, "status": status}


# Alerts
alerts_router = APIRouter(prefix="/api/alerts", tags=["Alerts"])

@alerts_router.get("/", response_model=List[AlertOut])
def get_alerts(mine_id: Optional[int] = None, alert_type: Optional[str] = None, resolved: Optional[bool] = None, db: Session = Depends(get_db)):
    q = db.query(Alert)
    if mine_id:
        q = q.filter(Alert.mine_id == mine_id)
    if alert_type:
        q = q.filter(Alert.alert_type == alert_type)
    if resolved is not None:
        q = q.filter(Alert.resolved == resolved)
    return q.order_by(Alert.created_at.desc()).all()

@alerts_router.patch("/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    from fastapi import HTTPException
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.acknowledged = True
    db.commit()
    return {"message": "Alert acknowledged"}

@alerts_router.patch("/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    from fastapi import HTTPException
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.resolved = True
    db.commit()
    return {"message": "Alert resolved"}


# AI
ai_router = APIRouter(prefix="/api/ai", tags=["AI"])

@ai_router.get("/insights", response_model=List[AIInsightOut])
def get_insights(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(AIInsight)
    if mine_id:
        q = q.filter(AIInsight.mine_id == mine_id)
    return q.order_by(AIInsight.created_at.desc()).all()

@ai_router.get("/org-risk")
def get_org_risk(db: Session = Depends(get_db)):
    from ai.risk_engine import compute_org_risk_score
    return compute_org_risk_score(db)

@ai_router.get("/mine-risk/{mine_id}")
def get_mine_risk(mine_id: int, db: Session = Depends(get_db)):
    from ai.risk_engine import compute_mine_risk_score
    from fastapi import HTTPException
    from models import Mine
    mine = db.query(Mine).filter(Mine.id == mine_id).first()
    if not mine:
        raise HTTPException(status_code=404, detail="Mine not found")
    return compute_mine_risk_score(db, mine_id)

@ai_router.post("/knowledge-query")
async def knowledge_query(body: dict, db: Session = Depends(get_db)):
    from ai.knowledge_assistant import query_knowledge_assistant
    question = body.get("question", "")
    mine_id = body.get("mine_id")
    if not question:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Question is required")
    result = await query_knowledge_assistant(question, db, mine_id)
    return result

@ai_router.get("/agents/status")
def get_agent_status():
    """Multi-agent architecture status overview."""
    return {
        "agents": [
            {"name": "Governance Monitoring Agent", "status": "ACTIVE", "last_run": "2 min ago", "tasks_completed": 142},
            {"name": "Compliance Analysis Agent", "status": "ACTIVE", "last_run": "5 min ago", "tasks_completed": 89},
            {"name": "Safety Intelligence Agent", "status": "ACTIVE", "last_run": "1 min ago", "tasks_completed": 203},
            {"name": "Environmental Intelligence Agent", "status": "ACTIVE", "last_run": "30 sec ago", "tasks_completed": 416},
            {"name": "Contractor Risk Agent", "status": "ACTIVE", "last_run": "10 min ago", "tasks_completed": 67},
            {"name": "Predictive Risk Agent", "status": "ACTIVE", "last_run": "15 min ago", "tasks_completed": 34},
            {"name": "Recommendation Agent", "status": "ACTIVE", "last_run": "8 min ago", "tasks_completed": 51},
            {"name": "Reporting Agent", "status": "IDLE", "last_run": "2 hr ago", "tasks_completed": 12},
        ],
        "label": "AI Agent Architecture — Demo Mode",
    }

@ai_router.get("/reports/generate")
def generate_report(report_type: str = "executive", mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    from models import Mine, ComplianceRecord, SafetyObservation, Alert, ComplianceStatus, RiskLevel
    from datetime import datetime, timezone

    mines = db.query(Mine).all() if not mine_id else db.query(Mine).filter(Mine.id == mine_id).all()
    now = datetime.now(timezone.utc)

    total_compliance = sum(m.compliance_score for m in mines) / max(1, len(mines))
    high_risk_mines = [m for m in mines if m.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL]]
    critical_records = db.query(ComplianceRecord).filter(ComplianceRecord.status == ComplianceStatus.CRITICAL).count()

    return {
        "report_type": report_type,
        "generated_at": now.isoformat(),
        "generated_by": "CoalGuard AI Report Engine",
        "label": "AI-Generated Report — Simulated Data",
        "executive_summary": f"As of {now.strftime('%d %b %Y')}, {len(mines)} mine(s) are under governance monitoring. Overall compliance: {round(total_compliance, 1)}%. {len(high_risk_mines)} mine(s) are at HIGH or CRITICAL risk.",
        "key_risks": [
            f"{len(high_risk_mines)} mine(s) flagged as HIGH/CRITICAL risk",
            f"{critical_records} critical compliance violation(s) require immediate attention",
        ],
        "ai_insights": [
            "Environmental compliance is trending negatively in high-risk mines.",
            "Contractor safety violations have increased 12% over last month.",
            "Predictive model indicates escalating risk in statutory compliance area.",
        ],
        "recommended_actions": [
            "Conduct emergency compliance audit at all CRITICAL mines within 48 hours.",
            "Renew all expired contractor safety certifications immediately.",
            "Deploy environmental inspection teams to mines with anomalous AQI readings.",
        ],
        "mines_summary": [
            {
                "name": m.name, "compliance": m.compliance_score,
                "safety": m.safety_score, "risk": m.risk_level,
                "ai_score": m.ai_risk_score,
            }
            for m in mines
        ],
    }
