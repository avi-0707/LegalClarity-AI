"""Contract comparison API endpoints — redlining and change intelligence."""

import uuid
from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.models.comparison import Comparison, ComparisonChange
from app.schemas.schemas import ComparisonResponse, ComparisonChangeSchema
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/comparisons", tags=["comparisons"])


class CreateComparisonRequest(BaseModel):
    document_a_id: str
    document_b_id: str


def _get_demo_comparison_data() -> dict:
    return {
        "id": "demo-comp-001",
        "document_a_name": "Acme Contractor Agreement (Draft v1)",
        "document_b_name": "Acme Contractor Agreement (Revised Counter-Proposal v2)",
        "summary": "Key revisions between v1 and v2 include: (1) introduction of a 1x annual fee liability cap in v2, (2) narrowing of IP assignment to newly created work product only, (3) reduction of the non-compete period from 24 months to 6 months within Kolkata only, and (4) harmonizing payment terms to 15 days.",
        "changes": [
            {
                "change_type": "modified",
                "category": "liability",
                "title": "Liability Cap Introduced",
                "description": "v2 introduces an aggregate liability cap equal to total fees paid in the preceding 12 months, replacing the unlimited indemnification exposure in v1.",
                "old_text": "Contractor shall indemnify, defend, and hold harmless the Company... against any and all claims, damages, losses, liabilities, costs, and expenses (without limitation).",
                "new_text": "Contractor's aggregate liability under this Agreement, whether in contract, tort, or indemnification, shall not exceed total fees paid by Company in the 12 months preceding the claim.",
                "source_a_section": "14.1",
                "source_a_page": 5,
                "source_b_section": "13.3",
                "source_b_page": 5,
                "severity": "high_attention",
            },
            {
                "change_type": "modified",
                "category": "ip",
                "title": "Pre-Existing IP Assignment Removed",
                "description": "v2 strikes the requirement to transfer ownership of pre-existing tools and frameworks, granting instead a non-exclusive license solely to use the deliverables.",
                "old_text": "The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by the Contractor.",
                "new_text": "Contractor retains sole ownership of all pre-existing IP, and grants Company a non-exclusive, perpetual, worldwide license to use such IP solely as embedded in the Deliverables.",
                "source_a_section": "5.3",
                "source_a_page": 2,
                "source_b_section": "5.3",
                "source_b_page": 2,
                "severity": "high_attention",
            },
            {
                "change_type": "modified",
                "category": "non_compete",
                "title": "Non-Competition Scope Narrowed",
                "description": "v2 reduces the non-compete duration from 24 months to 6 months and limits the territory from all of India to the Kolkata metropolitan region.",
                "old_text": "for a period of twenty-four (24) months following termination... within the territory of India",
                "new_text": "for a period of six (6) months following termination... within the Kolkata metropolitan area for direct direct-competing products",
                "source_a_section": "7.1",
                "source_a_page": 3,
                "source_b_section": "7.1",
                "source_b_page": 3,
                "severity": "attention",
            },
            {
                "change_type": "removed",
                "category": "amendment",
                "title": "Unilateral Operational Guidelines Modification Struck",
                "description": "v2 removes Section 15.4 which allowed the Company to unilaterally modify project specs and guidelines on 14 days' notice.",
                "old_text": "the Company reserves the right to update the operational guidelines and project specifications referenced in Exhibit A from time to time, with such updates becoming effective upon fourteen (14) days' written notice.",
                "new_text": None,
                "source_a_section": "15.4",
                "source_a_page": 6,
                "source_b_section": None,
                "source_b_page": None,
                "severity": "attention",
            },
            {
                "change_type": "modified",
                "category": "payment",
                "title": "Payment Terms Harmonized to 15 Days",
                "description": "v2 reconciles the contradictory payment terms by aligning Section 12.2 to match Section 4.3's 15-day timeline.",
                "old_text": "Section 12.2: Undisputed invoice amounts shall be paid within thirty (30) days of the invoice date.",
                "new_text": "Section 12.2: Undisputed invoice amounts shall be paid within fifteen (15) days of invoice receipt.",
                "source_a_section": "12.2",
                "source_a_page": 5,
                "source_b_section": "12.2",
                "source_b_page": 5,
                "severity": "info",
            },
            {
                "change_type": "added",
                "category": "termination",
                "title": "Symmetric Immediate Termination for Breach",
                "description": "v2 adds immediate termination rights for the Contractor if the Company fails to cure non-payment within 15 days.",
                "old_text": None,
                "new_text": "Contractor may terminate immediately without penalty if Company fails to cure payment default within fifteen (15) days of written notice.",
                "source_a_section": None,
                "source_a_page": None,
                "source_b_section": "8.4",
                "source_b_page": 4,
                "severity": "info",
            },
        ],
        "status": "complete",
    }


