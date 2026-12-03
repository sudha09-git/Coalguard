"""
AI Risk Engine — calculates weighted governance risk scores from stored data.
All scores are clearly labelled as AI estimates / simulated data.
"""
from sqlalchemy.orm import Session
from models import Mine, ComplianceRecord, Inspection, SafetyObservation, EnvironmentalReading, Contractor, CorrectiveAction, ComplianceStatus, RiskLevel, ActionStatus
from datetime import datetime, timezone
from typing import Dict, List, Any
import math


def _clamp(val: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, val))


def calculate_compliance_risk(db: Session, mine_id: int) -> Dict[str, Any]:
    """Weighted compliance risk from compliance records."""
    records = db.query(ComplianceRecord).filter(ComplianceRecord.mine_id == mine_id).all()
    if not records:
        return {"score": 30.0, "factors": [], "weight": 0.3}

    overdue = sum(1 for r in records if r.status == ComplianceStatus.OVERDUE)
    critical = sum(1 for r in records if r.status == ComplianceStatus.CRITICAL)
    no_evidence = sum(1 for r in records if not r.evidence_uploaded)
    total = len(records)

    base_score = 0.0
    factors = []

    if overdue > 0:
        penalty = min(overdue * 12, 40)
        base_score += penalty
        factors.append(f"{overdue} overdue compliance record(s)")

    if critical > 0:
        penalty = min(critical * 20, 40)
        base_score += penalty
        factors.append(f"{critical} critical compliance item(s)")

    if no_evidence > 0:
        ratio = no_evidence / total
        penalty = ratio * 20
        base_score += penalty
        factors.append(f"{no_evidence} compliance item(s) without evidence")

    return {"score": _clamp(base_score), "factors": factors, "weight": 0.30}


def calculate_safety_risk(db: Session, mine_id: int) -> Dict[str, Any]:
    """Safety risk from observations."""
    obs = db.query(SafetyObservation).filter(SafetyObservation.mine_id == mine_id).all()
    if not obs:
        return {"score": 20.0, "factors": [], "weight": 0.25}

    unresolved_critical = sum(1 for o in obs if not o.resolved and o.severity == RiskLevel.CRITICAL)
    unresolved_high = sum(1 for o in obs if not o.resolved and o.severity == RiskLevel.HIGH)
    hotspots = sum(1 for o in obs if o.ai_hotspot_flag)
    incidents = sum(1 for o in obs if o.observation_type == "Incident")

    base_score = 0.0
    factors = []

    if unresolved_critical > 0:
        base_score += unresolved_critical * 20
        factors.append(f"{unresolved_critical} unresolved critical safety observation(s)")
    if unresolved_high > 0:
        base_score += unresolved_high * 10
        factors.append(f"{unresolved_high} unresolved high-severity observation(s)")
    if hotspots > 0:
        base_score += hotspots * 8
        factors.append(f"{hotspots} AI-detected safety hotspot(s)")
    if incidents > 0:
        base_score += incidents * 15
        factors.append(f"{incidents} safety incident(s) recorded")

    return {"score": _clamp(base_score), "factors": factors, "weight": 0.25}


def calculate_environmental_risk(db: Session, mine_id: int) -> Dict[str, Any]:
    """Environmental risk from sensor readings."""
    readings = db.query(EnvironmentalReading).filter(EnvironmentalReading.mine_id == mine_id).all()
    if not readings:
        return {"score": 25.0, "factors": [], "weight": 0.20}

    anomalies = [r for r in readings if r.is_anomaly]
    exceed_ratio = len(anomalies) / len(readings) if readings else 0

    base_score = 0.0
    factors = []

    if exceed_ratio > 0:
        base_score += exceed_ratio * 60
        factors.append(f"{len(anomalies)} environmental parameter(s) exceeding threshold")

    # Check specific critical params
    critical_params = {"Dust": 0, "AQI": 0, "Emissions": 0}
    for r in anomalies:
        if r.parameter in critical_params:
            critical_params[r.parameter] += 1

    for param, count in critical_params.items():
        if count > 0:
            base_score += count * 5
            factors.append(f"Abnormal {param} reading(s) detected")

    return {"score": _clamp(base_score), "factors": factors, "weight": 0.20}


