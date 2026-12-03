from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Mine, ComplianceRecord, CorrectiveAction, Alert, SafetyObservation, EnvironmentalReading, ComplianceStatus, RiskLevel, ActionStatus, AlertType
from ai.risk_engine import compute_org_risk_score
from datetime import datetime, timezone

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    mines = db.query(Mine).all()
    active_mines = [m for m in mines if m.status == "ACTIVE"]

    overall_compliance = (
        sum(m.compliance_score for m in active_mines) / len(active_mines)
        if active_mines else 0
    )
    high_risk = sum(1 for m in active_mines if m.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL])

    critical_violations = db.query(ComplianceRecord).filter(
        ComplianceRecord.status == ComplianceStatus.CRITICAL
    ).count()

    now = datetime.now(timezone.utc)
    open_actions = db.query(CorrectiveAction).filter(
        CorrectiveAction.status.in_([ActionStatus.OPEN, ActionStatus.IN_PROGRESS, ActionStatus.OVERDUE])
    ).count()

    critical_alerts = db.query(Alert).filter(
        Alert.alert_type == AlertType.CRITICAL,
        Alert.resolved == False
    ).count()

    # Risk category averages
    safety_scores = [m.safety_score for m in active_mines]
    env_scores = [m.environmental_score for m in active_mines]

    avg_safety = sum(safety_scores) / len(safety_scores) if safety_scores else 75
    avg_env = sum(env_scores) / len(env_scores) if env_scores else 75

    safety_risk = "HIGH" if avg_safety < 65 else ("MEDIUM" if avg_safety < 80 else "LOW")
    env_risk = "HIGH" if avg_env < 65 else ("MEDIUM" if avg_env < 80 else "LOW")

    # Contractor risk
    from models import Contractor
    high_risk_contractors = db.query(Contractor).filter(
        Contractor.risk_level.in_([RiskLevel.HIGH, RiskLevel.CRITICAL])
    ).count()
    contractor_risk = "HIGH" if high_risk_contractors > 5 else ("MEDIUM" if high_risk_contractors > 2 else "LOW")

    # Org AI score
    org_risk = compute_org_risk_score(db)

    # Compliance trend (last 6 months mock based on current data)
    import random
    base_comp = overall_compliance
    trend = []
    months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"]
    for i, month in enumerate(months):
        val = base_comp + random.uniform(-8, 8) - (5 - i) * 0.5
        trend.append({"month": month, "compliance": round(max(40, min(100, val)), 1)})

    # Risk distribution
    risk_dist = [
        {"level": "LOW", "count": sum(1 for m in active_mines if m.risk_level == RiskLevel.LOW), "color": "#22c55e"},
        {"level": "MEDIUM", "count": sum(1 for m in active_mines if m.risk_level == RiskLevel.MEDIUM), "color": "#f59e0b"},
        {"level": "HIGH", "count": sum(1 for m in active_mines if m.risk_level == RiskLevel.HIGH), "color": "#ef4444"},
        {"level": "CRITICAL", "count": sum(1 for m in active_mines if m.risk_level == RiskLevel.CRITICAL), "color": "#dc2626"},
    ]

    mine_risk_summary = [
        {
            "name": m.name,
            "ai_risk_score": m.ai_risk_score,
            "risk_level": m.risk_level,
            "compliance_score": m.compliance_score,
        }
        for m in sorted(active_mines, key=lambda x: x.ai_risk_score, reverse=True)[:6]
    ]

    return {
        "total_mines": len(mines),
        "active_mines": len(active_mines),
        "overall_compliance": round(overall_compliance, 1),
        "high_risk_mines": high_risk,
        "critical_violations": critical_violations,
        "open_corrective_actions": open_actions,
        "critical_alerts": critical_alerts,
        "safety_risk": safety_risk,
        "environmental_risk": env_risk,
        "contractor_risk": contractor_risk,
        "ai_governance_risk_score": org_risk["ai_governance_risk_score"],
        "ai_risk_level": org_risk["risk_level"],
        "ai_situation_summary": org_risk["ai_situation_summary"],
        "compliance_trend": trend,
        "risk_distribution": risk_dist,
        "mine_risk_summary": mine_risk_summary,
        "demo_mode": True,
        "label": "AI Risk Estimate — Simulated Data",
    }
