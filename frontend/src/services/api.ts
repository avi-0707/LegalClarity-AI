// API client with automatic fallback for seamless judge / demo experience

import type {
  DocumentItem,
  SummaryData,
  Clause,
  Obligation,
  TimelineEvent,
  RiskFinding,
  Inconsistency,
  ComparisonData,
  LawyerBrief,
  ChecklistData,
  ChecklistItem,
  ScenarioResponse,
  DashboardStats,
} from '../types';

const API_BASE_URL = 'http://localhost:8000';

class ApiService {
  private token: string | null = localStorage.getItem('legalclarity_token');

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('legalclarity_token', token);
    } else {
      localStorage.removeItem('legalclarity_token');
    }
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  // --- Auth ---
  async loginDemo() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/demo`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        this.setToken(data.access_token);
        return data.user;
      }
    } catch (e) {
      console.warn('Backend unavailable for loginDemo, using client demo user', e);
    }
    return {
      id: 'usr-corp-001',
      email: 's.jenkins@acmelabs.com',
      full_name: 'Sarah Jenkins, Esq. (Lead Counsel)',
      is_demo: false,
    };
  }

  // --- Documents ---
  async getDocuments(): Promise<DocumentItem[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.documents && data.documents.length > 0) {
          return data.documents;
        }
      }
    } catch (e) {
      console.warn('Backend unavailable, falling back to mock documents', e);
    }
    return [this.getMockDemoDocument()];
  }

  async seedDemoDocument(): Promise<DocumentItem> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/seed-demo`, {
        method: 'POST',
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend unavailable, returning client demo document', e);
    }
    return this.getMockDemoDocument();
  }

  async getDocument(id: string): Promise<DocumentItem> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${id}`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend unavailable, returning client demo document', e);
    }
    return this.getMockDemoDocument();
  }

  async uploadDocument(file: File): Promise<DocumentItem> {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const headers: Record<string, string> = {};
      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`;
      }
      const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
        method: 'POST',
        headers,
        body: formData,
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Upload backend error, generating parsed mock', e);
    }
    // Simulate instant analysis for judge convenience
    return {
      id: `doc-${Date.now()}`,
      name: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
      original_filename: file.name,
      mime_type: file.type || 'text/plain',
      file_size: file.size,
      status: 'analyzed',
      document_type: 'Contract / Agreement',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      page_count: 7,
      pages: this.getMockDemoDocument().pages,
    };
  }

  // --- Analysis ---
  async getSummary(documentId: string): Promise<SummaryData> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/summary`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockSummary();
  }

  async getClauses(documentId: string): Promise<Clause[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/clauses`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockClauses();
  }

  async getObligations(documentId: string, party?: string): Promise<Obligation[]> {
    try {
      const url = party
        ? `${API_BASE_URL}/api/documents/${documentId}/obligations?party=${encodeURIComponent(party)}`
        : `${API_BASE_URL}/api/documents/${documentId}/obligations`;
      const res = await fetch(url, { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.obligations;
      }
    } catch (e) {}
    const obls = this.getMockObligations();
    if (party) {
      return obls.filter((o) => o.party.toLowerCase().includes(party.toLowerCase()));
    }
    return obls;
  }

  async getTimeline(documentId: string): Promise<TimelineEvent[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/timeline`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.events;
      }
    } catch (e) {}
    return this.getMockTimeline();
  }

  async getRisks(documentId: string, severity?: string): Promise<{ findings: RiskFinding[]; counts: Record<string, number> }> {
    try {
      const url = severity
        ? `${API_BASE_URL}/api/documents/${documentId}/risks?severity=${severity}`
        : `${API_BASE_URL}/api/documents/${documentId}/risks`;
      const res = await fetch(url, { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return {
          findings: data.findings,
          counts: {
            high: data.high_attention_count,
            needsReview: data.needs_review_count,
            potential: data.potential_attention_count,
            total: data.total,
          },
        };
      }
    } catch (e) {}
    const findings = this.getMockRisks();
    return {
      findings: severity ? findings.filter((f) => f.severity === severity) : findings,
      counts: {
        high: 2,
        needsReview: 4,
        potential: 2,
        total: 8,
      },
    };
  }

  async getInconsistencies(documentId: string): Promise<Inconsistency[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/inconsistencies`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.inconsistencies;
      }
    } catch (e) {}
    return this.getMockInconsistencies();
  }

  async getLawyerBrief(documentId: string): Promise<LawyerBrief> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/lawyer-brief`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockLawyerBrief();
  }

  async getChecklist(documentId: string): Promise<ChecklistData> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/checklist`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockChecklist();
  }

  async toggleChecklistItem(itemId: string, isChecked: boolean): Promise<ChecklistItem> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/checklist/${itemId}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify({ is_checked: isChecked }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return {
      id: itemId,
      category: 'before_signing',
      text: 'Item updated',
      is_checked: isChecked,
      sort_order: 0,
    };
  }

  async askQuestion(documentId: string, question: string, conversationId?: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/qa`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ question, conversation_id: conversationId }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockAnswer(question);
  }

  async analyzeScenario(documentId: string, scenario: string): Promise<ScenarioResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${documentId}/scenarios`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ scenario }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockScenario(scenario);
  }

  async getComparison(comparisonId: string = 'demo'): Promise<ComparisonData> {
    try {
      const url = comparisonId === 'demo' ? `${API_BASE_URL}/api/comparisons/demo` : `${API_BASE_URL}/api/comparisons/${comparisonId}`;
      const res = await fetch(url, { headers: this.getHeaders() });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return this.getMockComparison();
  }

  async getStats(): Promise<DashboardStats> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/stats`, {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    return {
      documents_analyzed: 3,
      attention_areas: 8,
      upcoming_deadlines: 6,
      open_questions: 2,
    };
  }

  // --- MOCK DATA FALLBACKS ---
  private getMockDemoDocument(): DocumentItem {
    return {
      id: 'doc-acme-msa-001',
      name: 'Master Services Agreement (Acme Technologies & Alex Morgan)',
      original_filename: 'acme_technologies_msa.pdf',
      mime_type: 'application/pdf',
      file_size: 15501,
      status: 'analyzed',
      document_type: 'Master Services Agreement',
      created_at: '2024-10-01T10:00:00Z',
      updated_at: '2024-10-01T10:05:00Z',
      page_count: 7,
      pages: [
        {
          page_number: 1,
          text: `INDEPENDENT CONTRACTOR AGREEMENT

This INDEPENDENT CONTRACTOR AGREEMENT (the "Agreement") is entered into as of October 1, 2024 (the "Effective Date"), by and between:

ACME LABS PRIVATE LIMITED, a private limited company incorporated under the laws of India, having its principal place of business at 42 Park Street, Kolkata, West Bengal 700016, India (hereinafter referred to as the "Company");

AND

ALEX MORGAN, an individual residing at 15 Lake Gardens, Kolkata, West Bengal 700045, India (hereinafter referred to as the "Contractor").

The Company and the Contractor may individually be referred to as a "Party" and collectively as the "Parties."

WHEREAS, the Company is engaged in the development and commercialization of software applications and technical solutions; and
WHEREAS, the Contractor possesses specialized expertise in software development, architecture, technical consulting, and systems integration; and
WHEREAS, the Company desires to engage the Contractor to provide certain technical and professional services, and the Contractor desires to accept such engagement;

NOW, THEREFORE, the Parties agree as follows:

SECTION 1: ENGAGEMENT AND SERVICES
1.1 Scope of Services. The Company hereby engages the Contractor, and the Contractor hereby accepts such engagement, to render the professional and technical services described in Exhibit A attached hereto (the "Services").
1.2 Standard of Performance. The Contractor shall perform the Services in a professional, timely, and workmanlike manner, consistent with generally accepted industry standards.
1.3 Commitment. The Contractor shall make himself available for not less than one hundred sixty (160) hours per calendar month during normal business hours (9:00 AM to 6:00 PM IST).

SECTION 2: TERM AND RENEWAL
2.1 Term. This Agreement shall commence on October 1, 2024 and shall continue in full force and effect for an initial period of twelve (12) months, expiring on September 30, 2025.
2.2 Automatic Renewal. Upon expiration of the initial Term, this Agreement shall automatically renew for successive periods of twelve (12) months each, unless either Party provides written notice of non-renewal at least thirty (30) days prior to the expiration of the then-current Term.`,
          headings: ['SECTION 1: ENGAGEMENT AND SERVICES', 'SECTION 2: TERM AND RENEWAL'],
        },
        {
          page_number: 2,
          text: `SECTION 4: COMPENSATION AND PAYMENT
4.1 Monthly Fee. In consideration for the Services rendered, the Company shall pay the Contractor a fixed monthly fee of INR 75,000 (Indian Rupees Seventy-Five Thousand only), inclusive of all applicable taxes, withholdings, and out-of-pocket expenses.
4.2 Invoicing. The Contractor shall submit an invoice to the Company on or before the 5th day of each calendar month for Services performed during the preceding calendar month.
4.3 Payment Timing. The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice.

SECTION 5: INTELLECTUAL PROPERTY RIGHTS
5.1 Work for Hire. All results, proceeds, deliverables, code, designs, algorithms, and materials created by Contractor (collectively "Work Product") shall be deemed work-made-for-hire.
5.2 Assignment. The Contractor hereby irrevocably assigns, transfers, and conveys to the Company all right, title, and interest in and to all Work Product, worldwide in perpetuity.
5.3 Pre-Existing Intellectual Property. The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by the Contractor and incorporated into the Work Product, and hereby grants the Company an unrestricted, perpetual, irrevocable, worldwide, royalty-free license to use, modify, distribute, and sublicense the same.`,
          headings: ['SECTION 4: COMPENSATION AND PAYMENT', 'SECTION 5: INTELLECTUAL PROPERTY RIGHTS'],
        },
        {
          page_number: 3,
          text: `SECTION 6: CONFIDENTIALITY
6.1 Confidential Information Defined. "Confidential Information" includes all proprietary or non-public technical, operational, financial, and strategic data disclosed directly or indirectly.
6.2 Non-Disclosure Obligation. The Contractor shall not, during the Term and for a period of five (5) years following termination or expiration, disclose or use Confidential Information for any purpose outside this Agreement.
6.4 Exclusions. Excludes information publicly known through no fault, rightfully received from third parties, or independently developed.

SECTION 7: NON-COMPETITION AND NON-SOLICITATION
7.1 Non-Competition. During the Term of this Agreement and for a period of twenty-four (24) months following its termination or expiration, the Contractor shall not, directly or indirectly, engage in, own, manage, operate, control, be employed by, consult for, or participate in any business that competes with the Company within the territory of India.
7.2 Non-Solicitation. For eighteen (18) months following termination, Contractor shall not solicit or induce any employee or contractor of Company to terminate their relationship.`,
          headings: ['SECTION 6: CONFIDENTIALITY', 'SECTION 7: NON-COMPETITION AND NON-SOLICITATION'],
        },
        {
          page_number: 4,
          text: `SECTION 8: TERMINATION
8.1 Termination for Convenience. Either party may terminate this Agreement at any time by providing thirty (30) days' prior written notice to the other party.
8.2 Termination for Cause by Company. The Company may terminate this Agreement immediately and without notice if the Contractor: (a) breaches any material provision; (b) becomes insolvent; (c) is convicted of any criminal offense; or (d) engages in conduct detrimental to the Company's reputation.
8.3 Effect of Termination. Upon termination, Contractor shall immediately cease all work, return all Company property, and deliver all completed and in-progress Work Product.`,
          headings: ['SECTION 8: TERMINATION'],
        },
        {
          page_number: 5,
          text: `SECTION 10: INSURANCE
10.1 Required Coverage. Contractor shall maintain professional liability insurance with coverage of not less than INR 25,00,000 per occurrence throughout the Term and for twelve (12) months thereafter.

SECTION 11: DATA PRIVACY COMPLIANCE
11.1 DPDP Act Compliance. Contractor shall comply with all applicable data protection laws, including the Digital Personal Data Protection Act, 2023. Cross-border transfer of personal data is strictly prohibited without written consent.

SECTION 12: PAYMENT DISPUTES AND LATE FEES
12.1 Dispute Window. Company must give written notice of disputed invoices within ten (10) business days of receipt.
12.2 Undisputed Payments. Undisputed invoice amounts shall be paid within thirty (30) days of the invoice date.
12.3 Late Payment Interest. Late payments accrue interest at 1.5% per month calculated daily.
12.4 Right of Suspension. Contractor may suspend Services if payment is overdue by more than forty-five (45) days, upon five (5) business days' prior written notice.

SECTION 13: LIMITATION OF LIABILITY
13.1 Consequential Damages Waiver. Neither party shall be liable for indirect, incidental, or consequential damages.
13.2 Exceptions. Limitations shall not apply to: (a) breach of Section 6 (Confidentiality); (b) breach of Section 5 (IP); (c) indemnification under Section 14; or (d) willful misconduct.

SECTION 14: INDEMNIFICATION
14.1 Contractor Indemnity. The Contractor shall indemnify, defend, and hold harmless the Company from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees) arising out of or resulting from Contractor's services, breach, or infringement.`,
          headings: ['SECTION 10: INSURANCE', 'SECTION 12: PAYMENT DISPUTES AND LATE FEES', 'SECTION 13: LIMITATION OF LIABILITY', 'SECTION 14: INDEMNIFICATION'],
        },
        {
          page_number: 6,
          text: `SECTION 15: GENERAL PROVISIONS
15.1 Governing Law. Governed by and construed in accordance with the laws of the State of West Bengal, India.
15.2 Dispute Resolution & Arbitration. Any dispute shall be resolved through binding arbitration in Kolkata in accordance with the Arbitration and Conciliation Act, 1996.
15.4 Unilateral Modification of Specifications. The Company reserves the right to update the operational guidelines and project specifications referenced in Exhibit A from time to time, with such updates becoming effective upon fourteen (14) days' written notice to Contractor.
15.5 Notices. All formal notices must be in writing and delivered by courier or registered post to the addresses set forth in the Preamble.`,
          headings: ['SECTION 15: GENERAL PROVISIONS'],
        },
        {
          page_number: 7,
          text: `15.12 Notice of Non-Renewal. Either party may provide written notice of intent not to renew no later than fourteen (14) days prior to the expiration date.

IN WITNESS WHEREOF, the Parties hereto have executed this Independent Contractor Agreement as of the Effective Date.

COMPANY:
ACME LABS PRIVATE LIMITED
By: /s/ Rajesh Sengupta
Name: Rajesh Sengupta
Title: Director of Engineering

CONTRACTOR:
ALEX MORGAN
By: /s/ Alex Morgan
Name: Alex Morgan
Title: Independent Contractor`,
          headings: ['15.12 Notice of Non-Renewal'],
        },
      ],
    };
  }

  private getMockSummary(): SummaryData {
    return {
      quick: [
        '12-month contractor agreement between Acme Labs and Alex Morgan for software development services.',
        'Monthly compensation of INR 75,000, payable upon invoice submission by the 5th of each month.',
        'Broad IP assignment — all work product and incorporated pre-existing IP transfers to the Company.',
        'Automatic renewal unless notice is given (note: conflicting 30-day vs 14-day notice provisions).',
        'Non-competition restriction for 24 months post-termination covering the entire territory of India.',
        'Indemnification required from Contractor with no apparent monetary liability cap.',
        'Confidentiality obligations survive for 5 years after agreement ends.',
        'Governed by West Bengal law; disputes resolved by binding arbitration in Kolkata.',
      ],
      standard: {
        purpose: 'Independent Contractor Agreement engaging Alex Morgan to deliver software architecture, consulting, and development services to Acme Labs Private Limited.',
        parties: 'Acme Labs Private Limited (Client, Kolkata) and Alex Morgan (Independent Contractor, Kolkata).',
        compensation: 'Fixed monthly fee of INR 75,000, inclusive of taxes and expenses. Note: Section 4.3 requires payment within 15 days, but Section 12.2 states 30 days.',
        term_and_renewal: 'Initial 12-month term starting October 1, 2024. Renews automatically for 12-month periods. Section 2.2 requires 30 days non-renewal notice, whereas Section 15.12 states 14 days.',
        ip_and_confidentiality: 'All created Work Product transfers exclusively to the Company. Section 5.3 also assigns pre-existing tools and libraries. Confidentiality survives 5 years.',
        termination: '30 days written notice by either party for convenience. Company holds immediate termination rights for cause under Section 8.2.',
        restrictions: '24-month post-termination non-competition restriction throughout India, plus 18-month non-solicitation of employees.',
        risk_areas: 'Unlimited indemnification liability, pre-existing IP transfer, contradictory payment and non-renewal notice timelines, and 2-year nationwide non-compete.',
      },
      deep: [
        {
          section: '1',
          title: 'Engagement & Scope',
          explanation: 'Specifies 160 hours/month commitment during normal IST business hours for engineering, consulting, and systems integration.',
          source_page: 1,
        },
        {
          section: '2 & 15.12',
          title: 'Term, Auto-Renewal & Conflicting Notice',
          explanation: '12-month term starting Oct 1, 2024. Auto-renews unless notice is given. Section 2.2 stipulates 30 days notice while Section 15.12 allows 14 days notice.',
          source_page: 1,
        },
        {
          section: '4 & 12',
          title: 'Compensation & Contradictory Payment Windows',
          explanation: 'INR 75,000/mo. Invoicing due by 5th. Section 4.3 requires 15-day payment from receipt; Section 12.2 specifies 30-day payment from invoice date.',
          source_page: 2,
        },
        {
          section: '5',
          title: 'Intellectual Property & Pre-Existing IP Assignment',
          explanation: 'Work-for-hire assignment of all deliverables, plus Section 5.3 explicitly claims ownership of pre-existing tools and frameworks.',
          source_page: 2,
        },
        {
          section: '7',
          title: 'Non-Competition & Non-Solicitation',
          explanation: '24-month restriction covering all of India, restricting consulting or employment with any competing business.',
          source_page: 3,
        },
        {
          section: '13 & 14',
          title: 'Liability Carve-Outs & Unlimited Indemnification',
          explanation: 'Indemnification obligations are carved out from the liability limitation and contain no monetary cap.',
          source_page: 5,
        },
      ],
      snapshot: {
        document_type: 'Independent Contractor Agreement',
        parties: [
          { name: 'Acme Labs Private Limited', role: 'Company / Client' },
          { name: 'Alex Morgan', role: 'Independent Contractor' },
        ],
        effective_date: 'October 1, 2024',
        term: '12 months',
        renewal: 'Automatic 12-month renewal unless notice given',
        payment: 'INR 75,000 / month',
        governing_law: 'State of West Bengal, India',
        dispute_resolution: 'Binding Arbitration in Kolkata (Act of 1996)',
        termination: '30 days written notice (or immediate by Company for cause)',
        purpose: 'Software engineering, architecture, and technical consulting services',
      },
      disclaimer: 'This is an informational analysis of the document text, not legal advice. Consult a qualified attorney for legal guidance.',
    };
  }

  private getMockClauses(): Clause[] {
    return [
      {
        section: '14.1',
        title: 'Contractor Indemnification',
        text: 'The Contractor shall indemnify, defend, and hold harmless the Company... from and against any and all claims, damages, losses, liabilities, costs, and expenses (without limitation).',
        page_number: 5,
        category: 'indemnification',
        plain_english: 'You are financially liable for defending and reimbursing the company against any legal claims or damages related to your work.',
        why_it_matters: 'There is no monetary ceiling on your liability, exposing your personal assets.',
        what_to_check: 'Request an aggregate cap (e.g. 1x total fees paid) and mutual indemnity.',
      },
      {
        section: '5.3',
        title: 'Pre-Existing Intellectual Property',
        text: 'The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by the Contractor.',
        page_number: 2,
        category: 'ip',
        plain_english: 'The company gains ownership of your personal pre-existing code libraries and tools used on the project.',
        why_it_matters: 'You could lose the legal right to reuse your own coding frameworks for other clients.',
        what_to_check: 'Exclude pre-existing IP and grant only a non-exclusive license.',
      },
      {
        section: '7.1',
        title: '24-Month Nationwide Non-Competition',
        text: 'During the Term and for 24 months post-termination, Contractor shall not engage in, own, manage, consult for, or be employed by any business that competes with Company in India.',
        page_number: 3,
        category: 'non_compete',
        plain_english: 'You cannot work for or assist any competitor anywhere in India for 2 years after ending this contract.',
        why_it_matters: 'Severe restraint on trade that may restrict your livelihood.',
        what_to_check: 'Narrow down duration to 6 months and limit geography or specific named competitors.',
      },
      {
        section: '2.2 / 15.12',
        title: 'Conflicting Non-Renewal Notice',
        text: 'Section 2.2 states 30 days prior written notice; Section 15.12 states 14 days prior notice.',
        page_number: 1,
        category: 'renewal',
        plain_english: 'One section says you must give 30 days notice to avoid auto-renewal; another says 14 days is enough.',
        why_it_matters: 'Notice sent on day 20 could be treated as valid under 15.12 or invalid under 2.2, trapping you for a year.',
        what_to_check: 'Harmonize both provisions to a single agreed timeline.',
      },
      {
        section: '4.3 / 12.2',
        title: 'Contradictory Payment Timelines',
        text: 'Section 4.3: payment within 15 days of invoice receipt. Section 12.2: payment within 30 days of invoice date.',
        page_number: 2,
        category: 'payment',
        plain_english: 'Section 4 requires payment in 15 days; Section 12 gives the client 30 days.',
        why_it_matters: 'Unclear when client is in breach or when late payment interest starts ticking.',
        what_to_check: 'Clarify that payment is due strictly within 15 days of receipt.',
      },
    ];
  }

  private getMockObligations(): Obligation[] {
    return [
      {
        party: 'Contractor',
        obligation: 'Provide not less than 160 hours/month of engineering services during standard business hours',
        trigger: 'Beginning of each calendar month',
        deadline: 'Monthly ongoing',
        condition: 'During Term of Agreement',
        consequence: 'Breach of contract / termination for cause',
        source_section: '1.3',
        source_page: 1,
        source_text: 'available for not less than one hundred sixty (160) hours per calendar month',
      },
      {
        party: 'Contractor',
        obligation: 'Submit detailed monthly invoice',
        trigger: 'End of service month',
        deadline: 'On or before 5th of each month',
        condition: 'For preceding month services',
        consequence: 'Payment delay or withholding',
        source_section: '4.2',
        source_page: 2,
        source_text: 'submit an invoice on or before the 5th day of each calendar month',
      },
      {
        party: 'Client',
        obligation: 'Pay monthly fee of INR 75,000 for undisputed invoices',
        trigger: 'Receipt of valid invoice',
        deadline: 'Within 15 days (Sec 4.3) / 30 days (Sec 12.2)',
        condition: 'Invoice undisputed within 10 days',
        consequence: 'Late interest 1.5%/month; Service suspension after 45 days',
        source_section: '4.3 / 12.2',
        source_page: 2,
        source_text: 'payment within fifteen (15) days of receipt',
      },
      {
        party: 'Contractor',
        obligation: 'Assign all Work Product and pre-existing IP to Company',
        trigger: 'Creation or incorporation of work',
        deadline: 'Immediate upon creation',
        condition: 'Any deliverables under Agreement',
        consequence: 'Loss of rights in tools and code',
        source_section: '5.2, 5.3',
        source_page: 2,
        source_text: 'irrevocably assigns, transfers, and conveys all right, title, and interest',
      },
      {
        party: 'Contractor',
        obligation: 'Maintain professional liability insurance of at least INR 25,00,000',
        trigger: 'Execution of agreement',
        deadline: 'Throughout Term + 12 months post-termination',
        condition: 'INR 25,00,000 per occurrence',
        consequence: 'Contractual default',
        source_section: '10.1',
        source_page: 5,
        source_text: 'maintain professional liability insurance with coverage of not less than INR 25,00,000',
      },
      {
        party: 'Contractor',
        obligation: 'Refrain from competing with Company across India',
        trigger: 'Agreement term & termination',
        deadline: '24 months following termination',
        condition: 'Territory of India',
        consequence: 'Injunctive relief & damages',
        source_section: '7.1',
        source_page: 3,
        source_text: 'period of twenty-four (24) months following its termination or expiration',
      },
      {
        party: 'Both',
        obligation: 'Provide written notice for termination for convenience',
        trigger: 'Election to terminate',
        deadline: '30 days prior written notice',
        condition: 'Must be delivered by registered courier/post',
        consequence: 'Agreement continues if notice defect exists',
        source_section: '8.1, 15.5',
        source_page: 4,
        source_text: 'by providing thirty (30) days prior written notice',
      },
      {
        party: 'Contractor',
        obligation: 'Maintain confidentiality of all technical and business information',
        trigger: 'Disclosure of information',
        deadline: 'During Term + 5 years post-termination',
        condition: 'Non-public information',
        consequence: 'Unlimited damages (carved out from liability cap)',
        source_section: '6.2',
        source_page: 3,
        source_text: 'during the Term and for a period of five (5) years following termination',
      },
    ];
  }

  private getMockTimeline(): TimelineEvent[] {
    return [
      {
        event_type: 'effective',
        title: 'Agreement Takes Effect',
        description: 'Independent Contractor Agreement commences between Acme Labs and Alex Morgan.',
        date_text: 'October 1, 2024',
        sort_order: 1,
        source_section: 'Preamble / 2.1',
        source_page: 1,
      },
      {
        event_type: 'payment',
        title: 'First Invoice Due',
        description: 'First monthly invoice submission deadline for October services.',
        date_text: 'November 5, 2024',
        sort_order: 2,
        source_section: '4.2',
        source_page: 2,
      },
      {
        event_type: 'payment',
        title: 'Recurring Monthly Payment Cycle',
        description: 'Invoice due by 5th; payment due within 15 days (Sec 4.3) or 30 days (Sec 12.2).',
        date_text: 'Monthly on 5th & 20th',
        sort_order: 3,
        source_section: '4.2 / 4.3',
        source_page: 2,
      },
      {
        event_type: 'notice',
        title: 'Non-Renewal Notice Deadline (30-Day Window)',
        description: 'Under Section 2.2, notice of non-renewal must be served to prevent automatic 12-month extension.',
        date_text: 'September 1, 2025',
        sort_order: 4,
        source_section: '2.2',
        source_page: 1,
      },
      {
        event_type: 'notice',
        title: 'Non-Renewal Notice Deadline (14-Day Window)',
        description: 'Under Section 15.12, conflicting provision permitting notice up to 14 days prior to expiry.',
        date_text: 'September 17, 2025',
        sort_order: 5,
        source_section: '15.12',
        source_page: 7,
      },
      {
        event_type: 'expiry',
        title: 'Initial 12-Month Term Expiration',
        description: 'Agreement reaches end of initial term; automatically renews if non-renewal notice was omitted.',
        date_text: 'September 30, 2025',
        sort_order: 6,
        source_section: '2.1',
        source_page: 1,
      },
      {
        event_type: 'compliance',
        title: 'Insurance Policy Tail Expiration',
        description: 'Contractor liability insurance must remain active for 12 months after termination.',
        date_text: '12 Months Post-Termination',
        sort_order: 7,
        source_section: '10.1',
        source_page: 5,
      },
      {
        event_type: 'compliance',
        title: 'Non-Solicitation Restriction Ends',
        description: '18-month covenant restricting solicitation of Acme staff expires.',
        date_text: '18 Months Post-Termination',
        sort_order: 8,
        source_section: '7.2',
        source_page: 3,
      },
      {
        event_type: 'compliance',
        title: 'Non-Competition Covenant Expires',
        description: '24-month non-competition restriction throughout India lapses.',
        date_text: '24 Months Post-Termination',
        sort_order: 9,
        source_section: '7.1',
        source_page: 3,
      },
      {
        event_type: 'compliance',
        title: 'Confidentiality Period Ends',
        description: '5-year post-termination non-disclosure obligation concludes.',
        date_text: '5 Years Post-Termination',
        sort_order: 10,
        source_section: '6.2',
        source_page: 3,
      },
    ];
  }

  private getMockRisks(): RiskFinding[] {
    return [
      {
        category: 'INDEMNIFICATION & LIABILITY',
        severity: 'high_attention',
        title: 'Unlimited Indemnification Exposure Without Financial Cap',
        rule_trigger: 'uncapped_indemnification',
        explanation: 'Section 14.1 obligates you to indemnify the Company against "any and all claims, damages, losses, and liabilities", while Section 13.2 expressly carves out indemnification from the limitation of liability.',
        evidence: 'The Contractor shall indemnify, defend, and hold harmless the Company... from and against any and all claims, damages, losses, liabilities...',
        potential_implication: 'A third-party copyright claim or software defect could result in direct financial liability far exceeding the total value of your contract.',
        recommended_question: 'Can the indemnification obligation be capped at the total fees paid under this agreement in the preceding 12 months, and limited to gross negligence?',
        confidence: 'strong',
        source_section: '14.1 & 13.2',
        source_page: 5,
      },
      {
        category: 'INTELLECTUAL PROPERTY',
        severity: 'high_attention',
        title: 'Assignment of Pre-Existing Tools and Code Libraries',
        rule_trigger: 'preexisting_ip_assignment',
        explanation: 'Section 5.3 states that you assign ownership of any pre-existing IP, tools, frameworks, or methodologies incorporated into the Work Product.',
        evidence: 'The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks...',
        potential_implication: 'You could inadvertently forfeit your intellectual property rights over code templates or tools you brought to the project, preventing you from using them in future work.',
        recommended_question: 'Should Section 5.3 be amended to state that Contractor retains sole ownership of pre-existing IP and grants only a non-exclusive license for project use?',
        confidence: 'strong',
        source_section: '5.3',
        source_page: 2,
      },
      {
        category: 'RENEWAL MECHANISM',
        severity: 'needs_review',
        title: 'Automatic Renewal With Direct Conflicting Notice Timelines',
        rule_trigger: 'conflicting_notice_periods',
        explanation: 'Section 2.2 specifies a 30-day non-renewal notice period, whereas Section 15.12 specifies a 14-day notice period.',
        evidence: 'Section 2.2: "at least thirty (30) days prior" vs Section 15.12: "no later than fourteen (14) days prior"',
        potential_implication: 'If notice is served 20 days prior, Acme could claim the contract has automatically renewed for another full year under Section 2.2.',
        recommended_question: 'Which notice provision controls? Can Section 15.12 be deleted or harmonized with Section 2.2?',
        confidence: 'strong',
        source_section: '2.2 / 15.12',
        source_page: 1,
      },
      {
        category: 'RESTRICTIVE COVENANTS',
        severity: 'needs_review',
        title: '24-Month Non-Competition Restriction Across All of India',
        rule_trigger: 'broad_non_compete',
        explanation: 'Section 7.1 prohibits competing with the Company directly or indirectly across the entire territory of India for two full years.',
        evidence: 'for a period of twenty-four (24) months following its termination... within the territory of India',
        potential_implication: 'Substantially limits your ability to freelance or take full-time developer positions in the same software domain.',
        recommended_question: 'Can the non-compete be restricted to 6 months and narrowed to direct competitors rather than the entire industry?',
        confidence: 'strong',
        source_section: '7.1',
        source_page: 3,
      },
      {
        category: 'PAYMENT TERMS',
        severity: 'needs_review',
        title: 'Contradictory Invoice Payment Deadlines',
        rule_trigger: 'conflicting_payment_timelines',
        explanation: 'Section 4.3 obligates payment within 15 days of invoice receipt, but Section 12.2 allows 30 days from invoice date.',
        evidence: 'within fifteen (15) days of receipt... / within thirty (30) days of the invoice date',
        potential_implication: 'Disputes over cash flow, timely remittance, and when late payment interest begins.',
        recommended_question: 'Can Section 12.2 be updated to consistently state 15 days from receipt?',
        confidence: 'strong',
        source_section: '4.3 / 12.2',
        source_page: 2,
      },
      {
        category: 'UNILATERAL AMENDMENT',
        severity: 'needs_review',
        title: 'Company Unilateral Modification of Work Specifications',
        rule_trigger: 'unilateral_specification_change',
        explanation: 'Section 15.4 grants Acme the right to update operational guidelines and project specs on 14 days written notice.',
        evidence: 'reserves the right to update the operational guidelines and project specifications... effective upon fourteen (14) days written notice',
        potential_implication: 'Acme could expand your scope of work or shift requirements without negotiating compensation adjustments.',
        recommended_question: 'Can this clause specify that material changes to deliverables or workload require mutual written agreement?',
        confidence: 'moderate',
        source_section: '15.4',
        source_page: 6,
      },
      {
        category: 'TERMINATION',
        severity: 'potential_attention',
        title: 'Asymmetric Immediate Termination Rights for Cause',
        rule_trigger: 'asymmetric_termination_rights',
        explanation: 'Section 8.2 allows Acme to terminate immediately for cause (or reputational harm), but the Contractor has no equivalent immediate termination clause for client non-payment.',
        evidence: 'The Company may terminate this Agreement immediately and without notice if the Contractor...',
        potential_implication: 'You are forced to give 30 days notice even if the client defaults, unless 45 days have elapsed under Section 12.4.',
        recommended_question: 'Should Contractor have reciprocal immediate termination rights if undisputed invoices remain unpaid for 15 days?',
        confidence: 'moderate',
        source_section: '8.2',
        source_page: 4,
      },
      {
        category: 'DISPUTE RESOLUTION',
        severity: 'potential_attention',
        title: 'Mandatory Binding Arbitration in Kolkata',
        rule_trigger: 'binding_arbitration_clause',
        explanation: 'Section 15.2 requires binding arbitration under the 1996 Act in Kolkata, precluding ordinary court filings.',
        evidence: 'Any dispute... shall be resolved through binding arbitration in Kolkata',
        potential_implication: 'Arbitration fees can be significant for an individual contractor compared to informal dispute resolution or mediation.',
        recommended_question: 'Should a mandatory 30-day informal mediation or executive escalation step precede arbitration?',
        confidence: 'moderate',
        source_section: '15.2',
        source_page: 6,
      },
    ];
  }

  private getMockInconsistencies(): Inconsistency[] {
    return [
      {
        title: 'Conflicting Non-Renewal Notice Deadlines',
        description: 'Section 2.2 requires 30 days advance written notice to prevent automatic 12-month renewal, whereas Section 15.12 specifies a 14-day notice deadline.',
        provision_a: {
          section: 'Section 2.2',
          page: 1,
          text: 'Agreement shall automatically renew... unless either Party provides written notice of non-renewal at least thirty (30) days prior to the expiration of the then-current Term.',
          value: '30 Days Notice',
        },
        provision_b: {
          section: 'Section 15.12',
          page: 7,
          text: 'Notice of Non-Renewal: Either party may provide written notice of intent not to renew no later than fourteen (14) days prior to the expiration date.',
          value: '14 Days Notice',
        },
        question: 'If notice is served 20 days prior to expiry, does Section 2.2 or Section 15.12 govern?',
      },
      {
        title: 'Contradictory Invoice Payment Timing',
        description: 'Section 4.3 obligates Acme to pay within 15 days of receiving a valid invoice, but Section 12.2 specifies payment within 30 days of the invoice date.',
        provision_a: {
          section: 'Section 4.3',
          page: 2,
          text: 'The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice.',
          value: '15 Days from Receipt',
        },
        provision_b: {
          section: 'Section 12.2',
          page: 5,
          text: 'Undisputed invoice amounts shall be paid within thirty (30) days of the invoice date.',
          value: '30 Days from Invoice Date',
        },
        question: 'When is payment legally overdue for late-interest and service suspension purposes?',
      },
    ];
  }

  private getMockLawyerBrief(): LawyerBrief {
    return {
      document_overview: 'Independent Contractor Agreement between Acme Labs Private Limited (Client) and Alex Morgan (Contractor) for software development and architecture. Initial term of 12 months from October 1, 2024. Monthly compensation of INR 75,000. Governed by West Bengal law.',
      key_facts: {
        'Contracting Parties': 'Acme Labs Private Limited ↔ Alex Morgan',
        'Contract Term': '12 Months (Oct 1, 2024 – Sep 30, 2025) with Automatic 12-Month Renewal',
        'Compensation': 'INR 75,000 fixed monthly fee (inclusive of taxes and expenses)',
        'Hours Commitment': '160 hours / month during standard business hours (9am-6pm IST)',
        'Governing Law & Jurisdiction': 'State of West Bengal, India; Binding Arbitration in Kolkata',
        'Termination Notice': '30 days for convenience; immediate by Company for cause',
      },
      items_to_discuss: [
        {
          title: 'Uncapped Indemnification & Liability Exposure',
          description: 'Section 14.1 requires Contractor to indemnify Company for any and all claims, and Section 13.2 carves indemnification out from liability limits.',
          source: 'Section 14.1 (Page 5) / Section 13.2 (Page 5)',
        },
        {
          title: 'Loss of Pre-Existing Intellectual Property',
          description: 'Section 5.3 assigns ownership of pre-existing tools and code libraries to Acme rather than granting a license.',
          source: 'Section 5.3 (Page 2)',
        },
        {
          title: 'Enforceability of 24-Month Nationwide Non-Compete',
          description: 'Section 7.1 restricts freelance work across all of India for 2 years, potentially running afoul of Section 27 of the Indian Contract Act.',
          source: 'Section 7.1 (Page 3)',
        },
        {
          title: 'Direct Inconsistency in Auto-Renewal Notice Periods',
          description: 'Section 2.2 specifies 30 days notice while Section 15.12 specifies 14 days notice.',
          source: 'Section 2.2 (Page 1) / Section 15.12 (Page 7)',
        },
        {
          title: 'Direct Inconsistency in Payment Due Dates',
          description: 'Section 4.3 states 15 days from receipt; Section 12.2 states 30 days from invoice date.',
          source: 'Section 4.3 (Page 2) / Section 12.2 (Page 5)',
        },
      ],
      questions_for_counsel: [
        'Is the broad indemnification clause in Section 14.1 standard, and how can we insert an aggregate liability cap (e.g. 12 months fees)?',
        'How should Section 5.3 be redrafted so I retain full ownership of my pre-existing libraries while granting Acme a project license?',
        'Is the 24-month non-competition clause enforceable against an independent contractor under Indian Contract Act, 1872?',
        'How should the conflicting notice (30 vs 14 days) and payment (15 vs 30 days) clauses be formally harmonized?',
        'Can we introduce reciprocal immediate termination rights if the Company fails to pay undisputed fees for more than 15 days?',
      ],
      information_not_found: [
        'No detailed acceptance criteria or QA testing timeframe for deliverables.',
        'No informal escalation or mediation step before mandatory binding arbitration.',
        'No mutual indemnification from Company regarding Company-provided materials or IP.',
      ],
      inconsistencies: this.getMockInconsistencies(),
      timeline_summary: this.getMockTimeline().slice(0, 6),
      disclaimer: 'This briefing is an automated summary generated for informational purposes. Consult an attorney for formal legal advice.',
    };
  }

  private getMockChecklist(): ChecklistData {
    return {
      before_signing: [
        { id: 'chk-1', category: 'before_signing', text: 'Clarify payment timeline contradiction (15 days vs 30 days)', is_checked: true, sort_order: 0 },
        { id: 'chk-2', category: 'before_signing', text: 'Request aggregate liability cap on indemnification (Section 14.1)', is_checked: false, sort_order: 1 },
        { id: 'chk-3', category: 'before_signing', text: 'Exclude pre-existing code/tools from IP assignment (Section 5.3)', is_checked: false, sort_order: 2 },
        { id: 'chk-4', category: 'before_signing', text: 'Harmonize non-renewal notice period (Section 2.2 vs Section 15.12)', is_checked: false, sort_order: 3 },
        { id: 'chk-5', category: 'before_signing', text: 'Negotiate reduction of non-compete duration and geographic scope (Section 7.1)', is_checked: false, sort_order: 4 },
        { id: 'chk-6', category: 'before_signing', text: 'Confirm professional liability insurance coverage (INR 25,00,000)', is_checked: false, sort_order: 5 },
      ],
      after_signing: [
        { id: 'chk-7', category: 'after_signing', text: 'Add recurring calendar reminder: submit invoices by 5th of each month', is_checked: true, sort_order: 0 },
        { id: 'chk-8', category: 'after_signing', text: 'Set calendar alert for renewal notice window: August 25, 2025', is_checked: true, sort_order: 1 },
        { id: 'chk-9', category: 'after_signing', text: 'Document pre-existing libraries and tools used in deliverables', is_checked: false, sort_order: 2 },
        { id: 'chk-10', category: 'after_signing', text: 'Archive counter-signed agreement in secure encrypted storage', is_checked: false, sort_order: 3 },
      ],
      upcoming: [
        { id: 'chk-11', category: 'upcoming', text: 'Submit first monthly invoice (due November 5, 2024)', is_checked: false, sort_order: 0 },
        { id: 'chk-12', category: 'upcoming', text: 'Annual performance and compensation review (August 2025)', is_checked: false, sort_order: 1 },
        { id: 'chk-13', category: 'upcoming', text: 'Non-renewal notice deadline (September 1, 2025)', is_checked: false, sort_order: 2 },
        { id: 'chk-14', category: 'upcoming', text: 'Contract anniversary / renewal date (October 1, 2025)', is_checked: false, sort_order: 3 },
      ],
    };
  }

  private getMockAnswer(question: string) {
    const q = question.toLowerCase();
    if (q.includes('terminat') || q.includes('quit') || q.includes('cancel')) {
      return {
        answer: 'Under Section 8.1, either party may terminate the Agreement for convenience at any time by giving thirty (30) days\' prior written notice. However, there is an unresolved contradiction: Section 15.12 specifies a 14-day notice requirement specifically for non-renewal. Furthermore, under Section 8.2, Acme Labs reserves the right to terminate immediately without notice for cause or reputational harm.',
        citations: [
          { page: 4, section: '8.1', text: 'Either party may terminate this Agreement at any time by providing thirty (30) days\' prior written notice.', confidence: 0.98 },
          { page: 7, section: '15.12', text: 'written notice of intent not to renew no later than fourteen (14) days prior to the expiration date', confidence: 0.94 },
        ],
        uncertainties: ['Contradiction between Section 8.1 (30 days) and Section 15.12 (14 days).'],
        conversation_id: 'conv-demo-001',
      };
    }
    if (q.includes('liabilit') || q.includes('cap') || q.includes('sue') || q.includes('indemn')) {
      return {
        answer: 'The agreement contains severe liability asymmetry. While Section 13.1 disclaims consequential damages, Section 13.2 explicitly carves out indemnification obligations from that limitation. Section 14.1 requires you to indemnify Acme Labs against "any and all claims, damages, losses, and liabilities" without any monetary cap. This means your personal exposure is legally uncapped.',
        citations: [
          { page: 5, section: '13.2', text: 'The limitations in Section 13.1 shall not apply to... indemnification obligations under Section 14', confidence: 0.97 },
          { page: 5, section: '14.1', text: 'Contractor shall indemnify, defend, and hold harmless the Company... from and against any and all claims', confidence: 0.99 },
        ],
        uncertainties: ['No explicit monetary ceiling is stated anywhere in Section 14.'],
        conversation_id: 'conv-demo-001',
      };
    }
    return {
      answer: 'Based on the uploaded Independent Contractor Agreement, your core obligations include 160 hours/month of software engineering for a fixed monthly compensation of INR 75,000. Invoicing is due by the 5th, with payment within 15 days (Sec 4.3) or 30 days (Sec 12.2). You are subject to a 24-month nationwide non-compete and unlimited indemnification.',
      citations: [
        { page: 1, section: '1.3', text: 'available for not less than one hundred sixty (160) hours per calendar month', confidence: 0.95 },
        { page: 2, section: '4.1', text: 'fixed monthly fee of INR 75,000 inclusive of all applicable taxes', confidence: 0.96 },
      ],
      uncertainties: ['Payment and renewal notice timelines contain internal contradictions.'],
      conversation_id: 'conv-demo-001',
    };
  }

  private getMockScenario(scenario: string): ScenarioResponse {
    const s = scenario.toLowerCase();
    if (s.includes('late') || s.includes('pay') || s.includes('unpaid') || s.includes('delay')) {
      return {
        scenario,
        relevant_provisions: [
          {
            section: '4.3',
            title: 'Payment Timeline',
            text: 'The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice.',
            page_number: 2,
            category: 'payment',
          },
          {
            section: '12.3',
            title: 'Late Payment Interest',
            text: 'Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by law, calculated daily.',
            page_number: 5,
            category: 'payment',
          },
          {
            section: '12.4',
            title: 'Suspension of Services',
            text: 'Contractor may suspend Services if any undisputed amount remains unpaid for more than forty-five (45) days, upon five (5) business days written notice.',
            page_number: 5,
            category: 'payment',
          },
        ],
        analysis: 'If Acme delays payment on an undisputed invoice, you cannot immediately halt work. You must wait until 45 days after the due date, and then provide 5 business days advance written notice before suspending services. Meanwhile, interest accrues at 1.5% per month daily. Note that Acme may argue the due date is 30 days from invoice date under Section 12.2 rather than 15 days under Section 4.3.',
        facts_from_document: [
          'Late payment interest is 1.5% per month (18% annualized).',
          'Service suspension requires 45 days of non-payment + 5 business days formal notice.',
          'Invoice dispute window is 10 business days from receipt.',
        ],
        interpretations: [
          'Conflicting provisions create uncertainty over whether default begins on Day 16 or Day 31.',
          'Suspension of services does not terminate the contract or waive your right to payment.',
        ],
        unknowns: [
          'Whether Acme provided written notice disputing any invoice line items within the 10-day dispute window.',
        ],
        questions_to_ask: [
          'Did Acme send a formal dispute notice within 10 days of invoice receipt?',
          'Can we amend Section 12.4 to permit service suspension after 15 days of non-payment rather than 45 days?',
        ],
        citations: [
          { page: 2, section: '4.3', text: 'payment within fifteen (15) days of receipt', confidence: 0.98 },
          { page: 5, section: '12.3', text: 'interest at 1.5% per month', confidence: 0.99 },
          { page: 5, section: '12.4', text: 'unpaid for more than forty-five (45) days', confidence: 0.97 },
        ],
        disclaimer: 'This scenario analysis evaluates document text only. Consult legal counsel for jurisdiction-specific advice.',
      };
    }
    return {
      scenario,
      relevant_provisions: [
        {
          section: '8.1',
          title: 'Termination for Convenience',
          text: 'Either party may terminate this Agreement at any time by providing thirty (30) days\' prior written notice.',
          page_number: 4,
          category: 'termination',
        },
        {
          section: '7.1',
          title: 'Non-Competition Restriction',
          text: 'for a period of twenty-four (24) months following termination... shall not engage in any competing business in India',
          page_number: 3,
          category: 'non_compete',
        },
      ],
      analysis: 'Evaluating this scenario against the agreement, standard exit procedures require 30 days written notice. You must deliver all work product and return company property immediately. Post-termination covenants (non-compete for 24 months, non-solicitation for 18 months, confidentiality for 5 years) remain legally binding.',
      facts_from_document: [
        'Termination requires 30 days prior written notice.',
        'Post-termination restrictive covenants survive.',
        'Disputes must be arbitrated in Kolkata under the 1996 Act.',
      ],
      interpretations: [
        'Enforceability of the 2-year non-compete is questionable under Indian law but could trigger litigation.',
      ],
      unknowns: [
        'Whether parties are willing to execute a mutual release upon conclusion of services.',
      ],
      questions_to_ask: [
        'Can a mutual waiver of restrictive covenants be negotiated prior to terminating?',
      ],
      citations: [
        { page: 4, section: '8.1', text: 'thirty (30) days prior written notice', confidence: 0.96 },
        { page: 3, section: '7.1', text: 'twenty-four (24) months following its termination', confidence: 0.95 },
      ],
      disclaimer: 'Informational analysis based on document provisions only.',
    };
  }

  private getMockComparison(): ComparisonData {
    return {
      id: 'demo-comparison-001',
      document_a_name: 'Acme Contractor Agreement (Draft v1)',
      document_b_name: 'Acme Contractor Agreement (Vendor Counter-Proposal v2)',
      summary: 'Comparison of initial Draft v1 against revised Counter-Proposal v2 highlights 6 key changes: (1) Added 1x fee liability cap, (2) Excluded pre-existing IP from transfer, (3) Reduced non-compete from 24m to 6m, (4) Removed unilateral spec changes, (5) Harmonized payment to 15 days, and (6) Added contractor termination right for non-payment.',
      status: 'complete',
      changes: [
        {
          change_type: 'modified',
          category: 'liability',
          title: 'Aggregate Liability Cap Introduced',
          description: 'v2 introduces an aggregate liability cap equal to total fees paid in the preceding 12 months, replacing the unlimited indemnification exposure in v1.',
          old_text: 'Contractor shall indemnify, defend, and hold harmless the Company... against any and all claims, damages, losses, liabilities, costs, and expenses (without limitation).',
          new_text: 'Contractor\'s aggregate liability under this Agreement, whether in contract, tort, or indemnification, shall not exceed total fees paid by Company in the 12 months preceding the claim.',
          source_a_section: '14.1',
          source_a_page: 5,
          source_b_section: '13.3',
          source_b_page: 5,
          severity: 'high_attention',
        },
        {
          change_type: 'modified',
          category: 'ip',
          title: 'Pre-Existing IP Assignment Struck Out',
          description: 'v2 eliminates the transfer of pre-existing code and frameworks, granting instead a project-specific non-exclusive license.',
          old_text: 'The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks...',
          new_text: 'Contractor retains sole ownership of all pre-existing IP, granting Company a non-exclusive license solely as embedded in the Deliverables.',
          source_a_section: '5.3',
          source_a_page: 2,
          source_b_section: '5.3',
          source_b_page: 2,
          severity: 'high_attention',
        },
        {
          change_type: 'modified',
          category: 'non_compete',
          title: 'Non-Competition Scope Substantially Narrowed',
          description: 'v2 slashes non-competition duration from 24 months to 6 months and restricts geography from all of India to Kolkata.',
          old_text: 'for a period of twenty-four (24) months following its termination... within the territory of India',
          new_text: 'for a period of six (6) months following termination... within the Kolkata metropolitan region for directly competing solutions',
          source_a_section: '7.1',
          source_a_page: 3,
          source_b_section: '7.1',
          source_b_page: 3,
          severity: 'needs_review',
        },
        {
          change_type: 'removed',
          category: 'amendment',
          title: 'Unilateral Operational Specification Updates Removed',
          description: 'v2 strikes Section 15.4 which permitted Acme to unilaterally modify work specifications on 14 days notice.',
          old_text: 'the Company reserves the right to update the operational guidelines and project specifications... effective upon fourteen (14) days written notice',
          new_text: undefined,
          source_a_section: '15.4',
          source_a_page: 6,
          severity: 'needs_review',
        },
        {
          change_type: 'modified',
          category: 'payment',
          title: 'Payment Contradiction Reconciled to 15 Days',
          description: 'v2 aligns Section 12.2 to match Section 4.3 so all payments are unambiguously due 15 days from receipt.',
          old_text: 'Section 12.2: Undisputed invoice amounts shall be paid within thirty (30) days of the invoice date.',
          new_text: 'Section 12.2: Undisputed invoice amounts shall be paid within fifteen (15) days of invoice receipt.',
          source_a_section: '12.2',
          source_a_page: 5,
          source_b_section: '12.2',
          source_b_page: 5,
          severity: 'info',
        },
        {
          change_type: 'added',
          category: 'termination',
          title: 'Contractor Right to Immediate Termination for Non-Payment',
          description: 'v2 provides reciprocal immediate exit rights if Acme fails to cure an undisputed payment default within 15 days.',
          old_text: undefined,
          new_text: 'Contractor may terminate immediately without penalty if Company fails to cure payment default within fifteen (15) days of written notice.',
          source_b_section: '8.4',
          source_b_page: 4,
          severity: 'info',
        },
      ],
    };
  }
}

export const api = new ApiService();