def calculate_contractor_risk(db: Session, mine_id: int) -> Dict[str, Any]:
    """Contractor risk from contractor compliance data."""
    contractors = db.query(Contractor).filter(Contractor.mine_id == mine_id).all()
    if not contractors:
        return {"score": 20.0, "factors": [], "weight": 0.15}

    high_risk = sum(1 for c in contractors if c.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL])
    violations = sum(c.violations_count for c in contractors)
    low_compliance = sum(1 for c in contractors if c.safety_compliance < 60)

    base_score = 0.0
    factors = []

    if high_risk > 0:
        base_score += high_risk * 15
        factors.append(f"{high_risk} high-risk contractor(s)")
    if violations > 0:
        base_score += min(violations * 5, 30)
        factors.append(f"{violations} contractor violation(s)")
    if low_compliance > 0:
        base_score += low_compliance * 8
        factors.append(f"{low_compliance} contractor(s) with low safety compliance")

    return {"score": _clamp(base_score), "factors": factors, "weight": 0.15}


def calculate_operational_risk(db: Session, mine_id: int) -> Dict[str, Any]:
    """Operational risk from corrective actions and inspections."""
    actions = db.query(CorrectiveAction).filter(CorrectiveAction.mine_id == mine_id).all()
    inspections = db.query(Inspection).filter(Inspection.mine_id == mine_id).all()

    now = datetime.now(timezone.utc)
    overdue_actions = sum(
        1 for a in actions
        if a.status in [ActionStatus.OPEN, ActionStatus.IN_PROGRESS]
        and a.deadline < now
    )
    open_actions = sum(1 for a in actions if a.status == ActionStatus.OPEN)
    critical_findings = sum(i.critical_findings for i in inspections)

    base_score = 0.0
    factors = []

    if overdue_actions > 0:
        base_score += overdue_actions * 10
        factors.append(f"{overdue_actions} overdue corrective action(s)")
    if open_actions > 5:
        base_score += (open_actions - 5) * 3
        factors.append(f"{open_actions} open corrective action(s)")
    if critical_findings > 0:
        base_score += min(critical_findings * 8, 25)
        factors.append(f"{critical_findings} unresolved critical inspection finding(s)")

    return {"score": _clamp(base_score), "factors": factors, "weight": 0.10}


def compute_mine_risk_score(db: Session, mine_id: int) -> Dict[str, Any]:
    """
    Compute the overall AI Governance Risk Score for a mine.
    Returns score 0-100 (higher = more risk) and explainability data.
    [AI Risk Estimate — simulated data]
    """
    compliance = calculate_compliance_risk(db, mine_id)
    safety = calculate_safety_risk(db, mine_id)
    environmental = calculate_environmental_risk(db, mine_id)
    contractor = calculate_contractor_risk(db, mine_id)
    operational = calculate_operational_risk(db, mine_id)

    components = [compliance, safety, environmental, contractor, operational]
    weighted_score = sum(c["score"] * c["weight"] for c in components)
    all_factors = []
    for c in components:
        all_factors.extend(c.get("factors", []))

    # Normalize to 0-100
    final_score = _clamp(weighted_score)

    if final_score >= 75:
        risk_level = "CRITICAL"
    elif final_score >= 50:
        risk_level = "HIGH"
    elif final_score >= 25:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Predict escalation probability (simple logistic-style)
    escalation_probability = _clamp(final_score * 1.05)
    confidence = min(0.85, 0.5 + len(all_factors) * 0.05)

    return {
        "mine_id": mine_id,
        "ai_risk_score": round(final_score, 1),
        "risk_level": risk_level,
        "compliance_risk": round(compliance["score"], 1),
        "safety_risk": round(safety["score"], 1),
        "environmental_risk": round(environmental["score"], 1),
        "contractor_risk": round(contractor["score"], 1),
        "operational_risk": round(operational["score"], 1),
        "contributing_factors": all_factors[:8],
        "escalation_probability": round(escalation_probability, 1),
        "confidence": round(confidence, 2),
        "label": "AI Risk Estimate — Simulated Data",
        "recommended_action": _generate_recommendation(all_factors, risk_level),
    }


def _generate_recommendation(factors: List[str], risk_level: str) -> str:
    if not factors:
        return "No immediate action required. Continue regular monitoring."

    if risk_level == "CRITICAL":
        return (
            "IMMEDIATE ACTION REQUIRED: Escalate to Mine Director. "
            f"Priority issues: {factors[0]}. "
            "Conduct emergency compliance review within 24 hours."
        )
    elif risk_level == "HIGH":
        return (
            f"Prioritize resolution of: {factors[0]}. "
            "Schedule compliance review within 48 hours. "
            "Notify Mine Manager and relevant officers."
        )
    elif risk_level == "MEDIUM":
        return (
            f"Address: {factors[0]}. "
            "Review compliance status and schedule inspections this week."
        )
    else:
        return "Maintain current compliance monitoring. Review overdue items proactively."


