"""Checklist API endpoints for document action items."""

import uuid
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.models.checklist import ChecklistItem
from app.schemas.schemas import (
    ChecklistResponse,
    ChecklistItemSchema,
    ChecklistUpdateRequest,
)
from app.services.auth_service import get_current_user
from app.ai.mock_provider import get_mock_analysis_data

router = APIRouter(tags=["checklist"])


class CreateChecklistItemRequest(BaseModel):
    category: str
    text: str


@router.get("/api/documents/{document_id}/checklist", response_model=ChecklistResponse)
def get_document_checklist(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    items = (
        db.query(ChecklistItem)
        .filter(ChecklistItem.document_id == document_id)
        .order_by(ChecklistItem.sort_order.asc())
        .all()
    )

    if not items:
        # If no items stored yet, populate from mock data
        mock_data = get_mock_analysis_data().get("checklist", {})
        before_list = []
        for i, t in enumerate(mock_data.get("before_signing", [])):
            item = ChecklistItem(
                document_id=document_id,
                user_id=user.id,
                category="before_signing",
                text=t,
                sort_order=i,
            )
            db.add(item)
            before_list.append(item)

        after_list = []
        for i, t in enumerate(mock_data.get("after_signing", [])):
            item = ChecklistItem(
                document_id=document_id,
                user_id=user.id,
                category="after_signing",
                text=t,
                sort_order=i,
            )
            db.add(item)
            after_list.append(item)

        upcoming_list = []
        for i, t in enumerate(mock_data.get("upcoming", [])):
            item = ChecklistItem(
                document_id=document_id,
                user_id=user.id,
                category="upcoming",
                text=t,
                sort_order=i,
            )
            db.add(item)
            upcoming_list.append(item)

        db.commit()
        items = before_list + after_list + upcoming_list

    before = [
        ChecklistItemSchema(
            id=i.id,
            category=i.category,
            text=i.text,
            is_checked=i.is_checked,
            sort_order=i.sort_order,
        )
        for i in items
        if i.category == "before_signing"
    ]
    after = [
        ChecklistItemSchema(
            id=i.id,
            category=i.category,
            text=i.text,
            is_checked=i.is_checked,
            sort_order=i.sort_order,
        )
        for i in items
        if i.category == "after_signing"
    ]
    upcoming = [
        ChecklistItemSchema(
            id=i.id,
            category=i.category,
            text=i.text,
            is_checked=i.is_checked,
            sort_order=i.sort_order,
        )
        for i in items
        if i.category == "upcoming"
    ]

    return ChecklistResponse(
        before_signing=before,
        after_signing=after,
        upcoming=upcoming,
    )


@router.patch("/api/checklist/{item_id}", response_model=ChecklistItemSchema)
def update_checklist_item(
    item_id: str,
    req: ChecklistUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(ChecklistItem).filter(ChecklistItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found")

    item.is_checked = req.is_checked
    db.commit()
    db.refresh(item)

    return ChecklistItemSchema(
        id=item.id,
        category=item.category,
        text=item.text,
        is_checked=item.is_checked,
        sort_order=item.sort_order,
    )


@router.post("/api/documents/{document_id}/checklist", response_model=ChecklistItemSchema)
def add_checklist_item(
    document_id: str,
    req: CreateChecklistItemRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    highest_sort = (
        db.query(ChecklistItem.sort_order)
        .filter(ChecklistItem.document_id == document_id, ChecklistItem.category == req.category)
        .order_by(ChecklistItem.sort_order.desc())
        .first()
    )
    next_order = (highest_sort[0] + 1) if highest_sort else 0

    item = ChecklistItem(
        document_id=document_id,
        user_id=user.id,
        category=req.category,
        text=req.text,
        is_checked=False,
        sort_order=next_order,
    )
    db.add(item)
    db.commit()
    db.refresh(item)

    return ChecklistItemSchema(
        id=item.id,
        category=item.category,
        text=item.text,
        is_checked=item.is_checked,
        sort_order=item.sort_order,
    )
