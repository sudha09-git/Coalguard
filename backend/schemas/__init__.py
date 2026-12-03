from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    MINE_ADMIN = "MINE_ADMIN"
    INSPECTOR = "INSPECTOR"
    SAFETY_OFFICER = "SAFETY_OFFICER"
    ENVIRONMENT_OFFICER = "ENVIRONMENT_OFFICER"
    MANAGER = "MANAGER"
    VIEWER = "VIEWER"


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ComplianceStatus(str, Enum):
    COMPLIANT = "COMPLIANT"
    DUE_SOON = "DUE_SOON"
    OVERDUE = "OVERDUE"
    CRITICAL = "CRITICAL"


class ActionStatus(str, Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    COMPLETED = "COMPLETED"
    OVERDUE = "OVERDUE"


class AlertType(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    INFO = "INFO"


# ─── Auth ─────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    full_name: str
    role: str


# ─── Mine ─────────────────────────────────────────────────────────────────────

class MineBase(BaseModel):
    name: str
    location: str
    state: str
    district: str
    mine_type: str
    status: str = "ACTIVE"


class MineCreate(MineBase):
    pass


class MineOut(MineBase):
    id: int
    mine_id: str
    area_hectares: float
    established_year: int
    production_capacity_mt: float
    current_workforce: int
    contractors_count: int
    compliance_score: float
    safety_score: float
    environmental_score: float
    inspection_score: float
    ai_risk_score: float
    risk_level: str
    open_violations: int
    pending_actions: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Compliance ───────────────────────────────────────────────────────────────

class ComplianceOut(BaseModel):
    id: int
    compliance_id: str
    mine_id: int
    regulation: str
    category: str
    department: str
    due_date: datetime
    status: str
    severity: str
    evidence_uploaded: bool
    last_verification: Optional[datetime]
    assigned_officer: str
    description: Optional[str]
    ai_priority_score: float
    ai_priority_reason: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Inspection ───────────────────────────────────────────────────────────────

class InspectionOut(BaseModel):
    id: int
    inspection_id: str
    mine_id: int
    title: str
    inspection_type: str
    inspector_name: str
    scheduled_date: datetime
    completed_date: Optional[datetime]
    status: str
    checklist_completed: int
    checklist_total: int
    findings_count: int
    critical_findings: int
    score: Optional[float]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Safety ───────────────────────────────────────────────────────────────────

class SafetyObsOut(BaseModel):
    id: int
    obs_id: str
    mine_id: int
    observation_type: str
    zone: str
    description: str
    severity: str
    reported_by: str
    resolved: bool
    ai_hotspot_flag: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Environmental ────────────────────────────────────────────────────────────

class EnvironmentalReadingOut(BaseModel):
    id: int
    mine_id: int
    parameter: str
    value: float
    unit: str
    threshold: float
    is_anomaly: bool
    reading_time: datetime

    class Config:
        from_attributes = True


# ─── Contractor ───────────────────────────────────────────────────────────────

class ContractorOut(BaseModel):
    id: int
    contractor_id: str
    mine_id: int
    name: str
    contract_type: str
    contract_status: str
    workforce_count: int
    safety_compliance: float
    training_compliance: float
    document_compliance: float
    violations_count: int
    attendance_rate: float
    performance_score: float
    risk_score: float
    risk_level: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Worker ───────────────────────────────────────────────────────────────────

class WorkerOut(BaseModel):
    id: int
    worker_id: str
    mine_id: int
    contractor_id: Optional[int]
    name: str
    department: str
    designation: str
    shift: str
    training_completed: bool
    safety_cert_valid: bool
    attendance_rate: float
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Production ───────────────────────────────────────────────────────────────

class ProductionOut(BaseModel):
    id: int
    mine_id: int
    date: datetime
    actual_production_mt: float
    target_production_mt: float
    machine_utilization: float
    downtime_hours: float
    is_anomaly: bool
    deviation_pct: float

    class Config:
        from_attributes = True


# ─── Grievance ────────────────────────────────────────────────────────────────

class GrievanceCreate(BaseModel):
    mine_id: int
    category: str
    description: str
    submitted_by: str
    priority: str = "MEDIUM"


class GrievanceOut(BaseModel):
    id: int
    grievance_id: str
    mine_id: int
    category: str
    priority: str
    description: str
    submitted_by: str
    status: str
    assigned_officer: Optional[str]
    sla_days: int
    resolution: Optional[str]
    ai_category: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Corrective Action ────────────────────────────────────────────────────────

class CorrectiveActionOut(BaseModel):
    id: int
    action_id: str
    mine_id: int
    source_type: str
    title: str
    description: str
    ai_recommendation: Optional[str]
    assigned_to: str
    department: str
    deadline: datetime
    status: str
    priority: str
    evidence_uploaded: bool
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


# ─── Alert ────────────────────────────────────────────────────────────────────

class AlertOut(BaseModel):
    id: int
    alert_id: str
    mine_id: Optional[int]
    alert_type: str
    category: str
    title: str
    message: str
    acknowledged: bool
    resolved: bool
    assigned_to: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── AI ───────────────────────────────────────────────────────────────────────

class AIInsightOut(BaseModel):
    id: int
    insight_id: str
    mine_id: Optional[int]
    insight_type: str
    title: str
    summary: str
    risk_score: Optional[float]
    confidence: Optional[float]
    contributing_factors: Optional[Any]
    recommended_action: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class KnowledgeQuery(BaseModel):
    question: str
    mine_id: Optional[int] = None


class KnowledgeResponse(BaseModel):
    answer: str
    sources: List[str]
    confidence: float
    relevant_data: Optional[Any] = None


# ─── Dashboard ────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_mines: int
    active_mines: int
    overall_compliance: float
    high_risk_mines: int
    critical_violations: int
    open_corrective_actions: int
    safety_risk: str
    environmental_risk: str
    contractor_risk: str
    ai_governance_risk_score: float
    ai_risk_level: str
    ai_situation_summary: List[str]
    compliance_trend: List[dict]
    risk_distribution: List[dict]
    mine_risk_summary: List[dict]
