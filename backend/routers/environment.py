from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import EnvironmentalReading

router = APIRouter(prefix="/api/environment", tags=["Environment"])


@router.get("/readings")
def get_readings(
    mine_id: Optional[int] = None,
    parameter: Optional[str] = None,
    anomaly_only: bool = False,
    days: int = 30,
    db: Session = Depends(get_db)
):
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    q = db.query(EnvironmentalReading).filter(EnvironmentalReading.reading_time >= cutoff)
    if mine_id:
        q = q.filter(EnvironmentalReading.mine_id == mine_id)
    if parameter:
        q = q.filter(EnvironmentalReading.parameter == parameter)
    if anomaly_only:
        q = q.filter(EnvironmentalReading.is_anomaly == True)
    return q.order_by(EnvironmentalReading.reading_time.desc()).limit(500).all()


@router.get("/summary")
def get_env_summary(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=30)
    q = db.query(EnvironmentalReading).filter(EnvironmentalReading.reading_time >= cutoff)
    if mine_id:
        q = q.filter(EnvironmentalReading.mine_id == mine_id)
    readings = q.all()

    params = {}
    for r in readings:
        if r.parameter not in params:
            params[r.parameter] = {"values": [], "anomalies": 0, "threshold": r.threshold, "unit": r.unit}
        params[r.parameter]["values"].append(r.value)
        if r.is_anomaly:
            params[r.parameter]["anomalies"] += 1

    summary = []
    for param, data in params.items():
        vals = data["values"]
        avg = sum(vals) / len(vals) if vals else 0
        max_val = max(vals) if vals else 0
        latest = vals[0] if vals else 0
        is_critical = latest > data["threshold"]
        summary.append({
            "parameter": param,
            "average": round(avg, 2),
            "max": round(max_val, 2),
            "latest": round(latest, 2),
            "threshold": data["threshold"],
            "unit": data["unit"],
            "anomaly_count": data["anomalies"],
            "status": "CRITICAL" if is_critical else ("WARNING" if avg > data["threshold"] * 0.8 else "NORMAL"),
        })

    total_anomalies = sum(1 for r in readings if r.is_anomaly)
    alerts = []
    for s in summary:
        if s["status"] in ["CRITICAL", "WARNING"]:
            alerts.append({
                "parameter": s["parameter"],
                "message": f"AI Alert: {s['parameter']} has exceeded monitoring threshold (Latest: {s['latest']} {s['unit']} vs threshold {s['threshold']} {s['unit']}).",
                "recommendation": f"Increase {s['parameter'].lower()} suppression monitoring and schedule environmental inspection.",
                "severity": s["status"],
            })

    return {
        "total_readings": len(readings),
        "total_anomalies": total_anomalies,
        "parameters": summary,
        "ai_alerts": alerts,
        "label": "Simulated Sensor Data — Demo Mode",
    }


@router.get("/trend")
def get_env_trend(mine_id: Optional[int] = None, parameter: str = "AQI", days: int = 30, db: Session = Depends(get_db)):
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    q = db.query(EnvironmentalReading).filter(
        EnvironmentalReading.reading_time >= cutoff,
        EnvironmentalReading.parameter == parameter
    )
    if mine_id:
        q = q.filter(EnvironmentalReading.mine_id == mine_id)
    readings = q.order_by(EnvironmentalReading.reading_time).all()

    return [
        {
            "date": r.reading_time.strftime("%Y-%m-%d"),
            "value": r.value,
            "threshold": r.threshold,
            "is_anomaly": r.is_anomaly,
        }
        for r in readings
    ]
