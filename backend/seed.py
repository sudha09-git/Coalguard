"""
Seed realistic Indian coal mine demo data.
"""
from sqlalchemy.orm import Session
from models import (
    User, Mine, ComplianceRecord, Inspection, InspectionFinding,
    SafetyObservation, EnvironmentalReading, Contractor, Worker,
    ProductionRecord, Grievance, CorrectiveAction, Alert, AIInsight,
    UserRole, RiskLevel, ComplianceStatus, InspectionStatus, ActionStatus, AlertType, GrievanceStatus
)
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
import random
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def random_date(days_back=30, days_forward=30):
    now = datetime.now(timezone.utc)
    offset = random.randint(-days_back, days_forward)
    return now + timedelta(days=offset)


def past_date(days_back):
    return datetime.now(timezone.utc) - timedelta(days=days_back)


def future_date(days_forward):
    return datetime.now(timezone.utc) + timedelta(days=days_forward)


MINES_DATA = [
    {
        "name": "Gevra Mine",
        "location": "Gevra, Korba, Chhattisgarh",
        "state": "Chhattisgarh", "district": "Korba",
        "mine_type": "OpenCast",
        "area_hectares": 4625.0, "established_year": 1976,
        "production_capacity_mt": 52.0, "current_workforce": 8420,
        "contractors_count": 18,
        "compliance_score": 64.2, "safety_score": 71.0,
        "environmental_score": 59.5, "inspection_score": 68.0,
        "ai_risk_score": 72.4, "risk_level": RiskLevel.HIGH,
        "open_violations": 12, "pending_actions": 8,
        "latitude": 22.2833, "longitude": 82.5167,
    },
    {
        "name": "Kusmunda Mine",
        "location": "Kusmunda, Korba, Chhattisgarh",
        "state": "Chhattisgarh", "district": "Korba",
        "mine_type": "OpenCast",
        "area_hectares": 2842.0, "established_year": 1980,
        "production_capacity_mt": 32.0, "current_workforce": 5620,
        "contractors_count": 12,
        "compliance_score": 78.6, "safety_score": 82.0,
        "environmental_score": 74.2, "inspection_score": 80.0,
        "ai_risk_score": 44.1, "risk_level": RiskLevel.MEDIUM,
        "open_violations": 5, "pending_actions": 3,
        "latitude": 22.2667, "longitude": 82.5833,
    },
    {
        "name": "Dipka Mine",
        "location": "Dipka, Korba, Chhattisgarh",
        "state": "Chhattisgarh", "district": "Korba",
        "mine_type": "OpenCast",
        "area_hectares": 1834.0, "established_year": 1983,
        "production_capacity_mt": 20.0, "current_workforce": 3850,
        "contractors_count": 9,
        "compliance_score": 85.3, "safety_score": 88.1,
        "environmental_score": 81.0, "inspection_score": 84.5,
        "ai_risk_score": 28.6, "risk_level": RiskLevel.LOW,
        "open_violations": 2, "pending_actions": 1,
        "latitude": 22.3833, "longitude": 82.6167,
    },
    {
        "name": "Singrauli Mine",
        "location": "Singrauli, Madhya Pradesh",
        "state": "Madhya Pradesh", "district": "Singrauli",
        "mine_type": "OpenCast",
        "area_hectares": 3280.0, "established_year": 1967,
        "production_capacity_mt": 28.0, "current_workforce": 7120,
        "contractors_count": 15,
        "compliance_score": 55.8, "safety_score": 62.3,
        "environmental_score": 50.1, "inspection_score": 58.0,
        "ai_risk_score": 81.2, "risk_level": RiskLevel.CRITICAL,
        "open_violations": 18, "pending_actions": 14,
        "latitude": 24.1167, "longitude": 82.6667,
    },
    {
        "name": "Talcher Mine",
        "location": "Talcher, Angul, Odisha",
        "state": "Odisha", "district": "Angul",
        "mine_type": "Underground",
        "area_hectares": 2156.0, "established_year": 1921,
        "production_capacity_mt": 15.0, "current_workforce": 4230,
        "contractors_count": 10,
        "compliance_score": 72.4, "safety_score": 76.8,
        "environmental_score": 68.2, "inspection_score": 73.0,
        "ai_risk_score": 52.3, "risk_level": RiskLevel.MEDIUM,
        "open_violations": 7, "pending_actions": 5,
        "latitude": 20.9500, "longitude": 85.2333,
    },
    {
        "name": "Manuguru Mine",
        "location": "Manuguru, Bhadradri Kothagudem, Telangana",
        "state": "Telangana", "district": "Bhadradri Kothagudem",
        "mine_type": "Underground",
        "area_hectares": 892.0, "established_year": 1977,
        "production_capacity_mt": 8.0, "current_workforce": 2450,
        "contractors_count": 6,
        "compliance_score": 91.2, "safety_score": 89.5,
        "environmental_score": 87.3, "inspection_score": 90.0,
        "ai_risk_score": 18.4, "risk_level": RiskLevel.LOW,
        "open_violations": 1, "pending_actions": 1,
        "latitude": 17.9833, "longitude": 80.5167,
    },
]

