from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import Inspection, InspectionFinding, InspectionStatus
from schemas import InspectionOut

router = APIRouter(prefix="/api/inspections", tags=["Inspections"])


@router.get("/", response_model=List[InspectionOut])
def get_inspections(
    mine_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Inspection)
    if mine_id:
        q = q.filter(Inspection.mine_id == mine_id)
    if status:
        q = q.filter(Inspection.status == status)
    return q.order_by(Inspection.scheduled_date.desc()).all()


@router.get("/summary")
def get_inspection_summary(db: Session = Depends(get_db)):
    all_insp = db.query(Inspection).all()
    return {
        "total": len(all_insp),
        "scheduled": sum(1 for i in all_insp if i.status == InspectionStatus.SCHEDULED),
        "in_progress": sum(1 for i in all_insp if i.status == InspectionStatus.IN_PROGRESS),
        "completed": sum(1 for i in all_insp if i.status == InspectionStatus.COMPLETED),
        "total_findings": sum(i.findings_count for i in all_insp),
        "critical_findings": sum(i.critical_findings for i in all_insp),
        "avg_score": round(
            sum(i.score for i in all_insp if i.score) / max(1, sum(1 for i in all_insp if i.score)), 1
        ),
    }


@router.get("/{inspection_id}/findings")
def get_findings(inspection_id: int, db: Session = Depends(get_db)):
    findings = db.query(InspectionFinding).filter(InspectionFinding.inspection_id == inspection_id).all()
    return [
        {
            "id": f.id, "finding_id": f.finding_id,
            "description": f.description, "severity": f.severity,
            "location": f.location, "regulation_violated": f.regulation_violated,
            "action_required": f.action_required, "resolved": f.resolved,
            "created_at": f.created_at,
        }
        for f in findings
    ]
