from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, Enum, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum
import uuid


def gen_id():
    return str(uuid.uuid4())[:8].upper()


# ─── Enums ────────────────────────────────────────────────────────────────────

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    MINE_ADMIN = "MINE_ADMIN"
    INSPECTOR = "INSPECTOR"
    SAFETY_OFFICER = "SAFETY_OFFICER"
    ENVIRONMENT_OFFICER = "ENVIRONMENT_OFFICER"
    MANAGER = "MANAGER"
    VIEWER = "VIEWER"


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ComplianceStatus(str, enum.Enum):
    COMPLIANT = "COMPLIANT"
    DUE_SOON = "DUE_SOON"
    OVERDUE = "OVERDUE"
    CRITICAL = "CRITICAL"


class InspectionStatus(str, enum.Enum):
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class ActionStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    COMPLETED = "COMPLETED"
    OVERDUE = "OVERDUE"


class AlertType(str, enum.Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    INFO = "INFO"


class GrievanceStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    ESCALATED = "ESCALATED"
    CLOSED = "CLOSED"


# ─── Models ───────────────────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String(16), unique=True, default=gen_id)
    username = Column(String(64), unique=True, index=True)
    email = Column(String(128), unique=True, index=True)
    full_name = Column(String(128))
    hashed_password = Column(String(256))
    role = Column(Enum(UserRole), default=UserRole.VIEWER)
    mine_id = Column(Integer, ForeignKey("mines.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class Mine(Base):
    __tablename__ = "mines"
    id = Column(Integer, primary_key=True, index=True)
    mine_id = Column(String(16), unique=True, default=gen_id)
    name = Column(String(128), index=True)
    location = Column(String(256))
    state = Column(String(64))
    district = Column(String(64))
    mine_type = Column(String(64))  # OpenCast, Underground
    status = Column(String(32), default="ACTIVE")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    area_hectares = Column(Float, default=0)
    established_year = Column(Integer, default=2000)
    production_capacity_mt = Column(Float, default=0)
    current_workforce = Column(Integer, default=0)
    contractors_count = Column(Integer, default=0)
    compliance_score = Column(Float, default=75.0)
    safety_score = Column(Float, default=75.0)
    environmental_score = Column(Float, default=75.0)
    inspection_score = Column(Float, default=75.0)
    ai_risk_score = Column(Float, default=50.0)
    risk_level = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    open_violations = Column(Integer, default=0)
    pending_actions = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    compliance_records = relationship("ComplianceRecord", back_populates="mine")
    inspections = relationship("Inspection", back_populates="mine")
    safety_observations = relationship("SafetyObservation", back_populates="mine")
    environmental_readings = relationship("EnvironmentalReading", back_populates="mine")
    contractors = relationship("Contractor", back_populates="mine")
    workers = relationship("Worker", back_populates="mine")
    production_records = relationship("ProductionRecord", back_populates="mine")
    grievances = relationship("Grievance", back_populates="mine")
    corrective_actions = relationship("CorrectiveAction", back_populates="mine")
    alerts = relationship("Alert", back_populates="mine")
    ai_insights = relationship("AIInsight", back_populates="mine")


class ComplianceRecord(Base):
    __tablename__ = "compliance_records"
    id = Column(Integer, primary_key=True, index=True)
    compliance_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    regulation = Column(String(256))
    category = Column(String(64))
    department = Column(String(64))
    due_date = Column(DateTime(timezone=True))
    status = Column(Enum(ComplianceStatus), default=ComplianceStatus.DUE_SOON)
    severity = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    evidence_uploaded = Column(Boolean, default=False)
    last_verification = Column(DateTime(timezone=True), nullable=True)
    assigned_officer = Column(String(128))
    description = Column(Text, nullable=True)
    ai_priority_score = Column(Float, default=50.0)
    ai_priority_reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    mine = relationship("Mine", back_populates="compliance_records")


class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    title = Column(String(256))
    inspection_type = Column(String(64))
    inspector_name = Column(String(128))
    scheduled_date = Column(DateTime(timezone=True))
    completed_date = Column(DateTime(timezone=True), nullable=True)
    status = Column(Enum(InspectionStatus), default=InspectionStatus.SCHEDULED)
    checklist_completed = Column(Integer, default=0)
    checklist_total = Column(Integer, default=0)
    findings_count = Column(Integer, default=0)
    critical_findings = Column(Integer, default=0)
    score = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="inspections")
    findings = relationship("InspectionFinding", back_populates="inspection")


class InspectionFinding(Base):
    __tablename__ = "inspection_findings"
    id = Column(Integer, primary_key=True, index=True)
    finding_id = Column(String(16), unique=True, default=gen_id)
    inspection_id = Column(Integer, ForeignKey("inspections.id"))
    description = Column(Text)
    severity = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    location = Column(String(256), nullable=True)
    regulation_violated = Column(String(256), nullable=True)
    action_required = Column(Text, nullable=True)
    resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    inspection = relationship("Inspection", back_populates="findings")


class SafetyObservation(Base):
    __tablename__ = "safety_observations"
    id = Column(Integer, primary_key=True, index=True)
    obs_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    observation_type = Column(String(64))  # Near Miss, Incident, Hazard, PPE, etc.
    zone = Column(String(128))
    description = Column(Text)
    severity = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    reported_by = Column(String(128))
    resolved = Column(Boolean, default=False)
    ai_hotspot_flag = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="safety_observations")


class EnvironmentalReading(Base):
    __tablename__ = "environmental_readings"
    id = Column(Integer, primary_key=True, index=True)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    parameter = Column(String(64))  # AQI, Dust, Noise, Water, Temp, Emissions
    value = Column(Float)
    unit = Column(String(32))
    threshold = Column(Float)
    is_anomaly = Column(Boolean, default=False)
    reading_time = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="environmental_readings")