COMPLIANCE_REGULATIONS = [
    ("CMR 2017 — Reg 105: Roof Support Plan", "Mining Safety", "Safety Dept"),
    ("Environment Protection Act — Air Quality Monitoring", "Environment", "Environment Dept"),
    ("Mines Act 1952 — Section 40: Working Hours", "Labour", "HR Dept"),
    ("CMR 2017 — Reg 167: Electrical Equipment Safety", "Equipment", "Electrical Dept"),
    ("Factories Act 1948 — Schedule IV: Hazardous Process", "Statutory", "Legal Dept"),
    ("Fire Prevention Rules — Annual Fire Drill", "Fire Safety", "Safety Dept"),
    ("Explosives Act 1884 — Storage License Renewal", "Explosives", "Operations Dept"),
    ("Water Pollution Control Act — Discharge Standards", "Water", "Environment Dept"),
    ("CPCB Noise Standards — Occupational Exposure", "Pollution", "Environment Dept"),
    ("Coal Mine Production Reporting — Monthly Return", "Production", "Operations Dept"),
    ("DGMS Circular 2023 — Gas Testing Frequency", "Mining Safety", "Safety Dept"),
    ("OHSAS 18001 — PPE Compliance Audit", "Mining Safety", "Safety Dept"),
    ("Forest Conservation Act — Compliance Certificate", "Statutory", "Legal Dept"),
    ("PESO License — Storage Certificate", "Explosives", "Operations Dept"),
    ("CMR 2017 — Reg 156: Ventilation Standards", "Mining Safety", "Operations Dept"),
]

CONTRACTORS_DATA = [
    ("Deepak Construction Ltd", "Drilling & Blasting"),
    ("Ramesh Mining Services", "Overburden Removal"),
    ("Sharma Transport Co", "Coal Transportation"),
    ("National Mining Corp", "Equipment Maintenance"),
    ("Vinayak Contractors", "Civil Works"),
    ("Bharat Heavy Earthmovers", "Excavation"),
    ("United Safety Services", "Safety & Security"),
    ("Green Earth Solutions", "Environmental Services"),
]

DEPARTMENTS = ["Mining", "Safety", "Environment", "HR", "Legal", "Operations", "Electrical", "Mechanical"]
DESIGNATIONS = ["Mining Engineer", "Safety Officer", "Shift Manager", "Operator", "Technician", "Supervisor", "Helper", "Electrician"]
SHIFTS = ["Day", "Afternoon", "Night"]
ZONES = ["Haul Road Zone A", "Haul Road Zone B", "Excavation Zone C", "Pump House", "Workshop Area", "Conveyor Belt Zone", "Blasting Zone", "Entry Gate"]
SAFETY_TYPES = ["Near Miss", "Incident", "Hazard", "PPE Violation", "Safety Observation", "Equipment Defect"]
ENV_PARAMS = [
    ("AQI", 200, "µg/m³", 100),
    ("Dust", 150, "mg/m³", 100),
    ("Noise", 85, "dB", 75),
    ("Water Quality", 100, "TDS ppm", 500),
    ("Emissions", 200, "ppm", 150),
    ("Temperature", 45, "°C", 40),
    ("Groundwater", 100, "mg/L", 200),
]
GRIEVANCE_CATEGORIES = ["Safety", "Environment", "Labour", "Contractor", "Infrastructure", "Payment", "Other"]
OFFICERS = ["Rajesh Sharma", "Priya Singh", "Anil Kumar", "Deepa Verma", "Suresh Patel", "Kavita Rao", "Mohan Das", "Sunita Nair"]


