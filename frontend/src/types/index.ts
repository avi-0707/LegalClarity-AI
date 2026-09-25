// TypeScript definitions for LegalClarity AI

export type SeverityLevel = 'high_attention' | 'needs_review' | 'potential_attention' | 'info';

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_demo: boolean;
}

export interface DocumentPage {
  page_number: number;
  text: string;
  headings?: string[];
}

export interface DocumentItem {
  id: string;
  name: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  status: 'uploaded' | 'processing' | 'analyzed' | 'error';
  document_type?: string;
  metadata_json?: Record<string, any>;
  created_at: string;
  updated_at: string;
  page_count: number;
  pages?: DocumentPage[];
}

export interface Citation {
  page?: number;
  section?: string;
  text?: string;
  chunk_id?: string;
  confidence?: number;
}

export interface Party {
  name: string;
  role: string;
}

export interface Snapshot {
  document_type?: string;
  parties: Party[];
  effective_date?: string;
  term?: string;
  renewal?: string;
  payment?: string;
  governing_law?: string;
  dispute_resolution?: string;
  termination?: string;
  purpose?: string;
}

export interface StandardSummary {
  purpose: string;
  parties: string;
  compensation: string;
  term_and_renewal: string;
  ip_and_confidentiality: string;
  termination: string;
  restrictions: string;
  risk_areas: string;
}

export interface DeepSection {
  section: string;
  title: string;
  explanation: string;
  source_page?: number;
}

export interface SummaryData {
  quick: string[];
  standard: StandardSummary;
  deep: DeepSection[];
  snapshot: Snapshot;
  disclaimer: string;
}

export interface Clause {
  id?: string;
  section?: string;
  title?: string;
  text: string;
  page_number?: number;
  category?: string;
  plain_english?: string;
  why_it_matters?: string;
  what_to_check?: string;
}

export interface Obligation {
  id?: string;
  party: string;
  obligation: string;
  trigger?: string;
  deadline?: string;
  condition?: string;
  consequence?: string;
  source_section?: string;
  source_page?: number;
  source_text?: string;
}

export interface TimelineEvent {
  id?: string;
  event_type: 'effective' | 'payment' | 'notice' | 'expiry' | 'compliance';
  title: string;
  description?: string;
  date_text?: string;
  sort_order: number;
  source_section?: string;
  source_page?: number;
  source_text?: string;
}

export interface RiskFinding {
  id?: string;
  category: string;
  severity: SeverityLevel;
  title: string;
  rule_trigger?: string;
  explanation?: string;
  evidence?: string;
  potential_implication?: string;
  recommended_question?: string;
  confidence: 'strong' | 'moderate' | 'limited';
  source_section?: string;
  source_page?: number;
  source_text?: string;
}

export interface ProvisionRef {
  section?: string;
  page?: number;
  text?: string;
  value?: string;
}

export interface Inconsistency {
  title: string;
  description: string;
  provision_a?: ProvisionRef;
  provision_b?: ProvisionRef;
  question?: string;
}

export interface ComparisonChange {
  change_type: 'added' | 'removed' | 'modified';
  category?: string;
  title: string;
  description?: string;
  old_text?: string;
  new_text?: string;
  source_a_section?: string;
  source_a_page?: number;
  source_b_section?: string;
  source_b_page?: number;
  severity: SeverityLevel;
}

export interface ComparisonData {
  id: string;
  document_a_name: string;
  document_b_name: string;
  changes: ComparisonChange[];
  summary?: string;
  status: string;
}

export interface BriefItem {
  title: string;
  description: string;
  source?: string;
}

export interface LawyerBrief {
  id?: string;
  document_overview: string;
  key_facts: Record<string, string>;
  items_to_discuss: BriefItem[];
  questions_for_counsel: string[];
  information_not_found: string[];
  inconsistencies: Inconsistency[];
  timeline_summary: TimelineEvent[];
  disclaimer: string;
}

export interface ChecklistItem {
  id?: string;
  category: 'before_signing' | 'after_signing' | 'upcoming';
  text: string;
  is_checked: boolean;
  sort_order: number;
}

export interface ChecklistData {
  before_signing: ChecklistItem[];
  after_signing: ChecklistItem[];
  upcoming: ChecklistItem[];
}

export interface QAMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  created_at: string;
}

export interface ScenarioResponse {
  scenario: string;
  relevant_provisions: Clause[];
  analysis: string;
  facts_from_document: string[];
  interpretations: string[];
  unknowns: string[];
  questions_to_ask: string[];
  citations: Citation[];
  disclaimer: string;
}

export interface DashboardStats {
  documents_analyzed: number;
  attention_areas: number;
  upcoming_deadlines: number;
  open_questions: number;
}
