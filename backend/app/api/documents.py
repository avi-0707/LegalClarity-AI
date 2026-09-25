"""Document management API endpoints."""

import os
import shutil
import uuid
from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.models.document import Document, DocumentPage, DocumentChunk
from app.models.analysis import Clause, Obligation, TimelineEvent, RiskFinding, Inconsistency
from app.models.checklist import ChecklistItem
from app.models.conversation import Conversation, Message
from app.schemas.schemas import (
    DocumentResponse,
    DocumentListResponse,
    DocumentPageResponse,
    DocumentDetailResponse,
)
from app.services.auth_service import get_current_user
from app.services.processing_pipeline import process_document

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate extension
    filename = file.filename or "document.txt"
    ext = Path(filename).suffix.lower()
    allowed_exts = {".pdf", ".docx", ".txt", ".md"}
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(allowed_exts)}",
        )

    # Read content
    content = await file.read()
    if len(content) > settings.max_file_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {settings.max_file_size_mb}MB",
        )

    # Save to disk
    doc_id = str(uuid.uuid4())
    save_filename = f"{doc_id}_{filename}"
    file_path = settings.upload_path / save_filename
    with open(file_path, "wb") as f:
        f.write(content)

    mime_type = file.content_type or "text/plain"
    if ext == ".pdf":
        mime_type = "application/pdf"
    elif ext == ".docx":
        mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    elif ext in {".txt", ".md"}:
        mime_type = "text/plain"

    # Create document record
    doc = Document(
        id=doc_id,
        user_id=user.id,
        name=Path(filename).stem.replace("_", " ").title(),
        original_filename=filename,
        mime_type=mime_type,
        file_size=len(content),
        storage_path=str(file_path),
        status="processing",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Process synchronously or asynchronously
    # Synchronously processing ensures immediate readiness in demo
    try:
        process_document(doc_id, db)
        db.refresh(doc)
    except Exception as e:
        doc.status = "error"
        doc.processing_error = str(e)
        db.commit()

    page_count = db.query(DocumentPage).filter(DocumentPage.document_id == doc.id).count()
    resp = DocumentResponse.model_validate(doc)
    resp.page_count = page_count
    return resp


@router.post("/seed-demo", response_model=DocumentResponse)
def seed_demo_document(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Seed the standard Acme Independent Contractor Agreement for demo and testing."""
    sample_file = Path(__file__).resolve().parent.parent.parent / "sample_data" / "acme_contractor_agreement.txt"
    if not sample_file.exists():
        raise HTTPException(status_code=404, detail="Sample agreement file not found")

    # Check if already seeded for this user
    existing = (
        db.query(Document)
        .filter(Document.user_id == user.id, Document.original_filename == "acme_contractor_agreement.txt")
        .first()
    )
    if existing:
        page_count = db.query(DocumentPage).filter(DocumentPage.document_id == existing.id).count()
        resp = DocumentResponse.model_validate(existing)
        resp.page_count = page_count
        return resp

    doc_id = str(uuid.uuid4())
    dest_path = settings.upload_path / f"{doc_id}_acme_contractor_agreement.txt"
    shutil.copyfile(sample_file, dest_path)

    doc = Document(
        id=doc_id,
        user_id=user.id,
        name="Acme Independent Contractor Agreement",
        original_filename="acme_contractor_agreement.txt",
        mime_type="text/plain",
        file_size=dest_path.stat().st_size,
        storage_path=str(dest_path),
        status="processing",
        document_type="Independent Contractor Agreement",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    process_document(doc_id, db)
    db.refresh(doc)

    page_count = db.query(DocumentPage).filter(DocumentPage.document_id == doc.id).count()
    resp = DocumentResponse.model_validate(doc)
    resp.page_count = page_count
    return resp


@router.get("", response_model=DocumentListResponse)
def list_documents(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = (
        db.query(Document)
        .filter(Document.user_id == user.id)
        .order_by(Document.created_at.desc())
        .all()
    )

    doc_responses = []
    for d in docs:
        page_count = db.query(DocumentPage).filter(DocumentPage.document_id == d.id).count()
        r = DocumentResponse.model_validate(d)
        r.page_count = page_count
        doc_responses.append(r)

    return DocumentListResponse(documents=doc_responses, total=len(doc_responses))


@router.get("/{document_id}", response_model=DocumentDetailResponse)
def get_document(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    pages = (
        db.query(DocumentPage)
        .filter(DocumentPage.document_id == document_id)
        .order_by(DocumentPage.page_number.asc())
        .all()
    )

    resp = DocumentDetailResponse.model_validate(doc)
    resp.page_count = len(pages)
    resp.pages = [DocumentPageResponse.model_validate(p) for p in pages]
    return resp


@router.get("/{document_id}/pages", response_model=List[DocumentPageResponse])
def get_document_pages(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    pages = (
        db.query(DocumentPage)
        .filter(DocumentPage.document_id == document_id)
        .order_by(DocumentPage.page_number.asc())
        .all()
    )
    return [DocumentPageResponse.model_validate(p) for p in pages]


@router.delete("/{document_id}")
def delete_document(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete related records
    db.query(Clause).filter(Clause.document_id == document_id).delete()
    db.query(Obligation).filter(Obligation.document_id == document_id).delete()
    db.query(TimelineEvent).filter(TimelineEvent.document_id == document_id).delete()
    db.query(RiskFinding).filter(RiskFinding.document_id == document_id).delete()
    db.query(Inconsistency).filter(Inconsistency.document_id == document_id).delete()
    db.query(ChecklistItem).filter(ChecklistItem.document_id == document_id).delete()
    db.query(Conversation).filter(Conversation.document_id == document_id).delete()
    db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).delete()
    db.query(DocumentPage).filter(DocumentPage.document_id == document_id).delete()

    # Remove file from disk
    try:
        p = Path(doc.storage_path)
        if p.exists():
            p.unlink()
    except Exception:
        pass

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted successfully"}
