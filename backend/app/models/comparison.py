"""Comparison models — Comparison, ComparisonChange."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey, JSON
from app.database import Base


class Comparison(Base):
    __tablename__ = "comparisons"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    document_a_id = Column(String, ForeignKey("documents.id"), nullable=False)
    document_b_id = Column(String, ForeignKey("documents.id"), nullable=False)
    summary = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending, processing, complete, error
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class ComparisonChange(Base):
    __tablename__ = "comparison_changes"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    comparison_id = Column(String, ForeignKey("comparisons.id"), nullable=False, index=True)
    change_type = Column(String, nullable=False)  # added, removed, modified
    category = Column(String, nullable=True)  # payment, liability, termination, etc.
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    old_text = Column(Text, nullable=True)
    new_text = Column(Text, nullable=True)
    source_a_section = Column(String, nullable=True)
    source_a_page = Column(Integer, nullable=True)
    source_b_section = Column(String, nullable=True)
    source_b_page = Column(Integer, nullable=True)
    severity = Column(String, default="info")  # info, attention, high_attention
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
