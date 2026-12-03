"""
Knowledge Assistant — RAG-based Q&A using structured mine data.
Uses IBM Granite model if configured, otherwise falls back to rule-based responses.
All responses clearly cite data sources.
"""
from sqlalchemy.orm import Session
from models import Mine, ComplianceRecord, Inspection, SafetyObservation, Alert, CorrectiveAction, ComplianceStatus, ActionStatus, RiskLevel
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
import os
import json


SYSTEM_CONTEXT = """You are CoalGuard AI's Regulatory Knowledge Assistant.
You help mine governance officers understand compliance status, risks, and regulatory requirements.
Only answer based on provided context. Never fabricate regulatory information.
Always cite the data source for each claim."""


def _get_mine_context(db: Session, mine_id: Optional[int]) -> str:
    """Build a text context summary from database for RAG."""
    lines = []

    if mine_id:
        mine = db.query(Mine).filter(Mine.id == mine_id).first()
        if mine:
            lines.append(f"MINE: {mine.name} | Location: {mine.location} | Type: {mine.mine_type}")
            lines.append(f"Compliance Score: {mine.compliance_score}% | Safety Score: {mine.safety_score}%")
            lines.append(f"AI Risk Score: {mine.ai_risk_score}/100 | Risk Level: {mine.risk_level}")
            lines.append(f"Open Violations: {mine.open_violations} | Pending Actions: {mine.pending_actions}")

        # Compliance records
        records = db.query(ComplianceRecord).filter(ComplianceRecord.mine_id == mine_id).all()
        overdue = [r for r in records if r.status in [ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL]]
        if overdue:
            lines.append(f"\nOVERDUE COMPLIANCE RECORDS ({len(overdue)}):")
            for r in overdue[:5]:
                lines.append(f"  - [{r.status}] {r.regulation} | Category: {r.category} | Officer: {r.assigned_officer}")

        # Inspections
        inspections = db.query(Inspection).filter(Inspection.mine_id == mine_id).order_by(Inspection.scheduled_date.desc()).limit(3).all()
        if inspections:
            lines.append(f"\nRECENT INSPECTIONS:")
            for i in inspections:
                lines.append(f"  - {i.title} | Status: {i.status} | Findings: {i.findings_count} (Critical: {i.critical_findings})")

        # Safety
        safety_obs = db.query(SafetyObservation).filter(
            SafetyObservation.mine_id == mine_id,
            SafetyObservation.resolved == False
        ).count()
        if safety_obs > 0:
            lines.append(f"\nUNRESOLVED SAFETY OBSERVATIONS: {safety_obs}")

        # Corrective actions
        now = datetime.now(timezone.utc)
        actions = db.query(CorrectiveAction).filter(CorrectiveAction.mine_id == mine_id).all()
        overdue_actions = [
            a for a in actions
            if a.status in [ActionStatus.OPEN, ActionStatus.IN_PROGRESS]
            and a.deadline < now
        ]
        if overdue_actions:
            lines.append(f"\nOVERDUE CORRECTIVE ACTIONS ({len(overdue_actions)}):")
            for a in overdue_actions[:4]:
                lines.append(f"  - {a.title} | Assigned: {a.assigned_to} | Deadline: {a.deadline.strftime('%Y-%m-%d')}")
    else:
        # Organization-wide context
        mines = db.query(Mine).all()
        lines.append(f"ORGANIZATION: {len(mines)} mines registered.")
        high_risk = [m for m in mines if m.risk_level in [RiskLevel.HIGH, RiskLevel.CRITICAL]]
        if high_risk:
            lines.append(f"HIGH RISK MINES: {', '.join(m.name for m in high_risk)}")

        now = datetime.now(timezone.utc)
        overdue_actions = db.query(CorrectiveAction).filter(
            CorrectiveAction.deadline < now,
            CorrectiveAction.status.in_([ActionStatus.OPEN, ActionStatus.IN_PROGRESS])
        ).count()
        if overdue_actions:
            lines.append(f"TOTAL OVERDUE CORRECTIVE ACTIONS: {overdue_actions}")

    return "\n".join(lines)