class Contractor(Base):
    __tablename__ = "contractors"
    id = Column(Integer, primary_key=True, index=True)
    contractor_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    name = Column(String(256))
    contract_type = Column(String(128))
    contract_status = Column(String(32), default="ACTIVE")
    workforce_count = Column(Integer, default=0)
    safety_compliance = Column(Float, default=75.0)
    training_compliance = Column(Float, default=75.0)
    document_compliance = Column(Float, default=75.0)
    violations_count = Column(Integer, default=0)
    attendance_rate = Column(Float, default=85.0)
    performance_score = Column(Float, default=75.0)
    risk_score = Column(Float, default=50.0)
    risk_level = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    contract_start = Column(DateTime(timezone=True), nullable=True)
    contract_end = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="contractors")


class Worker(Base):
    __tablename__ = "workers"
    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    contractor_id = Column(Integer, ForeignKey("contractors.id"), nullable=True)
    name = Column(String(128))
    department = Column(String(64))
    designation = Column(String(64))
    shift = Column(String(32))
    training_completed = Column(Boolean, default=False)
    safety_cert_valid = Column(Boolean, default=True)
    attendance_rate = Column(Float, default=85.0)
    is_active = Column(Boolean, default=True)
    joined_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="workers")


class ProductionRecord(Base):
    __tablename__ = "production_records"
    id = Column(Integer, primary_key=True, index=True)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    date = Column(DateTime(timezone=True))
    actual_production_mt = Column(Float, default=0)
    target_production_mt = Column(Float, default=0)
    machine_utilization = Column(Float, default=0)
    downtime_hours = Column(Float, default=0)
    is_anomaly = Column(Boolean, default=False)
    deviation_pct = Column(Float, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="production_records")


class Grievance(Base):
    __tablename__ = "grievances"
    id = Column(Integer, primary_key=True, index=True)
    grievance_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    category = Column(String(64))
    priority = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    description = Column(Text)
    submitted_by = Column(String(128))
    status = Column(Enum(GrievanceStatus), default=GrievanceStatus.OPEN)
    assigned_officer = Column(String(128), nullable=True)
    sla_days = Column(Integer, default=7)
    resolution = Column(Text, nullable=True)
    ai_category = Column(String(64), nullable=True)
    ai_priority_reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    mine = relationship("Mine", back_populates="grievances")


class CorrectiveAction(Base):
    __tablename__ = "corrective_actions"
    id = Column(Integer, primary_key=True, index=True)
    action_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"))
    source_type = Column(String(64))  # inspection, compliance, safety, environmental
    source_id = Column(String(32), nullable=True)
    title = Column(String(256))
    description = Column(Text)
    ai_recommendation = Column(Text, nullable=True)
    assigned_to = Column(String(128))
    department = Column(String(64))
    deadline = Column(DateTime(timezone=True))
    status = Column(Enum(ActionStatus), default=ActionStatus.OPEN)
    priority = Column(Enum(RiskLevel), default=RiskLevel.MEDIUM)
    evidence_uploaded = Column(Boolean, default=False)
    verified_by = Column(String(128), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    mine = relationship("Mine", back_populates="corrective_actions")


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"), nullable=True)
    alert_type = Column(Enum(AlertType), default=AlertType.INFO)
    category = Column(String(64))
    title = Column(String(256))
    message = Column(Text)
    acknowledged = Column(Boolean, default=False)
    resolved = Column(Boolean, default=False)
    assigned_to = Column(String(128), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    mine = relationship("Mine", back_populates="alerts")


class AIInsight(Base):
    __tablename__ = "ai_insights"
    id = Column(Integer, primary_key=True, index=True)
    insight_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"), nullable=True)
    insight_type = Column(String(64))
    title = Column(String(256))
    summary = Column(Text)
    risk_score = Column(Float, nullable=True)
    confidence = Column(Float, nullable=True)
    contributing_factors = Column(JSON, nullable=True)
    recommended_action = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mine = relationship("Mine", back_populates="ai_insights")


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(128))
    entity_type = Column(String(64))
    entity_id = Column(String(64), nullable=True)
    previous_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    ip_address = Column(String(64), nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())


class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(String(16), unique=True, default=gen_id)
    mine_id = Column(Integer, ForeignKey("mines.id"), nullable=True)
    title = Column(String(256))
    doc_type = Column(String(64))
    filename = Column(String(256))
    file_path = Column(String(512))
    extracted_text = Column(Text, nullable=True)
    chunk_count = Column(Integer, default=0)
    indexed = Column(Boolean, default=False)
    uploaded_by = Column(String(128), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