def compute_org_risk_score(db: Session) -> Dict[str, Any]:
    """Organization-level AI Governance Risk Score."""
    mines = db.query(Mine).filter(Mine.status == "ACTIVE").all()
    if not mines:
        return {"score": 0, "risk_level": "LOW", "summary": []}

    mine_scores = []
    for mine in mines:
        result = compute_mine_risk_score(db, mine.id)
        mine_scores.append({
            "mine_name": mine.name,
            "score": result["ai_risk_score"],
            "risk_level": result["risk_level"],
        })

    avg_score = sum(m["score"] for m in mine_scores) / len(mine_scores)
    critical_mines = [m for m in mine_scores if m["risk_level"] in ["CRITICAL", "HIGH"]]

    if avg_score >= 75:
        org_risk = "CRITICAL"
    elif avg_score >= 50:
        org_risk = "HIGH"
    elif avg_score >= 25:
        org_risk = "MEDIUM"
    else:
        org_risk = "LOW"

    # Generate AI situation summary
    summary = []
    if critical_mines:
        summary.append(f"{len(critical_mines)} mine(s) require immediate attention.")
    if avg_score > 50:
        summary.append("Overall governance risk is elevated. Review compliance posture.")

    # Check environmental anomalies
    env_anomalies = db.query(EnvironmentalReading).filter(EnvironmentalReading.is_anomaly == True).count()
    if env_anomalies > 0:
        summary.append(f"{env_anomalies} environmental anomaly reading(s) detected this period.")

    # Check overdue actions
    now = datetime.now(timezone.utc)
    overdue_actions = db.query(CorrectiveAction).filter(
        CorrectiveAction.deadline < now,
        CorrectiveAction.status.in_([ActionStatus.OPEN, ActionStatus.IN_PROGRESS])
    ).count()
    if overdue_actions > 0:
        summary.append(f"{overdue_actions} corrective action(s) are overdue.")

    if mine_scores:
        highest_risk = max(mine_scores, key=lambda x: x["score"])
        summary.append(f"{highest_risk['mine_name']} has the highest predicted compliance risk (score: {highest_risk['score']}).")

    return {
        "ai_governance_risk_score": round(avg_score, 1),
        "risk_level": org_risk,
        "ai_situation_summary": summary[:6],
        "mine_risk_breakdown": mine_scores,
        "label": "AI Risk Estimate — Simulated Data",
    }


def predict_compliance_risk(db: Session, mine_id: int) -> List[Dict[str, Any]]:
    """Predict which compliance categories are likely to escalate."""
    records = db.query(ComplianceRecord).filter(ComplianceRecord.mine_id == mine_id).all()

    category_map: Dict[str, Dict] = {}
    for r in records:
        cat = r.category
        if cat not in category_map:
            category_map[cat] = {"overdue": 0, "critical": 0, "no_evidence": 0, "total": 0}
        category_map[cat]["total"] += 1
        if r.status == ComplianceStatus.OVERDUE:
            category_map[cat]["overdue"] += 1
        if r.status == ComplianceStatus.CRITICAL:
            category_map[cat]["critical"] += 1
        if not r.evidence_uploaded:
            category_map[cat]["no_evidence"] += 1

    predictions = []
    for cat, data in category_map.items():
        if data["total"] == 0:
            continue
        prob = 0.0
        drivers = []
        if data["overdue"] > 0:
            prob += data["overdue"] * 0.2
            drivers.append(f"{data['overdue']} overdue report(s)")
        if data["critical"] > 0:
            prob += data["critical"] * 0.3
            drivers.append(f"{data['critical']} critical item(s)")
        if data["no_evidence"] > 0:
            ratio = data["no_evidence"] / data["total"]
            prob += ratio * 0.3
            drivers.append(f"{data['no_evidence']} item(s) missing evidence")

        prob = _clamp(prob * 100)
        if prob >= 50:
            level = "HIGH"
        elif prob >= 30:
            level = "MEDIUM"
        else:
            level = "LOW"

        predictions.append({
            "category": cat,
            "risk_level": level,
            "escalation_probability": round(prob, 1),
            "primary_drivers": drivers,
            "confidence": round(min(0.9, 0.5 + len(drivers) * 0.1), 2),
        })

    predictions.sort(key=lambda x: x["escalation_probability"], reverse=True)
    return predictions[:10]