def _rule_based_answer(question: str, db: Session, mine_id: Optional[int]) -> Dict[str, Any]:
    """Rule-based knowledge assistant fallback when IBM API is not configured."""
    q = question.lower()
    sources = []
    answer_parts = []
    confidence = 0.75

    # Query database for context
    if mine_id:
        mine = db.query(Mine).filter(Mine.id == mine_id).first()
        mine_name = mine.name if mine else "the selected mine"
    else:
        mine_name = "all mines"

    if any(word in q for word in ["pending", "overdue", "due", "compliance action"]):
        if mine_id:
            records = db.query(ComplianceRecord).filter(
                ComplianceRecord.mine_id == mine_id,
                ComplianceRecord.status.in_([ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL, ComplianceStatus.DUE_SOON])
            ).all()
            if records:
                answer_parts.append(f"There are {len(records)} pending/overdue compliance items for {mine_name}:")
                for r in records[:5]:
                    answer_parts.append(f"• [{r.status}] {r.regulation} — assigned to {r.assigned_officer}")
                sources = [f"Compliance Records DB — {len(records)} records"]
            else:
                answer_parts.append(f"No pending compliance actions found for {mine_name}.")
        else:
            total = db.query(ComplianceRecord).filter(
                ComplianceRecord.status.in_([ComplianceStatus.OVERDUE, ComplianceStatus.CRITICAL])
            ).count()
            answer_parts.append(f"Organization-wide: {total} overdue or critical compliance items.")
            sources = ["Compliance Records DB"]

    elif any(word in q for word in ["risk", "why", "high risk", "score"]):
        if mine_id:
            mine = db.query(Mine).filter(Mine.id == mine_id).first()
            if mine:
                answer_parts.append(f"{mine.name} has an AI Risk Score of {mine.ai_risk_score}/100 (Risk Level: {mine.risk_level}).")
                answer_parts.append(f"Compliance Score: {mine.compliance_score}% | Safety Score: {mine.safety_score}% | Environmental Score: {mine.environmental_score}%")
                answer_parts.append(f"Open Violations: {mine.open_violations} | Pending Actions: {mine.pending_actions}")
                sources = [f"Mine Intelligence DB — {mine.name}", "AI Risk Engine"]
        else:
            mines = db.query(Mine).filter(Mine.risk_level.in_(["HIGH", "CRITICAL"])).all()
            if mines:
                answer_parts.append(f"{len(mines)} mine(s) are currently HIGH or CRITICAL risk:")
                for m in mines:
                    answer_parts.append(f"• {m.name}: Risk Score {m.ai_risk_score}/100 ({m.risk_level})")
                sources = ["Mine Intelligence DB", "AI Risk Engine"]

    elif any(word in q for word in ["inspection", "audit", "overdue inspection"]):
        if mine_id:
            inspections = db.query(Inspection).filter(Inspection.mine_id == mine_id).order_by(Inspection.scheduled_date.desc()).limit(5).all()
            if inspections:
                answer_parts.append(f"Recent inspections for {mine_name}:")
                for i in inspections:
                    answer_parts.append(f"• {i.title} | {i.status} | Findings: {i.findings_count} | Critical: {i.critical_findings}")
                sources = ["Inspection Records DB"]
        else:
            from models import InspectionStatus
            scheduled = db.query(Inspection).filter(Inspection.status == InspectionStatus.SCHEDULED).count()
            answer_parts.append(f"Organization-wide: {scheduled} inspection(s) currently scheduled.")
            sources = ["Inspection Records DB"]

    elif any(word in q for word in ["evidence", "document", "upload"]):
        if mine_id:
            records = db.query(ComplianceRecord).filter(
                ComplianceRecord.mine_id == mine_id,
                ComplianceRecord.evidence_uploaded == False
            ).all()
            if records:
                answer_parts.append(f"{len(records)} compliance item(s) in {mine_name} are missing evidence uploads:")
                for r in records[:5]:
                    answer_parts.append(f"• {r.regulation} — Category: {r.category}")
                sources = ["Compliance Records DB", "Document Management System"]
            else:
                answer_parts.append(f"All compliance items in {mine_name} have evidence uploaded.")

    elif any(word in q for word in ["safety", "incident", "near miss", "hazard"]):
        if mine_id:
            obs = db.query(SafetyObservation).filter(
                SafetyObservation.mine_id == mine_id,
                SafetyObservation.resolved == False
            ).all()
            answer_parts.append(f"{len(obs)} unresolved safety observation(s) in {mine_name}.")
            hotspots = [o for o in obs if o.ai_hotspot_flag]
            if hotspots:
                answer_parts.append(f"AI-detected hotspot zones: {set(o.zone for o in hotspots)}")
            sources = ["Safety Observations DB", "AI Safety Hotspot Engine"]

    elif any(word in q for word in ["corrective", "action", "overdue action"]):
        now = datetime.now(timezone.utc)
        query = db.query(CorrectiveAction)
        if mine_id:
            query = query.filter(CorrectiveAction.mine_id == mine_id)
        overdue = query.filter(
            CorrectiveAction.deadline < now,
            CorrectiveAction.status.in_([ActionStatus.OPEN, ActionStatus.IN_PROGRESS])
        ).all()
        if overdue:
            answer_parts.append(f"{len(overdue)} corrective action(s) are overdue:")
            for a in overdue[:5]:
                answer_parts.append(f"• {a.title} | Assigned: {a.assigned_to} | Due: {a.deadline.strftime('%Y-%m-%d')}")
            sources = ["Corrective Actions DB"]

    if not answer_parts:
        answer_parts = [
            "I found relevant governance data in the system.",
            "Please use specific queries like:",
            "• 'What compliance actions are pending for [Mine Name]?'",
            "• 'Why is [Mine Name] high risk?'",
            "• 'Which inspections are overdue?'",
            "• 'What evidence is required for compliance item [ID]?'",
        ]
        confidence = 0.4
        sources = ["CoalGuard AI Knowledge Base"]

    return {
        "answer": "\n".join(answer_parts),
        "sources": sources if sources else ["CoalGuard AI Internal Data"],
        "confidence": confidence,
        "relevant_data": {"mine_id": mine_id, "context": "rule_based"},
    }


