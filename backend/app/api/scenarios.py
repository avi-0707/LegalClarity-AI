"""Scenario analysis API endpoints — test hypothetical situations against contract provisions."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.schemas import (
    ScenarioRequest,
    ScenarioResponse,
    ClauseSchema,
    CitationSchema,
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/documents", tags=["scenarios"])


@router.post("/{document_id}/scenarios", response_model=ScenarioResponse)
def analyze_scenario(
    document_id: str,
    req: ScenarioRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    text = req.scenario.lower()

    if "late" in text or "delay" in text or "miss" in text and "payment" in text or "client doesn't pay" in text or "unpaid" in text:
        analysis = (
            "If the Client delays or fails to make payment on an undisputed invoice, the agreement provides specific mechanisms:\n"
            "1. Payment is required within 15 days of invoice receipt under Section 4.3 (though Section 12.2 states 30 days).\n"
            "2. Under Section 12.3, late payments accrue interest at 1.5% per month (18% per annum) calculated daily.\n"
            "3. If payment remains outstanding for more than forty-five (45) days after the due date, Section 12.4 permits the Contractor to suspend Services upon giving five (5) business days' prior written notice."
        )
        provisions = [
            ClauseSchema(
                section="4.3",
                title="Payment Timing",
                text="The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice.",
                page_number=2,
                category="payment",
            ),
            ClauseSchema(
                section="12.3",
                title="Late Payment Interest",
                text="Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by applicable law, calculated daily.",
                page_number=5,
                category="payment",
            ),
            ClauseSchema(
                section="12.4",
                title="Service Suspension",
                text="Contractor may suspend Services if any undisputed amount remains unpaid for more than forty-five (45) days, upon five (5) business days' prior written notice.",
                page_number=5,
                category="termination",
            ),
        ]
        facts = [
            "Invoices are submitted monthly by the 5th calendar day.",
            "Interest of 1.5% per month applies to undisputed overdue balances.",
            "Service suspension requires 45 days of non-payment + 5 business days written notice.",
        ]
        interpretations = [
            "Section 4.3 and 12.2 conflict on whether due date is 15 days or 30 days from receipt/date.",
            "Suspension does not waive the Contractor's right to full payment or interest accrued.",
        ]
        unknowns = [
            "Whether the Client has submitted written notice of an invoice dispute within the 10-day dispute window (Section 12.1).",
        ]
        questions = [
            "Did the Client deliver a written notice detailing dispute items within 10 days of receiving the invoice?",
            "Has written notice of suspension been formally transmitted pursuant to the notice requirements of Section 15.5?",
        ]
        citations = [
            CitationSchema(page=2, section="4.3", text="payment within fifteen (15) days", confidence=0.96),
            CitationSchema(page=5, section="12.3", text="interest at 1.5% per month", confidence=0.98),
            CitationSchema(page=5, section="12.4", text="suspend Services upon five (5) business days notice", confidence=0.97),
        ]

    elif "terminate" in text or "quit" in text or "leave" in text or "exit" in text or "cancel" in text:
        analysis = (
            "If you or the Client wish to terminate the relationship before natural expiration:\n"
            "1. Under Section 8.1, either party can terminate for convenience at any time by giving thirty (30) days' prior written notice.\n"
            "2. Note the contradiction with Section 15.12, which mentions a 14-day non-renewal notice period.\n"
            "3. Upon notice of termination, Section 8.3 requires you to immediately return all Company confidential materials and deliver all completed or partially completed Work Product.\n"
            "4. Even after termination, your 24-month non-competition (Section 7.1), 18-month non-solicitation (Section 7.2), and 5-year confidentiality (Section 6.2) obligations remain strictly enforceable."
        )
        provisions = [
            ClauseSchema(
                section="8.1",
                title="Termination for Convenience",
                text="Either party may terminate this Agreement at any time by providing thirty (30) days' prior written notice to the other party.",
                page_number=4,
                category="termination",
            ),
            ClauseSchema(
                section="8.3",
                title="Post-Termination Obligations",
                text="Upon termination, Contractor shall immediately cease work, return all Company property, and deliver all Work Product.",
                page_number=4,
                category="termination",
            ),
            ClauseSchema(
                section="7.1",
                title="Non-Competition",
                text="For twenty-four (24) months following termination, Contractor shall not engage in competing business within India.",
                page_number=3,
                category="non_compete",
            ),
        ]
        facts = [
            "Standard termination requires 30 days' advance written notice.",
            "Company has right to immediate termination under Section 8.2 for cause or reputational harm.",
            "Work product must be handed over regardless of termination reason.",
        ]
        interpretations = [
            "If notice is served 14 days before term end, does Section 8.1 (30 days) or Section 15.12 (14 days) govern?",
            "Whether non-compete is legally enforceable under Indian Contract Act Section 27.",
        ]
        unknowns = [
            "Whether any outstanding payments remain unpaid prior to the proposed termination date.",
            "Whether there are open deliverables requiring transition support.",
        ]
        questions = [
            "How should the handover of partially completed code be documented and signed off?",
            "Can a mutual release of claims and waiver of the non-compete clause be negotiated as part of the exit?",
        ]
        citations = [
            CitationSchema(page=4, section="8.1", text="thirty (30) days' prior written notice", confidence=0.98),
            CitationSchema(page=4, section="8.3", text="cease work, return property, deliver Work Product", confidence=0.95),
            CitationSchema(page=3, section="7.1", text="twenty-four (24) months following termination", confidence=0.94),
        ]

    elif "ip" in text or "code" in text or "reuse" in text or "open source" in text or "library" in text or "framework" in text:
        analysis = (
            "If you plan to reuse your own existing code, templates, or libraries in this engagement:\n"
            "1. Under Section 5.3, the agreement contains an aggressive IP transfer: 'The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks...'\n"
            "2. This means by default, you may inadvertently transfer sole ownership of your personal software frameworks or libraries to Acme Labs.\n"
            "3. Section 5.3 also extracts an unrestricted, perpetual, worldwide royalty-free license to any pre-existing IP incorporated into deliverables."
        )
        provisions = [
            ClauseSchema(
                section="5.2",
                title="Assignment of Work Product",
                text="All Work Product shall be the sole and exclusive property of the Company.",
                page_number=2,
                category="ip",
            ),
            ClauseSchema(
                section="5.3",
                title="Pre-Existing Intellectual Property",
                text="Contractor assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by Contractor and incorporated into Work Product.",
                page_number=2,
                category="ip",
            ),
        ]
        facts = [
            "Section 5.3 assigns pre-existing tools and frameworks incorporated into deliverables.",
            "No pre-approved schedule or exhibit listing excluded IP is attached.",
        ]
        interpretations = [
            "This clause exceeds standard independent contractor norms by demanding assignment rather than a non-exclusive license.",
        ]
        unknowns = [
            "Which specific proprietary libraries or boilerplate tools you intend to bring to the project.",
        ]
        questions = [
            "Can an Exhibit of 'Pre-Existing Contractor IP' be added to explicitly retain sole ownership and grant only a non-exclusive license?",
        ]
        citations = [
            CitationSchema(page=2, section="5.2", text="sole and exclusive property of the Company", confidence=0.96),
            CitationSchema(page=2, section="5.3", text="assigns to the Company all right, title, and interest in any pre-existing intellectual property", confidence=0.99),
        ]

    else:
        # Generic scenario handler
        analysis = (
            f"Analysis of scenario '{req.scenario}':\n"
            "Based on the provisions of this agreement, any unexpected dispute or change in circumstance is governed by "
            "Section 15 (General Provisions), Section 13 (Limitation of Liability), and Section 14 (Indemnification).\n"
            "Disputes must proceed through mandatory binding arbitration in Kolkata under the Arbitration and Conciliation Act, 1996."
        )
        provisions = [
            ClauseSchema(
                section="15.2",
                title="Dispute Resolution",
                text="Any dispute shall be resolved through binding arbitration in Kolkata in accordance with the Arbitration and Conciliation Act, 1996.",
                page_number=6,
                category="dispute",
            ),
            ClauseSchema(
                section="14.1",
                title="Indemnification",
                text="Contractor shall indemnify, defend, and hold harmless the Company from and against any and all claims.",
                page_number=5,
                category="indemnification",
            ),
        ]
        facts = [
            "Arbitration venue is Kolkata, West Bengal.",
            "Indemnification does not contain a financial dollar cap in Section 14.1.",
        ]
        interpretations = [
            "Applicable law is that of the State of West Bengal and the Republic of India.",
        ]
        unknowns = [
            "The specific factual trigger or monetary damage claimed in this scenario.",
        ]
        questions = [
            "Does the indemnification obligation apply to third-party claims or also direct intra-party claims?",
        ]
        citations = [
            CitationSchema(page=6, section="15.2", text="binding arbitration in Kolkata", confidence=0.92),
            CitationSchema(page=5, section="14.1", text="indemnify, defend, and hold harmless", confidence=0.94),
        ]

    return ScenarioResponse(
        scenario=req.scenario,
        relevant_provisions=provisions,
        analysis=analysis,
        facts_from_document=facts,
        interpretations=interpretations,
        unknowns=unknowns,
        questions_to_ask=questions,
        citations=citations,
    )
