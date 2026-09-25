"""Analysis models — Clause, Obligation, TimelineEvent, RiskFinding, Citation."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, Integer, Float, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class Clause(Base):
    __tablename__ = "clauses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    section = Column(String, nullable=True)
    title = Column(String, nullable=True)
    text = Column(Text, nullable=False)
    page_number = Column(Integer, nullable=True)
    category = Column(String, nullable=True)  # payment, liability, termination, etc.
    plain_english = Column(Text, nullable=True)
    why_it_matters = Column(Text, nullable=True)
    what_to_check = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Obligation(Base):
    __tablename__ = "obligations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    party = Column(String, nullable=False)
    obligation = Column(Text, nullable=False)
    trigger = Column(String, nullable=True)
    deadline = Column(String, nullable=True)
    condition = Column(String, nullable=True)
    consequence = Column(String, nullable=True)
    source_section = Column(String, nullable=True)
    source_page = Column(Integer, nullable=True)
    source_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class TimelineEvent(Base):
    __tablename__ = "timeline_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    event_type = Column(String, nullable=False)  # effective, expiry, renewal, payment, notice, etc.
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    date_text = Column(String, nullable=True)  # original text from document
    sort_order = Column(Integer, default=0)
    source_section = Column(String, nullable=True)
    source_page = Column(Integer, nullable=True)
    source_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class RiskFinding(Base):
    __tablename__ = "risk_findings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    category = Column(String, nullable=False)  # LIABILITY, INDEMNIFICATION, IP, etc.
    severity = Column(String, nullable=False)  # high_attention, needs_review, potential_attention
    title = Column(String, nullable=False)
    rule_trigger = Column(String, nullable=True)
    explanation = Column(Text, nullable=True)
    evidence = Column(Text, nullable=True)
    potential_implication = Column(Text, nullable=True)
    recommended_question = Column(Text, nullable=True)
    confidence = Column(String, default="moderate")  # strong, moderate, limited
    source_section = Column(String, nullable=True)
    source_page = Column(Integer, nullable=True)
    source_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Inconsistency(Base):
    __tablename__ = "inconsistencies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    provision_a_section = Column(String, nullable=True)
    provision_a_text = Column(Text, nullable=True)
    provision_a_page = Column(Integer, nullable=True)
    provision_b_section = Column(String, nullable=True)
    provision_b_text = Column(Text, nullable=True)
    provision_b_page = Column(Integer, nullable=True)
    question = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Citation(Base):
    __tablename__ = "citations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False, index=True)
    chunk_id = Column(String, ForeignKey("document_chunks.id"), nullable=True)
    page = Column(Integer, nullable=True)
    section = Column(String, nullable=True)
    text = Column(Text, nullable=True)
    confidence = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