def seed_database(db: Session):
    """Seed database with realistic demo data."""
    print("Seeding CoalGuard AI database...")

    # Users
    _seed_users(db)

    # Mines
    mines = _seed_mines(db)

    for mine in mines:
        _seed_compliance(db, mine)
        _seed_inspections(db, mine)
        _seed_safety(db, mine)
        _seed_environment(db, mine)
        _seed_contractors(db, mine)
        _seed_workers(db, mine)
        _seed_production(db, mine)
        _seed_grievances(db, mine)
        _seed_corrective_actions(db, mine)
        _seed_alerts(db, mine)
        _seed_ai_insights(db, mine)

    db.commit()
    print("Database seeded successfully!")


def _seed_users(db: Session):
    if db.query(User).count() > 0:
        return
    users = [
        User(username="admin", email="admin@coalguard.ai", full_name="System Administrator",
             hashed_password=pwd_context.hash("admin123"), role=UserRole.SUPER_ADMIN, is_active=True),
        User(username="manager", email="manager@coalguard.ai", full_name="Mine Manager",
             hashed_password=pwd_context.hash("manager123"), role=UserRole.MANAGER, is_active=True),
        User(username="inspector", email="inspector@coalguard.ai", full_name="Senior Inspector",
             hashed_password=pwd_context.hash("inspector123"), role=UserRole.INSPECTOR, is_active=True),
        User(username="safety", email="safety@coalguard.ai", full_name="Safety Officer",
             hashed_password=pwd_context.hash("safety123"), role=UserRole.SAFETY_OFFICER, is_active=True),
        User(username="enviro", email="enviro@coalguard.ai", full_name="Environment Officer",
             hashed_password=pwd_context.hash("enviro123"), role=UserRole.ENVIRONMENT_OFFICER, is_active=True),
        User(username="viewer", email="viewer@coalguard.ai", full_name="Read Only Viewer",
             hashed_password=pwd_context.hash("viewer123"), role=UserRole.VIEWER, is_active=True),
    ]
    db.add_all(users)
    db.flush()


def _seed_mines(db: Session):
    if db.query(Mine).count() > 0:
        return db.query(Mine).all()
    mines = []
    for data in MINES_DATA:
        m = Mine(**data)
        db.add(m)
        db.flush()
        mines.append(m)
    return mines


def _seed_compliance(db: Session, mine: Mine):
    severities = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL]
    statuses = [ComplianceStatus.COMPLIANT, ComplianceStatus.DUE_SOON, ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL]
    weights = {
        RiskLevel.CRITICAL: [0.1, 0.1, 0.4, 0.4],
        RiskLevel.HIGH: [0.1, 0.2, 0.4, 0.3],
        RiskLevel.MEDIUM: [0.3, 0.3, 0.3, 0.1],
        RiskLevel.LOW: [0.6, 0.3, 0.1, 0.0],
    }

    for reg, cat, dept in COMPLIANCE_REGULATIONS:
        status_weights = weights[mine.risk_level]
        status = random.choices(statuses, weights=status_weights)[0]
        severity = random.choice(severities[:3] if mine.risk_level == RiskLevel.LOW else severities)

        due_delta = -random.randint(1, 30) if status in [ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL] else random.randint(1, 45)
        evidence = status == ComplianceStatus.COMPLIANT or random.random() > 0.4

        priority = random.uniform(40, 95)
        reasons = []
        if status == ComplianceStatus.OVERDUE:
            reasons.append("overdue evidence")
            priority += 20
        if status == ComplianceStatus.CRITICAL:
            reasons.append("critical regulatory importance")
            priority += 25
        if not evidence:
            reasons.append("missing evidence upload")
            priority += 10

        r = ComplianceRecord(
            mine_id=mine.id,
            regulation=reg,
            category=cat,
            department=dept,
            due_date=datetime.now(timezone.utc) + timedelta(days=due_delta),
            status=status,
            severity=severity,
            evidence_uploaded=evidence,
            last_verification=past_date(random.randint(10, 90)) if evidence else None,
            assigned_officer=random.choice(OFFICERS),
            description=f"Regulatory requirement under {cat} category for {mine.name}.",
            ai_priority_score=min(100, priority),
            ai_priority_reason=("High regulatory importance + " + " + ".join(reasons)) if reasons else "Regular compliance tracking.",
        )
        db.add(r)