async def query_knowledge_assistant(question: str, db: Session, mine_id: Optional[int] = None) -> Dict[str, Any]:
    """
    Main knowledge assistant entry point.
    Attempts IBM Granite if configured; falls back to rule-based.
    """
    from config import settings

    if settings.IBM_CLOUD_API_KEY:
        try:
            return await _query_ibm_granite(question, db, mine_id, settings)
        except Exception as e:
            pass  # Fall through to rule-based

    return _rule_based_answer(question, db, mine_id)


async def _query_ibm_granite(question: str, db: Session, mine_id: Optional[int], settings) -> Dict[str, Any]:
    """Query IBM Granite model via watsonx API."""
    try:
        import httpx

        context = _get_mine_context(db, mine_id)
        prompt = f"""{SYSTEM_CONTEXT}

GOVERNANCE DATA CONTEXT:
{context}

USER QUESTION: {question}

Provide a clear, factual answer based only on the context above. 
Cite which data source each piece of information comes from.
ANSWER:"""

        auth_url = f"https://iam.cloud.ibm.com/identity/token"
        async with httpx.AsyncClient(timeout=30) as client:
            token_resp = await client.post(auth_url, data={
                "grant_type": "urn:ibm:params:oauth:grant-type:apikey",
                "apikey": settings.IBM_CLOUD_API_KEY
            })
            token = token_resp.json()["access_token"]

            watsonx_url = f"https://{settings.IBM_REGION}.ml.cloud.ibm.com/ml/v1/text/generation?version=2023-05-29"
            payload = {
                "model_id": settings.IBM_GRANITE_MODEL,
                "input": prompt,
                "parameters": {
                    "max_new_tokens": 500,
                    "temperature": 0.1,
                    "stop_sequences": ["\n\n\n"],
                },
                "project_id": settings.IBM_PROJECT_ID,
            }
            resp = await client.post(watsonx_url, json=payload, headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            })
            result = resp.json()
            generated = result["results"][0]["generated_text"].strip()

            return {
                "answer": generated,
                "sources": ["IBM Granite via watsonx", "CoalGuard AI Database"],
                "confidence": 0.88,
                "relevant_data": {"model": settings.IBM_GRANITE_MODEL, "mine_id": mine_id},
            }
    except Exception as e:
        raise RuntimeError(f"IBM Granite query failed: {e}")
