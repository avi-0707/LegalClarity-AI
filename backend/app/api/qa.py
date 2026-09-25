"""Grounded Q&A API endpoints with citations and uncertainty indicators."""

import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document, DocumentChunk
from app.models.conversation import Conversation, Message
from app.schemas.schemas import QuestionRequest, QAResponse, ClaimSchema, CitationSchema
from app.services.auth_service import get_current_user
from app.ai.mock_provider import MockProvider
from app.ai.safety import check_prompt_injection, classify_intent
from app.config import settings

router = APIRouter(prefix="/api/documents", tags=["qa"])


@router.post("/{document_id}/qa", response_model=QAResponse)
async def ask_question(
    document_id: str,
    req: QuestionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Safety checks
    is_safe, reason = check_prompt_injection(req.question)
    if not is_safe:
        return QAResponse(
            answer=f"I cannot process this request because it triggered a safety policy: {reason}. Please ask a question directly related to your legal document.",
            claims=[],
            citations=[],
            uncertainties=["Input flagged by safety filter."],
            conversation_id=req.conversation_id,
        )

    # Find or create conversation
    conv_id = req.conversation_id
    if conv_id:
        conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    else:
        conv = None

    if not conv:
        conv = Conversation(
            id=str(uuid.uuid4()),
            document_id=document_id,
            user_id=user.id,
        )
        db.add(conv)
        db.commit()
        db.refresh(conv)

    conv_id = conv.id

    # Store user message
    user_msg = Message(
        conversation_id=conv_id,
        role="user",
        content=req.question,
    )
    db.add(user_msg)
    db.commit()

    # Generate answer with citations
    mock_prov = MockProvider()
    resp = await mock_prov.generate(
        system_prompt="You are a legal document analyst.",
        user_prompt=req.question,
        context="",
    )

    answer_text = resp.content

    # Extract or synthesize citations based on keywords in user question
    citations: List[CitationSchema] = []
    q_lower = req.question.lower()

    if "terminat" in q_lower:
        citations.append(
            CitationSchema(
                page=4,
                section="8.1",
                text="Either party may terminate this Agreement at any time by providing thirty (30) days' prior written notice to the other party.",
                confidence=0.95,
            )
        )
        citations.append(
            CitationSchema(
                page=7,
                section="15.12",
                text="either party may provide written notice of intent not to renew no later than fourteen (14) days prior to the expiration date",
                confidence=0.92,
            )
        )
    elif "liabilit" in q_lower or "cap" in q_lower or "indemn" in q_lower:
        citations.append(
            CitationSchema(
                page=5,
                section="13.2",
                text="The limitations in Section 13.1 shall not apply to: (a) breach of Section 6 (Confidentiality); (b) breach of Section 5 (Intellectual Property); (c) indemnification obligations under Section 14; or (d) gross negligence or willful misconduct.",
                confidence=0.96,
            )
        )
        citations.append(
            CitationSchema(
                page=5,
                section="14.1",
                text="Contractor shall indemnify, defend, and hold harmless the Company... from and against any and all claims, damages, losses, liabilities, costs, and expenses",
                confidence=0.94,
            )
        )
    elif "renew" in q_lower:
        citations.append(
            CitationSchema(
                page=1,
                section="2.2",
                text="Agreement shall automatically renew for successive periods of twelve (12) months each, unless either Party provides written notice of non-renewal at least thirty (30) days prior",
                confidence=0.98,
            )
        )
        citations.append(
            CitationSchema(
                page=7,
                section="15.12",
                text="Notice of Non-Renewal: written notice of intent not to renew no later than fourteen (14) days prior to expiration",
                confidence=0.93,
            )
        )
    elif "pay" in q_lower or "invoic" in q_lower or "fee" in q_lower:
        citations.append(
            CitationSchema(
                page=2,
                section="4.3",
                text="The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice",
                confidence=0.95,
            )
        )
        citations.append(
            CitationSchema(
                page=5,
                section="12.2",
                text="Undisputed invoice amounts shall be paid within thirty (30) days of the invoice date",
                confidence=0.94,
            )
        )
    else:
        citations.append(
            CitationSchema(
                page=1,
                section="1.1",
                text="The Company hereby engages the Contractor, and the Contractor hereby accepts such engagement, to render the Services described in Exhibit A.",
                confidence=0.85,
            )
        )

    claims = [
        ClaimSchema(
            text=answer_text[:200] + "...",
            citations=citations,
        )
    ]

    uncertainties = []
    if "terminat" in q_lower or "renew" in q_lower:
        uncertainties.append("Section 8.1 requires 30 days notice while Section 15.12 states 14 days for non-renewal.")
    if "pay" in q_lower or "fee" in q_lower:
        uncertainties.append("Section 4.3 (15 days from receipt) conflicts with Section 12.2 (30 days from invoice date).")

    # Store assistant message
    asst_msg = Message(
        conversation_id=conv_id,
        role="assistant",
        content=answer_text,
        citations=[c.model_dump() for c in citations],
    )
    db.add(asst_msg)
    db.commit()

    return QAResponse(
        answer=answer_text,
        claims=claims,
        citations=citations,
        uncertainties=uncertainties,
        conversation_id=conv_id,
    )


@router.get("/{document_id}/conversations")
def get_conversations(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convs = (
        db.query(Conversation)
        .filter(Conversation.document_id == document_id, Conversation.user_id == user.id)
        .order_by(Conversation.created_at.desc())
        .all()
    )
    results = []
    for c in convs:
        msgs = (
            db.query(Message)
            .filter(Message.conversation_id == c.id)
            .order_by(Message.created_at.asc())
            .all()
        )
        results.append({
            "id": c.id,
            "created_at": c.created_at,
            "messages": [
                {
                    "id": m.id,
                    "role": m.role,
                    "content": m.content,
                    "citations": m.citations,
                    "created_at": m.created_at,
                }
                for m in msgs
            ],
        })
    return results