def _seed_inspections(db: Session, mine: Mine):
    inspection_types = ["Statutory Safety", "Environmental", "Equipment", "Electrical", "Mining Operations", "Fire Safety"]
    for i in range(random.randint(4, 8)):
        scheduled = random_date(60, 30)
        is_completed = scheduled < datetime.now(timezone.utc) and random.random() > 0.3
        status = InspectionStatus.COMPLETED if is_completed else InspectionStatus.SCHEDULED
        checklist_total = random.randint(20, 40)
        checklist_done = checklist_total if is_completed else random.randint(0, checklist_total)
        findings = random.randint(0, 8) if is_completed else 0
        critical = random.randint(0, min(3, findings))

        insp = Inspection(
            mine_id=mine.id,
            title=f"{random.choice(inspection_types)} Inspection — {mine.name}",
            inspection_type=random.choice(inspection_types),
            inspector_name=random.choice(OFFICERS),
            scheduled_date=scheduled,
            completed_date=scheduled + timedelta(days=1) if is_completed else None,
            status=status,
            checklist_completed=checklist_done,
            checklist_total=checklist_total,
            findings_count=findings,
            critical_findings=critical,
            score=random.uniform(60, 95) if is_completed else None,
            notes=f"Routine inspection at {mine.name}." if is_completed else None,
        )
        db.add(insp)
        db.flush()

        if is_completed and findings > 0:
            for _ in range(findings):
                sev = random.choice([RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL])
                finding = InspectionFinding(
                    inspection_id=insp.id,
                    description=random.choice([
                        "Roof support inadequate in sector 3B.",
                        "PPE non-compliance observed in 8 workers.",
                        "Fire extinguisher expired in pump house.",
                        "Electrical panel cover missing — Zone C.",
                        "Dust suppression system inactive.",
                        "Gas monitoring sensor malfunction.",
                        "Emergency escape route blocked.",
                        "Worker training certification overdue.",
                    ]),
                    severity=sev,
                    location=random.choice(ZONES),
                    regulation_violated=random.choice(COMPLIANCE_REGULATIONS)[0],
                    action_required="Immediate corrective action required.",
                    resolved=random.random() > 0.5,
                )
                db.add(finding)


def _seed_safety(db: Session, mine: Mine):
    for i in range(random.randint(8, 20)):
        sev_weights = {
            RiskLevel.CRITICAL: [0.1, 0.2, 0.4, 0.3],
            RiskLevel.HIGH: [0.15, 0.3, 0.35, 0.2],
            RiskLevel.MEDIUM: [0.3, 0.4, 0.2, 0.1],
            RiskLevel.LOW: [0.6, 0.3, 0.1, 0.0],
        }
        sev = random.choices(
            [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL],
            weights=sev_weights[mine.risk_level]
        )[0]

        zone = random.choice(ZONES)
        hotspot_zones = ["Haul Road Zone B", "Blasting Zone"]

        obs = SafetyObservation(
            mine_id=mine.id,
            observation_type=random.choice(SAFETY_TYPES),
            zone=zone,
            description=f"Safety observation recorded in {zone} at {mine.name}.",
            severity=sev,
            reported_by=random.choice(OFFICERS),
            resolved=random.random() > 0.4,
            ai_hotspot_flag=zone in hotspot_zones and i < 3,
        )
        db.add(obs)


def _seed_environment(db: Session, mine: Mine):
    anomaly_probability = {
        RiskLevel.CRITICAL: 0.5, RiskLevel.HIGH: 0.35,
        RiskLevel.MEDIUM: 0.2, RiskLevel.LOW: 0.05
    }
    prob = anomaly_probability[mine.risk_level]

    for param, max_val, unit, threshold in ENV_PARAMS:
        for day in range(30):
            is_anomaly = random.random() < prob
            if is_anomaly:
                value = threshold * random.uniform(1.05, 1.5)
            else:
                value = threshold * random.uniform(0.3, 0.9)

            r = EnvironmentalReading(
                mine_id=mine.id,
                parameter=param,
                value=round(value, 2),
                unit=unit,
                threshold=threshold,
                is_anomaly=is_anomaly,
                reading_time=past_date(day),
            )
            db.add(r)


