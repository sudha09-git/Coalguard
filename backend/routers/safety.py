from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import SafetyObservation, RiskLevel
from schemas import SafetyObsOut

router = APIRouter(prefix="/api/safety", tags=["Safety"])


@router.get("/", response_model=List[SafetyObsOut])
def get_safety_observations(
    mine_id: Optional[int] = None,
    obs_type: Optional[str] = None,
    severity: Optional[str] = None,
    resolved: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    q = db.query(SafetyObservation)
    if mine_id:
        q = q.filter(SafetyObservation.mine_id == mine_id)
    if obs_type:
        q = q.filter(SafetyObservation.observation_type == obs_type)
    if severity:
        q = q.filter(SafetyObservation.severity == severity)
    if resolved is not None:
        q = q.filter(SafetyObservation.resolved == resolved)
    return q.order_by(SafetyObservation.created_at.desc()).limit(200).all()


@router.get("/summary")
def get_safety_summary(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(SafetyObservation)
    if mine_id:
        q = q.filter(SafetyObservation.mine_id == mine_id)
    obs = q.all()

    hotspots = {}
    for o in obs:
        if o.ai_hotspot_flag:
            hotspots[o.zone] = hotspots.get(o.zone, 0) + 1

    return {
        "total": len(obs),
        "unresolved": sum(1 for o in obs if not o.resolved),
        "critical": sum(1 for o in obs if o.severity == RiskLevel.CRITICAL),
        "near_misses": sum(1 for o in obs if o.observation_type == "Near Miss"),
        "incidents": sum(1 for o in obs if o.observation_type == "Incident"),
        "ppe_violations": sum(1 for o in obs if o.observation_type == "PPE Violation"),
        "hotspots": [{"zone": k, "count": v} for k, v in sorted(hotspots.items(), key=lambda x: -x[1])],
        "by_type": _group_by_type(obs),
        "by_severity": _group_by_severity(obs),
    }


@router.get("/hotspots")
def get_hotspots(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(SafetyObservation).filter(SafetyObservation.ai_hotspot_flag == True)
    if mine_id:
        q = q.filter(SafetyObservation.mine_id == mine_id)
    hotspot_obs = q.all()

    zone_map = {}
    for o in hotspot_obs:
        if o.zone not in zone_map:
            zone_map[o.zone] = {"zone": o.zone, "count": 0, "mine_id": o.mine_id, "severities": []}
        zone_map[o.zone]["count"] += 1
        zone_map[o.zone]["severities"].append(o.severity)

    result = []
    for zone, data in zone_map.items():
        max_sev = max(data["severities"], key=lambda x: ["LOW", "MEDIUM", "HIGH", "CRITICAL"].index(x))
        result.append({
            "zone": zone, "count": data["count"], "mine_id": data["mine_id"],
            "max_severity": max_sev,
            "recommendation": f"AI recommends: Increase monitoring frequency in {zone}. Schedule immediate safety audit.",
        })

    return sorted(result, key=lambda x: -x["count"])


def _group_by_type(obs):
    result = {}
    for o in obs:
        result[o.observation_type] = result.get(o.observation_type, 0) + 1
    return [{"type": k, "count": v} for k, v in result.items()]


def _group_by_severity(obs):
    result = {}
    for o in obs:
        sev = str(o.severity)
        result[sev] = result.get(sev, 0) + 1
    return [{"severity": k, "count": v} for k, v in result.items()]
