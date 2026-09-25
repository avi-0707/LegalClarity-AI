"""Pydantic schemas for API requests and responses."""

from datetime import datetime
from pydantic import BaseModel, Field


# ── Auth ──
class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str = ""

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    is_demo: bool = False
    class Config:
        from_attributes = True


# ── Citation ──
class CitationSchema(BaseModel):
    page: int | None = None
    section: str | None = None
    text: str | None = None
    chunk_id: str | None = None
    confidence: float = 0.0


# ── Document ──
class DocumentResponse(BaseModel):
    id: str
    name: str
    original_filename: str
    mime_type: str
    file_size: int
    status: str
    document_type: str | None = None
    metadata_json: dict | None = None
    created_at: datetime
    updated_at: datetime
    page_count: int = 0
    class Config:
        from_attributes = True

class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int

class DocumentPageResponse(BaseModel):
    page_number: int
    text: str
    headings: list[str] | None = None

class DocumentDetailResponse(DocumentResponse):
    pages: list[DocumentPageResponse] = []


# ── Snapshot ──
class PartySchema(BaseModel):
    name: str
    role: str

class SnapshotResponse(BaseModel):
    document_type: str | None = None
    parties: list[PartySchema] = []
    effective_date: str | None = None
    term: str | None = None
    renewal: str | None = None
    payment: str | None = None
    governing_law: str | None = None
    dispute_resolution: str | None = None
    termination: str | None = None
    purpose: str | None = None


# ── Summary ──
class DeepSection(BaseModel):
    section: str
    title: str
    explanation: str
    source_page: int | None = None

class StandardSummary(BaseModel):
    purpose: str = ""
    parties: str = ""
    compensation: str = ""
    term_and_renewal: str = ""
    ip_and_confidentiality: str = ""
    termination: str = ""
    restrictions: str = ""
    risk_areas: str = ""

class SummaryResponse(BaseModel):
    quick: list[str] = []
    standard: StandardSummary | None = None
    deep: list[DeepSection] = []
    snapshot: SnapshotResponse | None = None
    disclaimer: str = "This is an informational analysis, not legal advice. Consult a qualified legal professional for advice about your specific situation."


# ── Obligation ──
class ObligationSchema(BaseModel):
    id: str | None = None
    party: str
    obligation: str
    trigger: str | None = None
    deadline: str | None = None
    condition: str | None = None
    consequence: str | None = None
    source_section: str | None = None
    source_page: int | None = None
    source_text: str | None = None

class ObligationListResponse(BaseModel):
    obligations: list[ObligationSchema]
    total: int


# ── Timeline ──
class TimelineEventSchema(BaseModel):
    id: str | None = None
    event_type: str
    title: str
    description: str | None = None
    date_text: str | None = None
    sort_order: int = 0
    source_section: str | None = None
    source_page: int | None = None
    source_text: str | None = None

class TimelineResponse(BaseModel):
    events: list[TimelineEventSchema]
    total: int


# ── Risk ──
class RiskFindingSchema(BaseModel):
    id: str | None = None
    category: str
    severity: str
    title: str
    rule_trigger: str | None = None
    explanation: str | None = None
    evidence: str | None = None
    potential_implication: str | None = None
    recommended_question: str | None = None
    confidence: str = "moderate"
    source_section: str | None = None
    source_page: int | None = None
    source_text: str | None = None

class RiskListResponse(BaseModel):
    findings: list[RiskFindingSchema]
    high_attention_count: int = 0
    needs_review_count: int = 0
    potential_attention_count: int = 0
    total: int = 0


# ── Inconsistency ──
class ProvisionSchema(BaseModel):
    section: str | None = None
    page: int | None = None
    text: str | None = None
    value: str | None = None

class InconsistencySchema(BaseModel):
    title: str
    description: str
    provision_a: ProvisionSchema | None = None
    provision_b: ProvisionSchema | None = None
    question: str | None = None

class ConsistencyResponse(BaseModel):
    inconsistencies: list[InconsistencySchema]
    total: int


# ── Clause ──
class ClauseSchema(BaseModel):
    id: str | None = None
    section: str | None = None
    title: str | None = None
    text: str
    page_number: int | None = None
    category: str | None = None
    plain_english: str | None = None
    why_it_matters: str | None = None
    what_to_check: str | None = None


# ── Q&A ──
class QuestionRequest(BaseModel):
    question: str
    conversation_id: str | None = None

class ClaimSchema(BaseModel):
    text: str
    citations: list[CitationSchema] = []

class QAResponse(BaseModel):
    answer: str
    claims: list[ClaimSchema] = []
    citations: list[CitationSchema] = []
    uncertainties: list[str] = []
    conversation_id: str | None = None
    disclaimer: str = "This is an informational analysis of the document text, not legal advice."

class ScenarioRequest(BaseModel):
    scenario: str

class ScenarioResponse(BaseModel):
    scenario: str
    relevant_provisions: list[ClauseSchema] = []
    analysis: str = ""
    facts_from_document: list[str] = []
    interpretations: list[str] = []
    unknowns: list[str] = []
    questions_to_ask: list[str] = []
    citations: list[CitationSchema] = []
    disclaimer: str = "This analysis is based on document text only. Actual outcomes may depend on applicable law and specific circumstances."


# ── Comparison ──
class ComparisonChangeSchema(BaseModel):
    change_type: str  # added, removed, modified
    category: str | None = None
    title: str
    description: str | None = None
    old_text: str | None = None
    new_text: str | None = None
    source_a_section: str | None = None
    source_a_page: int | None = None
    source_b_section: str | None = None
    source_b_page: int | None = None
    severity: str = "info"

class ComparisonResponse(BaseModel):
    id: str
    document_a_name: str
    document_b_name: str
    changes: list[ComparisonChangeSchema] = []
    summary: str | None = None
    status: str = "complete"


# ── Lawyer Brief ──
class BriefItemSchema(BaseModel):
    title: str
    description: str
    source: str | None = None

class LawyerBriefResponse(BaseModel):
    id: str | None = None
    document_overview: str = ""
    key_facts: dict = {}
    items_to_discuss: list[BriefItemSchema] = []
    questions_for_counsel: list[str] = []
    information_not_found: list[str] = []
    inconsistencies: list[InconsistencySchema] = []
    timeline_summary: list[TimelineEventSchema] = []
    disclaimer: str = "This briefing is for informational purposes. It is generated by automated document analysis and may contain errors."


# ── Checklist ──
class ChecklistItemSchema(BaseModel):
    id: str | None = None
    category: str
    text: str
    is_checked: bool = False
    sort_order: int = 0

class ChecklistResponse(BaseModel):
    before_signing: list[ChecklistItemSchema] = []
    after_signing: list[ChecklistItemSchema] = []
    upcoming: list[ChecklistItemSchema] = []

class ChecklistUpdateRequest(BaseModel):
    is_checked: bool


# ── Dashboard ──
class DashboardStatsResponse(BaseModel):
    documents_analyzed: int = 0
    attention_areas: int = 0
    upcoming_deadlines: int = 0
    open_questions: int = 0