def _seed_contractors(db: Session, mine: Mine):
    contractor_count = min(mine.contractors_count, len(CONTRACTORS_DATA))
    selected = random.sample(CONTRACTORS_DATA, contractor_count)

    risk_profiles = {
        RiskLevel.CRITICAL: {"safety": (30, 60), "training": (30, 65), "violations": (3, 10)},
        RiskLevel.HIGH: {"safety": (50, 75), "training": (45, 70), "violations": (1, 5)},
        RiskLevel.MEDIUM: {"safety": (65, 85), "training": (60, 80), "violations": (0, 3)},
        RiskLevel.LOW: {"safety": (80, 98), "training": (75, 95), "violations": (0, 1)},
    }
    profile = risk_profiles[mine.risk_level]

    for name, ctype in selected:
        safety_c = random.uniform(*profile["safety"])
        training_c = random.uniform(*profile["training"])
        violations = random.randint(*profile["violations"])

        risk_score = 100 - (safety_c * 0.4 + training_c * 0.3 + max(0, 100 - violations * 10) * 0.3)

        c = Contractor(
            mine_id=mine.id,
            name=name,
            contract_type=ctype,
            contract_status=random.choice(["ACTIVE", "ACTIVE", "ACTIVE", "EXPIRING_SOON"]),
            workforce_count=random.randint(50, 350),
            safety_compliance=round(safety_c, 1),
            training_compliance=round(training_c, 1),
            document_compliance=round(random.uniform(60, 95), 1),
            violations_count=violations,
            attendance_rate=round(random.uniform(70, 95), 1),
            performance_score=round(random.uniform(55, 92), 1),
            risk_score=round(min(100, max(0, risk_score)), 1),
            risk_level=RiskLevel.HIGH if violations > 3 else (RiskLevel.MEDIUM if violations > 1 else RiskLevel.LOW),
            contract_start=past_date(365),
            contract_end=future_date(random.randint(30, 365)),
        )
        db.add(c)


