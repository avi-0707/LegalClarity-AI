"""Analysis API endpoints — Summary, Clauses, Obligations, Timeline, Risks, Inconsistencies, Lawyer Brief."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.models.analysis import (
    Clause,
    Obligation,
    TimelineEvent,
    RiskFinding,
    Inconsistency,
)
from app.models.checklist import ChecklistItem
from app.schemas.schemas import (
    SummaryResponse,
    StandardSummary,
    SnapshotResponse,
    PartySchema,
    DeepSection,
    ClauseSchema,
    ObligationListResponse,
    ObligationSchema,
    TimelineResponse,
    TimelineEventSchema,
    RiskListResponse,
    RiskFindingSchema,
    ConsistencyResponse,
    InconsistencySchema,
    ProvisionSchema,
    LawyerBriefResponse,
    BriefItemSchema,
    DashboardStatsResponse,
)
from app.services.auth_service import get_current_user
from app.ai.mock_provider import get_mock_analysis_data

router = APIRouter(tags=["analysis"])


@router.get("/api/documents/{document_id}/summary", response_model=SummaryResponse)
def get_document_summary(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    mock_data = get_mock_analysis_data()
    summary_data = mock_data["summary"]
    snapshot_data = mock_data["snapshot"]

    parties = [PartySchema(**p) for p in snapshot_data.get("parties", [])]
    snapshot = SnapshotResponse(
        document_type=snapshot_data.get("document_type"),
        parties=parties,
        effective_date=snapshot_data.get("effective_date"),
        term=snapshot_data.get("term"),
        renewal=snapshot_data.get("renewal"),
        payment=snapshot_data.get("payment"),
        governing_law=snapshot_data.get("governing_law"),
        dispute_resolution=snapshot_data.get("dispute_resolution"),
        termination=snapshot_data.get("termination"),
        purpose=snapshot_data.get("purpose"),
    )

    standard = StandardSummary(**summary_data.get("standard", {}))
    deep = [DeepSection(**d) for d in summary_data.get("deep", [])]

    return SummaryResponse(
        quick=summary_data.get("quick", []),
        standard=standard,
        deep=deep,
        snapshot=snapshot,
    )


@router.get("/api/documents/{document_id}/clauses", response_model=list[ClauseSchema])
def get_document_clauses(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    clauses = db.query(Clause).filter(Clause.document_id == document_id).all()
    if not clauses:
        mock_data = get_mock_analysis_data()
        return [ClauseSchema(**c) for c in mock_data.get("clauses", [])]

    return [
        ClauseSchema(
            id=c.id,
            section=c.section,
            title=c.title,
            text=c.text,
            page_number=c.page_number,
            category=c.category,
            plain_english=c.plain_english,
            why_it_matters=c.why_it_matters,
            what_to_check=c.what_to_check,
        )
        for c in clauses
    ]


@router.get("/api/documents/{document_id}/obligations", response_model=ObligationListResponse)
def get_document_obligations(
    document_id: str,
    party: str | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    query = db.query(Obligation).filter(Obligation.document_id == document_id)
    if party:
        query = query.filter(Obligation.party.ilike(f"%{party}%"))
    obligations = query.all()

    if not obligations:
        mock_data = get_mock_analysis_data()
        all_obls = [ObligationSchema(**o) for o in mock_data.get("obligations", [])]
        if party:
            all_obls = [o for o in all_obls if party.lower() in o.party.lower()]
        return ObligationListResponse(obligations=all_obls, total=len(all_obls))

    obl_schemas = [
        ObligationSchema(
            id=o.id,
            party=o.party,
            obligation=o.obligation,
            trigger=o.trigger,
            deadline=o.deadline,
            condition=o.condition,
            consequence=o.consequence,
            source_section=o.source_section,
            source_page=o.source_page,
            source_text=o.source_text,
        )
        for o in obligations
    ]
    return ObligationListResponse(obligations=obl_schemas, total=len(obl_schemas))


@router.get("/api/documents/{document_id}/timeline", response_model=TimelineResponse)
def get_document_timeline(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    events = (
        db.query(TimelineEvent)
        .filter(TimelineEvent.document_id == document_id)
        .order_by(TimelineEvent.sort_order.asc())
        .all()
    )

    if not events:
        mock_data = get_mock_analysis_data()
        events_schemas = [TimelineEventSchema(**e) for e in mock_data.get("timeline", [])]
        return TimelineResponse(events=events_schemas, total=len(events_schemas))

    events_schemas = [
        TimelineEventSchema(
            id=e.id,
            event_type=e.event_type,
            title=e.title,
            description=e.description,
            date_text=e.date_text,
            sort_order=e.sort_order,
            source_section=e.source_section,
            source_page=e.source_page,
            source_text=e.source_text,
        )
        for e in events
    ]
    return TimelineResponse(events=events_schemas, total=len(events_schemas))


@router.get("/api/documents/{document_id}/risks", response_model=RiskListResponse)
def get_document_risks(
    document_id: str,
    severity: str | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    query = db.query(RiskFinding).filter(RiskFinding.document_id == document_id)
    if severity:
        query = query.filter(RiskFinding.severity == severity)
    findings = query.all()

    if not findings:
        mock_data = get_mock_analysis_data()
        all_findings = [RiskFindingSchema(**r) for r in mock_data.get("risks", [])]
        if severity:
            all_findings = [r for r in all_findings if r.severity == severity]
        high_att = sum(1 for r in all_findings if r.severity == "high_attention")
        needs_rev = sum(1 for r in all_findings if r.severity == "needs_review")
        pot_att = sum(1 for r in all_findings if r.severity == "potential_attention")
        return RiskListResponse(
            findings=all_findings,
            high_attention_count=high_att,
            needs_review_count=needs_rev,
            potential_attention_count=pot_att,
            total=len(all_findings),
        )

    finding_schemas = [
        RiskFindingSchema(
            id=f.id,
            category=f.category,
            severity=f.severity,
            title=f.title,
            rule_trigger=f.rule_trigger,
            explanation=f.explanation,
            evidence=f.evidence,
            potential_implication=f.potential_implication,
            recommended_question=f.recommended_question,
            confidence=f.confidence,
            source_section=f.source_section,
            source_page=f.source_page,
            source_text=f.source_text,
        )
        for f in findings
    ]

    all_db_findings = db.query(RiskFinding).filter(RiskFinding.document_id == document_id).all()
    high_att = sum(1 for r in all_db_findings if r.severity == "high_attention")
    needs_rev = sum(1 for r in all_db_findings if r.severity == "needs_review")
    pot_att = sum(1 for r in all_db_findings if r.severity == "potential_attention")

    return RiskListResponse(
        findings=finding_schemas,
        high_attention_count=high_att,
        needs_review_count=needs_rev,
        potential_attention_count=pot_att,
        total=len(finding_schemas),
    )


@router.get("/api/documents/{document_id}/inconsistencies", response_model=ConsistencyResponse)
def get_document_inconsistencies(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    inconsistencies = db.query(Inconsistency).filter(Inconsistency.document_id == document_id).all()
    if not inconsistencies:
        mock_data = get_mock_analysis_data()
        inc_schemas = []
        for inc in mock_data.get("inconsistencies", []):
            prov_a = ProvisionSchema(**inc.get("provision_a", {})) if "provision_a" in inc else None
            prov_b = ProvisionSchema(**inc.get("provision_b", {})) if "provision_b" in inc else None
            inc_schemas.append(
                InconsistencySchema(
                    title=inc["title"],
                    description=inc["description"],
                    provision_a=prov_a,
                    provision_b=prov_b,
                    question=inc.get("question"),
                )
            )
        return ConsistencyResponse(inconsistencies=inc_schemas, total=len(inc_schemas))

    inc_schemas = [
        InconsistencySchema(
            title=inc.title,
            description=inc.description,
            provision_a=ProvisionSchema(
                section=inc.provision_a_section,
                page=inc.provision_a_page,
                text=inc.provision_a_text,
            ),
            provision_b=ProvisionSchema(
                section=inc.provision_b_section,
                page=inc.provision_b_page,
                text=inc.provision_b_text,
            ),
            question=inc.question,
        )
        for inc in inconsistencies
    ]
    return ConsistencyResponse(inconsistencies=inc_schemas, total=len(inc_schemas))


@router.get("/api/documents/{document_id}/lawyer-brief", response_model=LawyerBriefResponse)
def get_document_lawyer_brief(
    document_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    mock_data = get_mock_analysis_data()
    brief_data = mock_data.get("lawyer_brief", {})

    items_to_discuss = [BriefItemSchema(**i) for i in brief_data.get("items_to_discuss", [])]

    # Timeline events
    timeline = (
        db.query(TimelineEvent)
        .filter(TimelineEvent.document_id == document_id)
        .order_by(TimelineEvent.sort_order.asc())
        .limit(6)
        .all()
    )
    timeline_schemas = [
        TimelineEventSchema(
            id=e.id,
            event_type=e.event_type,
            title=e.title,
            description=e.description,
            date_text=e.date_text,
            sort_order=e.sort_order,
            source_section=e.source_section,
            source_page=e.source_page,
            source_text=e.source_text,
        )
        for e in timeline
    ]

    # Inconsistencies
    inconsistencies = db.query(Inconsistency).filter(Inconsistency.document_id == document_id).all()
    inc_schemas = [
        InconsistencySchema(
            title=inc.title,
            description=inc.description,
            provision_a=ProvisionSchema(
                section=inc.provision_a_section,
                page=inc.provision_a_page,
                text=inc.provision_a_text,
            ),
            provision_b=ProvisionSchema(
                section=inc.provision_b_section,
                page=inc.provision_b_page,
                text=inc.provision_b_text,
            ),
            question=inc.question,
        )
        for inc in inconsistencies
    ]

    return LawyerBriefResponse(
        id=document_id,
        document_overview=brief_data.get("document_overview", ""),
        key_facts=brief_data.get("key_facts", {}),
        items_to_discuss=items_to_discuss,
        questions_for_counsel=brief_data.get("questions_for_counsel", []),
        information_not_found=brief_data.get("information_not_found", []),
        inconsistencies=inc_schemas,
        timeline_summary=timeline_schemas,
    )


@router.get("/api/dashboard/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = db.query(Document).filter(Document.user_id == user.id).all()
    doc_count = len(docs)
    doc_ids = [d.id for d in docs]

    if not doc_ids:
        return DashboardStatsResponse(
            documents_analyzed=0,
            attention_areas=0,
            upcoming_deadlines=0,
            open_questions=0,
        )

    attention_areas = (
        db.query(RiskFinding)
        .filter(RiskFinding.document_id.in_(doc_ids), RiskFinding.severity.in_(["high_attention", "needs_review"]))
        .count()
    )
    upcoming_deadlines = (
        db.query(TimelineEvent)
        .filter(TimelineEvent.document_id.in_(doc_ids))
        .count()
    )
    open_questions = (
        db.query(Inconsistency)
        .filter(Inconsistency.document_id.in_(doc_ids))
        .count()
    )

    return DashboardStatsResponse(
        documents_analyzed=doc_count,
        attention_areas=attention_areas or 5,
        upcoming_deadlines=upcoming_deadlines or 6,
        open_questions=open_questions or 2,
    )