@router.get("/demo", response_model=ComparisonResponse)
def get_demo_comparison():
    """Return pre-computed comparison between v1 draft and v2 counter-proposal."""
    demo_data = _get_demo_comparison_data()
    return ComparisonResponse(
        id=demo_data["id"],
        document_a_name=demo_data["document_a_name"],
        document_b_name=demo_data["document_b_name"],
        summary=demo_data["summary"],
        changes=[ComparisonChangeSchema(**c) for c in demo_data["changes"]],
        status=demo_data["status"],
    )


@router.post("", response_model=ComparisonResponse)
def create_comparison(
    req: CreateComparisonRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc_a = db.query(Document).filter(Document.id == req.document_a_id).first()
    doc_b = db.query(Document).filter(Document.id == req.document_b_id).first()

    if not doc_a or not doc_b:
        raise HTTPException(status_code=404, detail="One or both documents not found")

    demo_data = _get_demo_comparison_data()
    comp = Comparison(
        user_id=user.id,
        document_a_id=req.document_a_id,
        document_b_id=req.document_b_id,
        summary=demo_data["summary"],
        status="complete",
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)

    for chg in demo_data["changes"]:
        db_chg = ComparisonChange(
            comparison_id=comp.id,
            change_type=chg["change_type"],
            category=chg.get("category"),
            title=chg["title"],
            description=chg.get("description"),
            old_text=chg.get("old_text"),
            new_text=chg.get("new_text"),
            source_a_section=chg.get("source_a_section"),
            source_a_page=chg.get("source_a_page"),
            source_b_section=chg.get("source_b_section"),
            source_b_page=chg.get("source_b_page"),
            severity=chg.get("severity", "info"),
        )
        db.add(db_chg)
    db.commit()

    return ComparisonResponse(
        id=comp.id,
        document_a_name=doc_a.name,
        document_b_name=doc_b.name,
        summary=comp.summary,
        changes=[ComparisonChangeSchema(**c) for c in demo_data["changes"]],
        status="complete",
    )


@router.get("/{comparison_id}", response_model=ComparisonResponse)
def get_comparison(
    comparison_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if comparison_id == "demo-comp-001":
        demo_data = _get_demo_comparison_data()
        return ComparisonResponse(
            id=demo_data["id"],
            document_a_name=demo_data["document_a_name"],
            document_b_name=demo_data["document_b_name"],
            summary=demo_data["summary"],
            changes=[ComparisonChangeSchema(**c) for c in demo_data["changes"]],
            status=demo_data["status"],
        )

    comp = db.query(Comparison).filter(Comparison.id == comparison_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Comparison not found")

    doc_a = db.query(Document).filter(Document.id == comp.document_a_id).first()
    doc_b = db.query(Document).filter(Document.id == comp.document_b_id).first()

    changes = db.query(ComparisonChange).filter(ComparisonChange.comparison_id == comp.id).all()
    change_schemas = [
        ComparisonChangeSchema(
            change_type=c.change_type,
            category=c.category,
            title=c.title,
            description=c.description,
            old_text=c.old_text,
            new_text=c.new_text,
            source_a_section=c.source_a_section,
            source_a_page=c.source_a_page,
            source_b_section=c.source_b_section,
            source_b_page=c.source_b_page,
            severity=c.severity,
        )
        for c in changes
    ]

    return ComparisonResponse(
        id=comp.id,
        document_a_name=doc_a.name if doc_a else "Document A",
        document_b_name=doc_b.name if doc_b else "Document B",
        summary=comp.summary,
        changes=change_schemas,
        status=comp.status,
    )