def _seed_workers(db: Session, mine: Mine):
    for i in range(min(50, mine.current_workforce // 100)):
        w = Worker(
            mine_id=mine.id,
            name=f"Worker-{mine.mine_id[:4]}-{i+1:03d}",
            department=random.choice(DEPARTMENTS),
            designation=random.choice(DESIGNATIONS),
            shift=random.choice(SHIFTS),
            training_completed=random.random() > 0.15,
            safety_cert_valid=random.random() > 0.1,
            attendance_rate=round(random.uniform(72, 98), 1),
            is_active=True,
            joined_date=past_date(random.randint(30, 2000)),
        )
        db.add(w)


def _seed_production(db: Session, mine: Mine):
    base_target = mine.production_capacity_mt * 1000 / 365  # daily MT
    for day in range(60):
        deviation = random.uniform(-0.2, 0.15)
        actual = base_target * (1 + deviation)
        is_anomaly = abs(deviation) > 0.12

        p = ProductionRecord(
            mine_id=mine.id,
            date=past_date(day),
            actual_production_mt=round(actual, 2),
            target_production_mt=round(base_target, 2),
            machine_utilization=round(random.uniform(65, 95), 1),
            downtime_hours=round(random.uniform(0, 6), 1),
            is_anomaly=is_anomaly,
            deviation_pct=round(deviation * 100, 1),
        )
        db.add(p)


def _seed_grievances(db: Session, mine: Mine):
    for i in range(random.randint(3, 8)):
        status = random.choice([GrievanceStatus.OPEN, GrievanceStatus.IN_PROGRESS, GrievanceStatus.RESOLVED])
        g = Grievance(
            mine_id=mine.id,
            category=random.choice(GRIEVANCE_CATEGORIES),
            priority=random.choice([RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH]),
            description=f"Worker grievance regarding working conditions at {mine.name}.",
            submitted_by=f"Worker-{random.randint(100,999)}",
            status=status,
            assigned_officer=random.choice(OFFICERS),
            sla_days=random.choice([3, 7, 14]),
            ai_category=random.choice(GRIEVANCE_CATEGORIES),
            created_at=past_date(random.randint(1, 60)),
            resolved_at=past_date(random.randint(1, 10)) if status == GrievanceStatus.RESOLVED else None,
        )
        db.add(g)


def _seed_corrective_actions(db: Session, mine: Mine):
    titles = [
        "Repair roof support in Sector 3B",
        "Conduct emergency fire drill",
        "Replace expired PPE inventory",
        "Calibrate dust monitoring sensors",
        "Update worker safety certifications",
        "Fix electrical panel in Zone C",
        "Renew PESO explosives license",
        "Submit overdue environmental report",
        "Investigate production anomaly",
        "Contractor safety training session",
    ]
    source_types = ["inspection", "compliance", "safety", "environmental"]

    for i in range(random.randint(3, 8)):
        is_overdue = mine.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL] and i < 3
        deadline = past_date(random.randint(1, 15)) if is_overdue else future_date(random.randint(5, 30))
        status = ActionStatus.OVERDUE if is_overdue else random.choice([ActionStatus.OPEN, ActionStatus.IN_PROGRESS, ActionStatus.COMPLETED])

        a = CorrectiveAction(
            mine_id=mine.id,
            source_type=random.choice(source_types),
            title=random.choice(titles),
            description=f"Corrective action required at {mine.name} based on recent findings.",
            ai_recommendation=f"AI recommends: Prioritize this action and assign to department head. Estimated resolution: 48-72 hours.",
            assigned_to=random.choice(OFFICERS),
            department=random.choice(DEPARTMENTS),
            deadline=deadline,
            status=status,
            priority=random.choice([RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL]),
            evidence_uploaded=status == ActionStatus.COMPLETED,
        )
        db.add(a)


def _seed_alerts(db: Session, mine: Mine):
    alert_data = [
        (AlertType.CRITICAL, "Compliance", f"Critical compliance deadline missed at {mine.name}"),
        (AlertType.HIGH, "Environmental", f"Environmental anomaly detected at {mine.name}"),
        (AlertType.HIGH, "Safety", f"Safety hotspot identified — {mine.name}"),
        (AlertType.MEDIUM, "Production", f"Production deviation detected at {mine.name}"),
        (AlertType.INFO, "Inspection", f"Inspection scheduled for {mine.name}"),
    ]
    count = 2 if mine.risk_level == RiskLevel.LOW else (3 if mine.risk_level == RiskLevel.MEDIUM else 5)
    for alert_type, cat, title in alert_data[:count]:
        a = Alert(
            mine_id=mine.id,
            alert_type=alert_type,
            category=cat,
            title=title,
            message=f"{title}. Review and take corrective action.",
            acknowledged=random.random() > 0.5,
            resolved=False,
            assigned_to=random.choice(OFFICERS) if random.random() > 0.5 else None,
        )
        db.add(a)


def _seed_ai_insights(db: Session, mine: Mine):
    insights = [
        AIInsight(
            mine_id=mine.id,
            insight_type="Risk Analysis",
            title=f"AI Governance Risk Assessment — {mine.name}",
            summary=f"AI Risk Estimate for {mine.name}: Score {mine.ai_risk_score}/100. Risk Level: {mine.risk_level}. {mine.open_violations} open violations detected.",
            risk_score=mine.ai_risk_score,
            confidence=0.82,
            contributing_factors=[
                f"{mine.open_violations} open violation(s)",
                f"Compliance score: {mine.compliance_score}%",
                f"Environmental score: {mine.environmental_score}%",
            ],
            recommended_action=f"Prioritize closure of {mine.pending_actions} pending corrective action(s). Review environmental compliance.",
        ),
        AIInsight(
            mine_id=mine.id,
            insight_type="Predictive",
            title=f"Compliance Risk Forecast — {mine.name}",
            summary=f"Predicted escalation risk based on current compliance trends. Environmental and statutory areas show elevated risk.",
            risk_score=min(95, mine.ai_risk_score + 10),
            confidence=0.74,
            contributing_factors=[
                "Historical overdue pattern detected",
                "Environmental readings trending upward",
                "Evidence uploads delayed",
            ],
            recommended_action="Schedule proactive compliance review within 5 days.",
        ),
    ]
    for ins in insights:
        db.add(ins)
