from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import ComplianceRecord, ComplianceStatus, RiskLevel
from schemas import ComplianceOut

router = APIRouter(prefix="/api/compliance", tags=["Compliance"])


@router.get("/", response_model=List[ComplianceOut])
def get_compliance(
    mine_id: Optional[int] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    severity: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(ComplianceRecord)
    if mine_id:
        q = q.filter(ComplianceRecord.mine_id == mine_id)
    if status:
        q = q.filter(ComplianceRecord.status == status)
    if category:
        q = q.filter(ComplianceRecord.category == category)
    if severity:
        q = q.filter(ComplianceRecord.severity == severity)
    return q.order_by(ComplianceRecord.ai_priority_score.desc()).all()


@router.get("/summary")
def get_compliance_summary(mine_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(ComplianceRecord)
    if mine_id:
        q = q.filter(ComplianceRecord.mine_id == mine_id)
    records = q.all()

    return {
        "total": len(records),
        "compliant": sum(1 for r in records if r.status == ComplianceStatus.COMPLIANT),
        "due_soon": sum(1 for r in records if r.status == ComplianceStatus.DUE_SOON),
        "overdue": sum(1 for r in records if r.status == ComplianceStatus.OVERDUE),
        "critical": sum(1 for r in records if r.status == ComplianceStatus.CRITICAL),
        "with_evidence": sum(1 for r in records if r.evidence_uploaded),
        "without_evidence": sum(1 for r in records if not r.evidence_uploaded),
        "by_category": _group_by(records, "category"),
        "by_severity": _group_by(records, "severity"),
    }


def _group_by(records, field):
    result = {}
    for r in records:
        val = str(getattr(r, field))
        result[val] = result.get(val, 0) + 1
    return [{"name": k, "count": v} for k, v in result.items()]


@router.patch("/{compliance_id}/status")
def update_compliance_status(
    compliance_id: int,
    status: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    record = db.query(ComplianceRecord).filter(ComplianceRecord.id == compliance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Compliance record not found")
    record.status = status
    db.commit()
    return {"message": "Status updated", "id": compliance_id, "status": status}


@router.patch("/{compliance_id}/evidence")
def upload_evidence(compliance_id: int, db: Session = Depends(get_db)):
    record = db.query(ComplianceRecord).filter(ComplianceRecord.id == compliance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    from datetime import datetime, timezone
    record.evidence_uploaded = True
    record.last_verification = datetime.now(timezone.utc)
    if record.status == ComplianceStatus.OVERDUE:
        record.status = ComplianceStatus.DUE_SOON
    db.commit()
    return {"message": "Evidence marked as uploaded", "id": compliance_id}
