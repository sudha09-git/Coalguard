from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import Mine, RiskLevel
from schemas import MineOut
from ai.risk_engine import compute_mine_risk_score, predict_compliance_risk

router = APIRouter(prefix="/api/mines", tags=["Mines"])


@router.get("/", response_model=List[MineOut])
def get_mines(status: Optional[str] = None, risk_level: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Mine)
    if status:
        q = q.filter(Mine.status == status)
    if risk_level:
        q = q.filter(Mine.risk_level == risk_level)
    return q.order_by(Mine.ai_risk_score.desc()).all()


@router.get("/{mine_id}", response_model=MineOut)
def get_mine(mine_id: int, db: Session = Depends(get_db)):
    mine = db.query(Mine).filter(Mine.id == mine_id).first()
    if not mine:
        raise HTTPException(status_code=404, detail="Mine not found")
    return mine


@router.get("/{mine_id}/risk-score")
def get_mine_risk(mine_id: int, db: Session = Depends(get_db)):
    mine = db.query(Mine).filter(Mine.id == mine_id).first()
    if not mine:
        raise HTTPException(status_code=404, detail="Mine not found")
    return compute_mine_risk_score(db, mine_id)


@router.get("/{mine_id}/compliance-forecast")
def get_compliance_forecast(mine_id: int, db: Session = Depends(get_db)):
    mine = db.query(Mine).filter(Mine.id == mine_id).first()
    if not mine:
        raise HTTPException(status_code=404, detail="Mine not found")
    predictions = predict_compliance_risk(db, mine_id)
    return {"mine_id": mine_id, "mine_name": mine.name, "predictions": predictions, "label": "AI Risk Estimate — Simulated Data"}


@router.get("/{mine_id}/summary")
def get_mine_summary(mine_id: int, db: Session = Depends(get_db)):
    from models import ComplianceRecord, Inspection, SafetyObservation, CorrectiveAction, Alert, ComplianceStatus, ActionStatus
    from datetime import datetime, timezone

    mine = db.query(Mine).filter(Mine.id == mine_id).first()
    if not mine:
        raise HTTPException(status_code=404, detail="Mine not found")

    now = datetime.now(timezone.utc)
    overdue_comp = db.query(ComplianceRecord).filter(
        ComplianceRecord.mine_id == mine_id,
        ComplianceRecord.status.in_([ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL])
    ).count()

    overdue_actions = db.query(CorrectiveAction).filter(
        CorrectiveAction.mine_id == mine_id,
        CorrectiveAction.deadline < now,
        CorrectiveAction.status.in_([ActionStatus.OPEN, ActionStatus.IN_PROGRESS])
    ).count()

    recent_inspections = db.query(Inspection).filter(Inspection.mine_id == mine_id).count()
    unresolved_safety = db.query(SafetyObservation).filter(
        SafetyObservation.mine_id == mine_id,
        SafetyObservation.resolved == False
    ).count()
    active_alerts = db.query(Alert).filter(Alert.mine_id == mine_id, Alert.resolved == False).count()

    risk_data = compute_mine_risk_score(db, mine_id)

    return {
        "mine": {
            "id": mine.id, "name": mine.name, "location": mine.location,
            "mine_type": mine.mine_type, "status": mine.status,
            "compliance_score": mine.compliance_score,
            "safety_score": mine.safety_score,
            "environmental_score": mine.environmental_score,
            "ai_risk_score": mine.ai_risk_score,
            "risk_level": mine.risk_level,
        },
        "overdue_compliance": overdue_comp,
        "overdue_actions": overdue_actions,
        "total_inspections": recent_inspections,
        "unresolved_safety": unresolved_safety,
        "active_alerts": active_alerts,
        "risk_analysis": risk_data,
    }
