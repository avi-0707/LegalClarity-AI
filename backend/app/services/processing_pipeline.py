"""Document processing pipeline — orchestrates parse → chunk → analyze → store."""

import uuid
import logging
from pathlib import Path

from sqlalchemy.orm import Session

from app.models.document import Document, DocumentPage, DocumentChunk
from app.models.analysis import (
    Clause, Obligation, TimelineEvent, RiskFinding, Inconsistency
)
from app.models.checklist import ChecklistItem
from app.services.parser_service import parse_document
from app.services.chunking_service import chunk_document
from app.services.risk_engine import detect_risks, detect_inconsistencies
from app.ai.mock_provider import get_mock_analysis_data
from app.config import settings

logger = logging.getLogger(__name__)


def process_document(document_id: str, db: Session) -> None:
    """
    Full document processing pipeline.
    
    1. Parse document (PDF/DOCX/TXT)
    2. Store pages
    3. Chunk text
    4. Store chunks
    5. Run deterministic analysis
    6. Store findings
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        logger.error(f"Document {document_id} not found")
        return

    try:
        doc.status = "processing"
        db.commit()

        file_path = Path(doc.storage_path)
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        # Step 1: Parse
        logger.info(f"Parsing document {document_id}")
        parsed = parse_document(file_path, doc.mime_type)

        # Step 2: Store pages
        for page in parsed.pages:
            db_page = DocumentPage(
                id=str(uuid.uuid4()),
                document_id=document_id,
                page_number=page.page_number,
                text=page.text,
                headings=page.headings,
            )
            db.add(db_page)

        # Step 3: Chunk
        logger.info(f"Chunking document {document_id}")
        chunks = chunk_document(parsed)

        # Step 4: Store chunks
        for chunk in chunks:
            db_chunk = DocumentChunk(
                id=chunk.id,
                document_id=document_id,
                page_number=chunk.page_number,
                section=chunk.section,
                subsection=chunk.subsection,
                text=chunk.text,
                chunk_index=chunk.chunk_index,
                metadata_json=chunk.metadata,
            )
            db.add(db_chunk)

        # Step 5: Run analysis
        logger.info(f"Analyzing document {document_id}")

        if settings.use_mock_ai:
            # Use mock analysis data
            mock_data = get_mock_analysis_data()
            _store_mock_analysis(document_id, mock_data, db)
        else:
            # Run deterministic analysis
            pages_data = [{"page_number": p.page_number, "text": p.text} for p in parsed.pages]
            risk_findings = detect_risks(parsed.full_text, pages_data)
            inconsistencies = detect_inconsistencies(parsed.full_text, pages_data)

            for rf in risk_findings:
                db_risk = RiskFinding(
                    document_id=document_id,
                    category=rf.category,
                    severity=rf.severity,
                    title=rf.title,
                    rule_trigger=rf.rule_trigger,
                    explanation=rf.potential_implication,
                    evidence=rf.evidence,
                    potential_implication=rf.potential_implication,
                    recommended_question=rf.recommended_question,
                    confidence=rf.confidence,
                    source_section=rf.source_section,
                    source_page=rf.source_page,
                    source_text=rf.evidence,
                )
                db.add(db_risk)

            for ic in inconsistencies:
                db_inc = Inconsistency(
                    document_id=document_id,
                    title=ic["title"],
                    description=ic["description"],
                    provision_a_section=ic["details"][0]["section"] if ic.get("details") else None,
                    provision_a_text=ic["details"][0]["text"] if ic.get("details") else None,
                    provision_a_page=ic["details"][0]["page"] if ic.get("details") else None,
                    provision_b_section=ic["details"][1]["section"] if ic.get("details") and len(ic["details"]) > 1 else None,
                    provision_b_text=ic["details"][1]["text"] if ic.get("details") and len(ic["details"]) > 1 else None,
                    provision_b_page=ic["details"][1]["page"] if ic.get("details") and len(ic["details"]) > 1 else None,
                    question=ic.get("question"),
                )
                db.add(db_inc)

        # Update document metadata
        doc.document_type = "Independent Contractor Agreement" if settings.use_mock_ai else None
        doc.metadata_json = parsed.metadata if parsed.metadata else {}
        doc.status = "analyzed"
        db.commit()

        logger.info(f"Document {document_id} processing complete")

    except Exception as e:
        logger.error(f"Error processing document {document_id}: {e}")
        doc.status = "error"
        doc.processing_error = str(e)
        db.commit()
        raise


def _store_mock_analysis(document_id: str, data: dict, db: Session) -> None:
    """Store comprehensive mock analysis data."""
    # Store clauses
    for clause_data in data.get("clauses", []):
        db.add(Clause(
            document_id=document_id,
            section=clause_data.get("section"),
            title=clause_data.get("title"),
            text=clause_data.get("text", ""),
            page_number=clause_data.get("page_number"),
            category=clause_data.get("category"),
            plain_english=clause_data.get("plain_english"),
            why_it_matters=clause_data.get("why_it_matters"),
            what_to_check=clause_data.get("what_to_check"),
        ))

    # Store obligations
    for obl_data in data.get("obligations", []):
        db.add(Obligation(
            document_id=document_id,
            party=obl_data["party"],
            obligation=obl_data["obligation"],
            trigger=obl_data.get("trigger"),
            deadline=obl_data.get("deadline"),
            condition=obl_data.get("condition"),
            consequence=obl_data.get("consequence"),
            source_section=obl_data.get("source_section"),
            source_page=obl_data.get("source_page"),
            source_text=obl_data.get("source_text"),
        ))

    # Store timeline events
    for event_data in data.get("timeline", []):
        db.add(TimelineEvent(
            document_id=document_id,
            event_type=event_data["event_type"],
            title=event_data["title"],
            description=event_data.get("description"),
            date_text=event_data.get("date_text"),
            sort_order=event_data.get("sort_order", 0),
            source_section=event_data.get("source_section"),
            source_page=event_data.get("source_page"),
        ))

    # Store risk findings
    for risk_data in data.get("risks", []):
        db.add(RiskFinding(
            document_id=document_id,
            category=risk_data["category"],
            severity=risk_data["severity"],
            title=risk_data["title"],
            rule_trigger=risk_data.get("rule_trigger"),
            explanation=risk_data.get("explanation"),
            evidence=risk_data.get("evidence"),
            potential_implication=risk_data.get("potential_implication"),
            recommended_question=risk_data.get("recommended_question"),
            confidence=risk_data.get("confidence", "moderate"),
            source_section=risk_data.get("source_section"),
            source_page=risk_data.get("source_page"),
            source_text=risk_data.get("source_text"),
        ))

    # Store inconsistencies
    for inc_data in data.get("inconsistencies", []):
        prov_a = inc_data.get("provision_a", {})
        prov_b = inc_data.get("provision_b", {})
        db.add(Inconsistency(
            document_id=document_id,
            title=inc_data["title"],
            description=inc_data["description"],
            provision_a_section=prov_a.get("section"),
            provision_a_text=prov_a.get("text"),
            provision_a_page=prov_a.get("page"),
            provision_b_section=prov_b.get("section"),
            provision_b_text=prov_b.get("text"),
            provision_b_page=prov_b.get("page"),
            question=inc_data.get("question"),
        ))

    # Store checklist items
    user_id_query = db.query(Document.user_id).filter(Document.id == document_id).scalar()
    checklist_data = data.get("checklist", {})

    for i, item_text in enumerate(checklist_data.get("before_signing", [])):
        db.add(ChecklistItem(
            document_id=document_id,
            user_id=user_id_query,
            category="before_signing",
            text=item_text,
            sort_order=i,
        ))

    for i, item_text in enumerate(checklist_data.get("after_signing", [])):
        db.add(ChecklistItem(
            document_id=document_id,
            user_id=user_id_query,
            category="after_signing",
            text=item_text,
            sort_order=i,
        ))

    for i, item_text in enumerate(checklist_data.get("upcoming", [])):
        db.add(ChecklistItem(
            document_id=document_id,
            user_id=user_id_query,
            category="upcoming",
            text=item_text,
            sort_order=i,
        ))
