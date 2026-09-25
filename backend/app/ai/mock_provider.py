"""Mock AI Provider — returns realistic, deterministic responses for demo mode.

This provider enables the full application to function without any API key.
All responses are structured, grounded in the demo contract, and follow
the same output schemas as real AI responses.
"""

import json
import hashlib
from app.ai.provider import LLMProvider, LLMResponse


class MockProvider(LLMProvider):
    """Deterministic mock provider for demo/development."""

    @property
    def provider_name(self) -> str:
        return "mock"

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> LLMResponse:
        # Use hash of user prompt to provide consistent responses
        response = self._get_mock_response(user_prompt, context)
        return LLMResponse(
            content=response,
            model="mock-v1",
            usage={"prompt_tokens": 0, "completion_tokens": 0},
        )

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> dict:
        response = self._get_mock_json_response(user_prompt, context)
        return response

    def _get_mock_response(self, prompt: str, context: str) -> str:
        """Return contextual mock responses based on prompt keywords."""
        prompt_lower = prompt.lower()

        if "terminat" in prompt_lower:
            return (
                "According to Section 8.1 of the agreement, either party may terminate "
                "this Agreement at any time by providing thirty (30) days' prior written "
                "notice to the other party. However, Section 15.12 states that either party "
                "may provide written notice of intent not to renew no later than fourteen (14) "
                "days prior to expiration. These two provisions reference different notice "
                "periods, which may warrant clarification.\n\n"
                "If termination occurs 14 days before expiry, Section 8.1 would suggest "
                "insufficient notice (requiring 30 days), while Section 15.12 appears to "
                "allow a 14-day notice specifically for non-renewal. Which provision applies "
                "may depend on whether the action is characterized as termination or non-renewal.\n\n"
                "Note: This is an informational analysis of the document text, not legal advice."
            )

        if "liabilit" in prompt_lower or "cap" in prompt_lower:
            return (
                "The agreement addresses liability in two key sections:\n\n"
                "Section 13 (Limitation of Liability) excludes indirect, incidental, special, "
                "consequential, or punitive damages. However, Section 13.2 carves out exceptions "
                "for: (a) confidentiality breaches, (b) IP breaches, (c) indemnification obligations, "
                "and (d) willful misconduct.\n\n"
                "Section 14 (Indemnification) requires the Contractor to indemnify the Company "
                "against 'any and all claims, damages, losses, liabilities, costs, and expenses.' "
                "This indemnification does not appear to contain an explicit monetary cap.\n\n"
                "The combination of broad indemnification and the carve-out from limitation of "
                "liability means the Contractor's financial exposure may not be capped for "
                "certain categories of claims.\n\n"
                "[Page 5 · Section 13] [Page 5 · Section 14.1]\n\n"
                "Note: This is an informational analysis. Consult a qualified legal professional "
                "for advice about your specific situation."
            )

        if "payment" in prompt_lower or "paid" in prompt_lower or "invoice" in prompt_lower:
            return (
                "The agreement contains provisions about payment in two sections that appear to "
                "reference different timelines:\n\n"
                "Section 4.3 states: 'The Company shall make payment within fifteen (15) days "
                "of receipt of a valid and undisputed invoice.'\n\n"
                "Section 12.2 states: 'Undisputed amounts shall be paid within thirty (30) days "
                "of the invoice date.'\n\n"
                "The Contractor must submit invoices by the 5th of each month (Section 4.2). "
                "The monthly fee is INR 75,000 (Section 4.1).\n\n"
                "The difference between 15-day and 30-day payment terms may warrant clarification.\n\n"
                "[Page 2 · Section 4.3] [Page 5 · Section 12.2]"
            )

        if "ip" in prompt_lower or "intellectual property" in prompt_lower or "work product" in prompt_lower:
            return (
                "The agreement contains broad intellectual property provisions in Section 5:\n\n"
                "Section 5.1-5.2: All Work Product created in connection with the Services "
                "becomes the sole and exclusive property of the Company, including all IP rights.\n\n"
                "Section 5.3: Notably, the Contractor also assigns pre-existing intellectual "
                "property ('Pre-Existing IP') that is incorporated into or used in connection "
                "with the Work Product. The Company receives an 'unrestricted, perpetual, "
                "irrevocable, worldwide, royalty-free license' to this Pre-Existing IP.\n\n"
                "This is broader than typical work-for-hire arrangements, as it may affect "
                "the Contractor's ownership of tools, libraries, or frameworks developed "
                "prior to this engagement.\n\n"
                "[Page 2 · Section 5.1] [Page 3 · Section 5.3]"
            )

        if "renew" in prompt_lower:
            return (
                "According to Section 2.2, the agreement automatically renews for successive "
                "twelve (12) month periods unless either party provides written notice of "
                "non-renewal at least thirty (30) days prior to expiration.\n\n"
                "However, Section 15.12 states that either party may provide notice of intent "
                "not to renew no later than fourteen (14) days prior to expiration.\n\n"
                "These provisions appear to set different deadlines for the non-renewal notice "
                "(30 days vs. 14 days), which may create ambiguity about when notice must "
                "be given.\n\n"
                "[Page 1 · Section 2.2] [Page 7 · Section 15.12]"
            )

        if "confidential" in prompt_lower:
            return (
                "Section 6 addresses confidentiality obligations:\n\n"
                "The Contractor must protect Confidential Information during the term and "
                "for five (5) years after termination or expiration (Section 6.2).\n\n"
                "Confidential Information includes business plans, financial data, customer "
                "lists, technical specifications, trade secrets, marketing strategies, and "
                "product roadmaps (Section 6.1).\n\n"
                "Standard exceptions apply: publicly available information, prior knowledge, "
                "independent development, and legal compulsion (Section 6.4).\n\n"
                "[Page 3 · Section 6.2]"
            )

        # Default response
        return (
            "Based on the uploaded document, I can provide the following analysis. "
            "The document appears to be an Independent Contractor Agreement between "
            "Acme Labs Pvt. Ltd. and Alex Morgan, effective October 1, 2024, "
            "for a term of 12 months with automatic renewal.\n\n"
            "Key provisions include payment terms (INR 75,000/month), IP assignment, "
            "confidentiality, non-competition, termination, and indemnification.\n\n"
            "For a more specific answer, please ask about a particular provision, "
            "obligation, or clause.\n\n"
            "Note: This is an informational analysis, not legal advice."
        )

    def _get_mock_json_response(self, prompt: str, context: str) -> dict:
        """Return structured mock JSON for analysis endpoints."""
        return get_mock_analysis_data()


def get_mock_analysis_data() -> dict:
    """Return comprehensive mock analysis for the demo contract."""
    return {
        "snapshot": {
            "document_type": "Independent Contractor Agreement",
            "parties": [
                {"name": "Acme Labs Private Limited", "role": "Company / Client"},
                {"name": "Alex Morgan", "role": "Contractor"},
            ],
            "effective_date": "October 1, 2024",
            "term": "12 months",
            "renewal": "Automatic renewal for successive 12-month periods unless notice given",
            "payment": "INR 75,000 per month",
            "governing_law": "West Bengal, India",
            "dispute_resolution": "Binding arbitration in Kolkata under Arbitration and Conciliation Act, 1996",
            "termination": "30 days' written notice by either party (Section 8.1); Immediate by Company for cause (Section 8.2)",
            "purpose": "Software development, technical consulting, and related professional services",
        },
        "summary": {
            "quick": [
                "12-month contractor agreement between Acme Labs and Alex Morgan for software development services.",
                "Monthly compensation of INR 75,000, payable upon invoice submission by the 5th of each month.",
                "Broad IP assignment — all work product and incorporated pre-existing IP transfers to the Company.",
                "Automatic renewal unless 30 days' notice given (but Section 15.12 says 14 days).",
                "Non-competition restriction for 24 months post-termination within India.",
                "Indemnification required from Contractor with no apparent monetary cap.",
                "Confidentiality obligations survive for 5 years after agreement ends.",
                "Governed by West Bengal law; disputes resolved by binding arbitration in Kolkata.",
            ],
            "standard": {
                "purpose": "This is an Independent Contractor Agreement engaging Alex Morgan to provide software development, technical consulting, and related services to Acme Labs Pvt. Ltd.",
                "parties": "Acme Labs Private Limited (Company/Client) based in Kolkata, and Alex Morgan (Contractor) also in Kolkata.",
                "compensation": "The Contractor receives INR 75,000 per month. Invoices must be submitted by the 5th of each month. Note: Payment timelines differ between Section 4 (15 days) and Section 12 (30 days).",
                "term_and_renewal": "The initial term is 12 months from October 1, 2024. The agreement automatically renews for 12-month periods. Non-renewal notice periods differ: Section 2.2 requires 30 days, Section 15.12 requires only 14 days.",
                "ip_and_confidentiality": "All work product becomes Company property. The agreement also assigns pre-existing IP incorporated into work product — a broader provision than typical. Confidentiality obligations last 5 years post-termination.",
                "termination": "Either party can terminate with 30 days' notice. The Company can also terminate immediately for cause. Upon termination, the Contractor must return all materials and deliver work product.",
                "restrictions": "The Contractor is subject to a 24-month non-competition restriction (India-wide) and an 18-month non-solicitation restriction after termination.",
                "risk_areas": "Key areas to review include: the absence of an explicit liability cap on indemnification, the broad IP assignment including pre-existing IP, the automatic renewal mechanism, conflicting payment and notice periods, and the scope of non-competition restrictions.",
            },
            "deep": [
                {
                    "section": "1",
                    "title": "Engagement and Scope",
                    "explanation": "Defines the scope of services: software development, consulting, architecture, API development, documentation, and related tasks. The Contractor must be available 160 hours/month during standard business hours.",
                    "source_page": 1,
                },
                {
                    "section": "2",
                    "title": "Term and Duration",
                    "explanation": "12-month initial term from October 1, 2024. Automatically renews for successive 12-month periods unless either party provides 30 days' notice of non-renewal. However, Section 15.12 states 14 days for non-renewal notice.",
                    "source_page": 1,
                },
                {
                    "section": "4",
                    "title": "Compensation and Payment",
                    "explanation": "INR 75,000 monthly fee, inclusive of expenses. Invoice due by the 5th. Payment within 15 days of valid invoice. All payments via electronic bank transfer.",
                    "source_page": 2,
                },
                {
                    "section": "5",
                    "title": "Intellectual Property",
                    "explanation": "All Work Product is Company property. The Contractor irrevocably assigns all IP rights. Pre-existing IP incorporated into work also transfers — this is notably broader than standard provisions.",
                    "source_page": 2,
                },
                {
                    "section": "6",
                    "title": "Confidentiality",
                    "explanation": "Broad definition of Confidential Information. 5-year post-termination obligation. Standard exceptions for public info, prior knowledge, independent development, and legal compulsion.",
                    "source_page": 3,
                },
                {
                    "section": "7",
                    "title": "Non-Competition and Non-Solicitation",
                    "explanation": "24-month non-compete covering all of India. 18-month non-solicitation of employees/contractors. These restrictions apply post-termination.",
                    "source_page": 3,
                },
                {
                    "section": "8",
                    "title": "Termination",
                    "explanation": "30 days' written notice by either party. Company can terminate immediately for material breach, insolvency, criminal conviction, or reputational harm. Post-termination: cease work, return materials, deliver work product.",
                    "source_page": 4,
                },
                {
                    "section": "12",
                    "title": "Payment Disputes and Late Fees",
                    "explanation": "Disputed invoices: 10-day notice window, 30-day resolution period. Undisputed amounts: 30-day payment (conflicts with Section 4's 15-day term). Late interest: 1.5% per month. Service suspension after 45 days of non-payment.",
                    "source_page": 5,
                },
                {
                    "section": "13-14",
                    "title": "Liability and Indemnification",
                    "explanation": "Exclusion of indirect/consequential damages, but carved out for confidentiality breaches, IP breaches, indemnification, and willful misconduct. The Contractor must indemnify the Company against all claims — no apparent monetary cap.",
                    "source_page": 5,
                },
                {
                    "section": "15",
                    "title": "General Provisions",
                    "explanation": "West Bengal governing law. Mandatory binding arbitration in Kolkata. Company can unilaterally update operational guidelines with 14-day notice. Assignment restriction on Contractor but not Company. Key sections survive termination.",
                    "source_page": 6,
                },
            ],
        },
        "obligations": [
            {
                "party": "Contractor",
                "obligation": "Perform Services in a professional manner consistent with industry standards",
                "trigger": "Agreement execution",
                "deadline": "Ongoing during Term",
                "condition": None,
                "consequence": "Potential breach and termination for cause",
                "source_section": "1.2",
                "source_page": 1,
                "source_text": "The Contractor shall perform the Services in a professional and workmanlike manner",
            },
            {
                "party": "Contractor",
                "obligation": "Submit monthly invoice",
                "trigger": "End of each calendar month",
                "deadline": "By the 5th of the following month",
                "condition": "Services rendered during preceding month",
                "consequence": "Payment may not be processed",
                "source_section": "4.2",
                "source_page": 2,
                "source_text": "The Contractor shall submit an invoice to the Company on or before the 5th day of each calendar month",
            },
            {
                "party": "Client",
                "obligation": "Make payment for undisputed invoices",
                "trigger": "Receipt of valid invoice",
                "deadline": "Within 15 days (Section 4.3) / 30 days (Section 12.2)",
                "condition": "Invoice is valid and undisputed",
                "consequence": "Late fees of 1.5% per month; Contractor may suspend services after 45 days",
                "source_section": "4.3 / 12.2",
                "source_page": 2,
                "source_text": "within fifteen (15) days of receipt of a valid and undisputed invoice",
            },
            {
                "party": "Contractor",
                "obligation": "Assign all Work Product IP to Company",
                "trigger": "Creation of Work Product",
                "deadline": "Immediately upon creation",
                "condition": "Work done in connection with Services",
                "consequence": "IP ownership vests in Company",
                "source_section": "5.2",
                "source_page": 2,
                "source_text": "irrevocably assigns and transfers to the Company all right, title, and interest",
            },
            {
                "party": "Contractor",
                "obligation": "Maintain confidentiality of Company information",
                "trigger": "Access to Confidential Information",
                "deadline": "During term + 5 years post-termination",
                "condition": "Information qualifies as Confidential",
                "consequence": "Potential breach and liability",
                "source_section": "6.2",
                "source_page": 3,
                "source_text": "shall not, during the Term and for a period of five (5) years following",
            },
            {
                "party": "Contractor",
                "obligation": "Non-competition restriction",
                "trigger": "Termination or expiration",
                "deadline": "24 months post-termination",
                "condition": "Within the territory of India",
                "consequence": "Restriction on competing business activities",
                "source_section": "7.1",
                "source_page": 3,
                "source_text": "for a period of twenty-four (24) months following its termination",
            },
            {
                "party": "Contractor",
                "obligation": "Non-solicitation of Company personnel",
                "trigger": "Termination or expiration",
                "deadline": "18 months post-termination",
                "condition": None,
                "consequence": "Restriction on soliciting employees/contractors",
                "source_section": "7.2",
                "source_page": 3,
                "source_text": "for a period of eighteen (18) months following termination",
            },
            {
                "party": "Both",
                "obligation": "Provide termination notice",
                "trigger": "Decision to terminate",
                "deadline": "30 days' prior written notice",
                "condition": None,
                "consequence": "Agreement terminates after notice period",
                "source_section": "8.1",
                "source_page": 4,
                "source_text": "by providing thirty (30) days' prior written notice",
            },
            {
                "party": "Contractor",
                "obligation": "Return Company property upon termination",
                "trigger": "Termination or expiration",
                "deadline": "Immediately",
                "condition": None,
                "consequence": "Obligation survives termination",
                "source_section": "8.3",
                "source_page": 4,
                "source_text": "immediately cease all work; return all Company property",
            },
            {
                "party": "Contractor",
                "obligation": "Maintain professional liability insurance",
                "trigger": "During term",
                "deadline": "Ongoing + 12 months post-termination",
                "condition": "Not less than INR 25,00,000 per occurrence",
                "consequence": "Must provide evidence upon request",
                "source_section": "10.1",
                "source_page": 5,
                "source_text": "maintain professional liability insurance with coverage of not less than INR 25,00,000",
            },
            {
                "party": "Contractor",
                "obligation": "Comply with data protection laws",
                "trigger": "Processing personal data",
                "deadline": "Ongoing",
                "condition": "Including DPDP Act, 2023",
                "consequence": "No cross-border data transfer without consent",
                "source_section": "11.1",
                "source_page": 5,
                "source_text": "comply with all applicable data protection and privacy laws",
            },
            {
                "party": "Contractor",
                "obligation": "Indemnify Company against claims",
                "trigger": "Claims arising from Contractor's actions/omissions",
                "deadline": "As claims arise",
                "condition": "Including breach, negligence, IP infringement, non-compliance",
                "consequence": "Financial obligation — no apparent cap",
                "source_section": "14.1",
                "source_page": 5,
                "source_text": "shall indemnify, defend, and hold harmless the Company",
            },
        ],
        "timeline": [
            {
                "event_type": "effective",
                "title": "Agreement Commences",
                "description": "Independent Contractor Agreement takes effect between Acme Labs and Alex Morgan.",
                "date_text": "October 1, 2024",
                "sort_order": 1,
                "source_section": "Preamble",
                "source_page": 1,
            },
            {
                "event_type": "payment",
                "title": "First Invoice Due",
                "description": "Contractor submits first monthly invoice for October services.",
                "date_text": "November 5, 2024",
                "sort_order": 2,
                "source_section": "4.2",
                "source_page": 2,
            },
            {
                "event_type": "payment",
                "title": "Monthly Invoice Cycle",
                "description": "Invoice due by the 5th of each month for the preceding month's services. Payment within 15 days (Section 4.3) or 30 days (Section 12.2).",
                "date_text": "5th of each month",
                "sort_order": 3,
                "source_section": "4.2",
                "source_page": 2,
            },
            {
                "event_type": "notice",
                "title": "Non-Renewal Notice Window Opens (30-day)",
                "description": "Under Section 2.2, notice of non-renewal must be given at least 30 days before expiry.",
                "date_text": "September 1, 2025",
                "sort_order": 4,
                "source_section": "2.2",
                "source_page": 1,
            },
            {
                "event_type": "notice",
                "title": "Non-Renewal Notice Window Opens (14-day)",
                "description": "Under Section 15.12, notice of non-renewal may be given no later than 14 days before expiry.",
                "date_text": "September 17, 2025",
                "sort_order": 5,
                "source_section": "15.12",
                "source_page": 7,
            },
            {
                "event_type": "expiry",
                "title": "Agreement Expires / Renews",
                "description": "Initial 12-month term ends. Agreement automatically renews unless notice given.",
                "date_text": "September 30, 2025",
                "sort_order": 6,
                "source_section": "2.1",
                "source_page": 1,
            },
            {
                "event_type": "compliance",
                "title": "Insurance Coverage Ends",
                "description": "Professional liability insurance must be maintained for 12 months after termination.",
                "date_text": "12 months post-termination",
                "sort_order": 7,
                "source_section": "10.1",
                "source_page": 5,
            },
            {
                "event_type": "compliance",
                "title": "Non-Solicitation Period Ends",
                "description": "18-month non-solicitation restriction expires.",
                "date_text": "18 months post-termination",
                "sort_order": 8,
                "source_section": "7.2",
                "source_page": 3,
            },
            {
                "event_type": "compliance",
                "title": "Non-Competition Period Ends",
                "description": "24-month non-competition restriction expires.",
                "date_text": "24 months post-termination",
                "sort_order": 9,
                "source_section": "7.1",
                "source_page": 3,
            },
            {
                "event_type": "compliance",
                "title": "Confidentiality Period Ends",
                "description": "5-year post-termination confidentiality obligation expires.",
                "date_text": "5 years post-termination",
                "sort_order": 10,
                "source_section": "6.2",
                "source_page": 3,
            },
        ],
        "risks": [
            {
                "category": "LIABILITY",
                "severity": "high_attention",
                "title": "No Obvious Liability Cap on Indemnification",
                "rule_trigger": "no_obvious_liability_cap",
                "explanation": "Section 14 requires the Contractor to indemnify the Company against 'any and all claims, damages, losses, liabilities, costs, and expenses.' This indemnification does not contain an explicit monetary cap.",
                "evidence": "shall indemnify, defend, and hold harmless the Company... from and against any and all claims, damages, losses, liabilities, costs, and expenses",
                "potential_implication": "Without an explicit cap, the Contractor's financial exposure from indemnification claims could potentially exceed the total contract value. The carve-out in Section 13.2 further excludes indemnification from the general limitation of liability.",
                "recommended_question": "Is the indemnification intended to be capped at a specific amount, such as the total fees paid under the agreement? Should indirect or consequential damages be excluded from indemnification?",
                "confidence": "strong",
                "source_section": "14.1",
                "source_page": 5,
                "source_text": "The Contractor shall indemnify, defend, and hold harmless the Company, its officers, directors, employees, agents, successors, and assigns from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees)",
            },
            {
                "category": "IP_OWNERSHIP",
                "severity": "high_attention",
                "title": "Broad Intellectual Property Assignment Including Pre-Existing IP",
                "rule_trigger": "broad_ip_assignment",
                "explanation": "Section 5.3 assigns pre-existing IP to the Company and grants an 'unrestricted, perpetual, irrevocable, worldwide, royalty-free license.' This is broader than typical work-for-hire provisions.",
                "evidence": "The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies",
                "potential_implication": "Pre-existing tools, libraries, or frameworks that the Contractor uses may be claimed by the Company, potentially affecting the Contractor's ability to use them in other work.",
                "recommended_question": "Is the IP assignment intended to cover only new work product? Should pre-existing IP be explicitly excluded and separately licensed instead of assigned?",
                "confidence": "strong",
                "source_section": "5.3",
                "source_page": 2,
                "source_text": "The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by the Contractor",
            },
            {
                "category": "RENEWAL",
                "severity": "needs_review",
                "title": "Automatic Renewal with Conflicting Notice Periods",
                "rule_trigger": "auto_renewal_conflicting_notice",
                "explanation": "The agreement automatically renews unless notice is given. However, Section 2.2 requires 30 days' notice while Section 15.12 requires only 14 days' notice for non-renewal.",
                "evidence": "this Agreement shall automatically renew for successive periods of twelve (12) months each, unless either Party provides written notice of non-renewal at least thirty (30) days prior",
                "potential_implication": "If the renewal notice deadline is missed under one provision but met under the other, it may be unclear whether the agreement has renewed. This creates ambiguity about the parties' obligations.",
                "recommended_question": "Which non-renewal notice period applies — 30 days (Section 2.2) or 14 days (Section 15.12)? Should Section 15.12 be removed or reconciled?",
                "confidence": "strong",
                "source_section": "2.2 / 15.12",
                "source_page": 1,
                "source_text": "unless either Party provides written notice of non-renewal at least thirty (30) days prior to the expiration",
            },
            {
                "category": "NON_COMPETE",
                "severity": "needs_review",
                "title": "24-Month Non-Competition Across India",
                "rule_trigger": "non_compete_clause",
                "explanation": "Section 7.1 restricts the Contractor from competing for 24 months after termination across all of India. This is a broad geographic and temporal scope.",
                "evidence": "for a period of twenty-four (24) months following its termination... shall not, directly or indirectly, engage in... any business that competes with the Company within the territory of India",
                "potential_implication": "This could significantly restrict the Contractor's ability to find work in the software development field after the agreement ends. Enforceability may vary by jurisdiction.",
                "recommended_question": "Is the non-competition scope (24 months, all of India) intended and proportionate? What specific competing activities are restricted?",
                "confidence": "strong",
                "source_section": "7.1",
                "source_page": 3,
                "source_text": "for a period of twenty-four (24) months following its termination or expiration, the Contractor shall not, directly or indirectly, engage in, own, manage, operate, control, be employed by, consult for, or participate in any business that competes with the Company within the territory of India",
            },
            {
                "category": "UNILATERAL_AMENDMENT",
                "severity": "needs_review",
                "title": "Unilateral Modification of Operational Guidelines",
                "rule_trigger": "unilateral_amendment",
                "explanation": "Section 15.4 allows the Company to unilaterally update operational guidelines and project specifications with only 14 days' notice, despite the general requirement for mutual written amendments.",
                "evidence": "the Company reserves the right to update the operational guidelines and project specifications... with such updates becoming effective upon fourteen (14) days' written notice",
                "potential_implication": "This could allow the Company to change the scope of work or operational requirements without the Contractor's agreement, potentially affecting work conditions or expectations.",
                "recommended_question": "What changes can be made unilaterally under 'operational guidelines'? Can the Contractor object to changes that materially alter the scope of work?",
                "confidence": "moderate",
                "source_section": "15.4",
                "source_page": 6,
                "source_text": "the Company reserves the right to update the operational guidelines and project specifications referenced in Exhibit A from time to time, with such updates becoming effective upon fourteen (14) days' written notice to the Contractor",
            },
            {
                "category": "PAYMENT",
                "severity": "needs_review",
                "title": "Conflicting Payment Timelines",
                "rule_trigger": "conflicting_payment_terms",
                "explanation": "Section 4.3 requires payment within 15 days of invoice receipt, while Section 12.2 requires payment within 30 days of the invoice date. These are different calculations.",
                "evidence": "within fifteen (15) days of receipt... / within thirty (30) days of the invoice date",
                "potential_implication": "This inconsistency creates ambiguity about when payment is actually due, which could lead to disputes about late payment and interest accrual.",
                "recommended_question": "Which payment timeline is intended to apply — 15 days from receipt or 30 days from invoice date?",
                "confidence": "strong",
                "source_section": "4.3 / 12.2",
                "source_page": 2,
                "source_text": "The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice",
            },
            {
                "category": "TERMINATION",
                "severity": "potential_attention",
                "title": "Immediate Termination Rights for Company",
                "rule_trigger": "termination_asymmetry",
                "explanation": "Section 8.2 allows the Company to terminate immediately without notice for material breach, insolvency, criminal conviction, or reputational harm, while the Contractor can only terminate with 30 days' notice.",
                "evidence": "The Company may terminate this Agreement immediately and without notice if the Contractor...",
                "potential_implication": "The Company has broader termination rights than the Contractor, which creates asymmetric exit options.",
                "recommended_question": "Are symmetric immediate termination rights appropriate? Under what circumstances should the Contractor have immediate termination rights?",
                "confidence": "moderate",
                "source_section": "8.2",
                "source_page": 4,
                "source_text": "The Company may terminate this Agreement immediately and without notice if the Contractor: (a) breaches any material provision; (b) becomes insolvent; (c) is convicted of any criminal offense; (d) engages in conduct detrimental to the Company's reputation",
            },
            {
                "category": "ARBITRATION",
                "severity": "potential_attention",
                "title": "Mandatory Binding Arbitration",
                "rule_trigger": "mandatory_arbitration",
                "explanation": "Section 15.2 requires all disputes to be resolved through binding arbitration in Kolkata, which means court litigation is not available as a default dispute resolution mechanism.",
                "evidence": "Any dispute... shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act, 1996",
                "potential_implication": "Arbitration can be faster but may limit certain procedural rights available in court. The choice of venue (Kolkata) affects convenience for both parties.",
                "recommended_question": "Is binding arbitration acceptable? Would mediation as a first step be preferable?",
                "confidence": "moderate",
                "source_section": "15.2",
                "source_page": 6,
                "source_text": "Any dispute arising out of or in connection with this Agreement shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act, 1996, as amended",
            },
        ],
        "inconsistencies": [
            {
                "title": "Conflicting Payment Periods",
                "description": "The agreement specifies two different payment timelines that may create ambiguity about when payment is due.",
                "provision_a": {
                    "section": "4.3",
                    "page": 2,
                    "text": "The Company shall make payment within fifteen (15) days of receipt of a valid and undisputed invoice.",
                    "value": "15 days from receipt",
                },
                "provision_b": {
                    "section": "12.2",
                    "page": 5,
                    "text": "Undisputed amounts shall be paid within thirty (30) days of the invoice date.",
                    "value": "30 days from invoice date",
                },
                "question": "Which payment provision is intended to apply? These provisions reference different starting points (receipt vs. invoice date) and different durations (15 vs. 30 days).",
            },
            {
                "title": "Conflicting Non-Renewal Notice Periods",
                "description": "Two different sections specify different notice periods for non-renewal of the agreement.",
                "provision_a": {
                    "section": "2.2",
                    "page": 1,
                    "text": "unless either Party provides written notice of non-renewal at least thirty (30) days prior to the expiration",
                    "value": "30 days before expiry",
                },
                "provision_b": {
                    "section": "15.12",
                    "page": 7,
                    "text": "either Party may provide written notice of intent not to renew this Agreement no later than fourteen (14) days prior to the expiration",
                    "value": "14 days before expiry",
                },
                "question": "Which non-renewal notice period is intended — 30 days (Section 2.2) or 14 days (Section 15.12)?",
            },
        ],
        "clauses": [
            {
                "section": "5.3",
                "title": "Pre-Existing IP Assignment",
                "text": "The Contractor further assigns to the Company all right, title, and interest in any pre-existing intellectual property, tools, libraries, frameworks, or methodologies owned by the Contractor that are incorporated into or used in connection with the Work Product.",
                "page_number": 2,
                "category": "ip_ownership",
                "plain_english": "If you use any of your own tools, code libraries, or frameworks in the project, the company may claim ownership of those too — not just the new work you create.",
                "why_it_matters": "This could affect your right to use your own pre-existing tools and frameworks in future projects for other clients.",
                "what_to_check": "Consider whether pre-existing IP should be excluded from assignment and instead covered by a separate, limited license.",
            },
            {
                "section": "14.1",
                "title": "Indemnification",
                "text": "The Contractor shall indemnify, defend, and hold harmless the Company, its officers, directors, employees, agents, successors, and assigns from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees).",
                "page_number": 5,
                "category": "indemnification",
                "plain_english": "You may have to pay for and defend against any legal claims made against the company that arise from your work, your mistakes, or your failure to follow the law.",
                "why_it_matters": "This is a broad obligation with no apparent monetary limit, which could create significant financial exposure.",
                "what_to_check": "Ask whether indemnification should be capped at a specific amount, and whether certain types of damages should be excluded.",
            },
            {
                "section": "7.1",
                "title": "Non-Competition",
                "text": "During the Term of this Agreement and for a period of twenty-four (24) months following its termination or expiration, the Contractor shall not, directly or indirectly, engage in, own, manage, operate, control, be employed by, consult for, or participate in any business that competes with the Company within the territory of India.",
                "page_number": 3,
                "category": "non_compete",
                "plain_english": "For two years after the contract ends, you cannot work for, own, or consult with any competing business anywhere in India.",
                "why_it_matters": "This restriction is broad in scope (all of India) and duration (24 months), which could significantly limit your future work opportunities.",
                "what_to_check": "Consider whether the geographic scope, duration, and definition of 'competing business' are reasonable and enforceable.",
            },
            {
                "section": "2.2",
                "title": "Automatic Renewal",
                "text": "Upon expiration of the initial Term, this Agreement shall automatically renew for successive periods of twelve (12) months each, unless either Party provides written notice of non-renewal at least thirty (30) days prior to the expiration of the then-current Term.",
                "page_number": 1,
                "category": "renewal",
                "plain_english": "The contract renews automatically every year. If you want to stop, you need to send written notice at least 30 days before it expires (though Section 15.12 says 14 days).",
                "why_it_matters": "If you miss the notice window, you may be committed to another 12-month term. The conflicting notice periods add ambiguity.",
                "what_to_check": "Confirm which notice period applies and set a calendar reminder well before the deadline.",
            },
            {
                "section": "15.4",
                "title": "Unilateral Amendment",
                "text": "Notwithstanding the foregoing, the Company reserves the right to update the operational guidelines and project specifications referenced in Exhibit A from time to time, with such updates becoming effective upon fourteen (14) days' written notice to the Contractor.",
                "page_number": 6,
                "category": "amendment",
                "plain_english": "The company can change the work requirements and guidelines without your agreement — they just have to give you 14 days' notice.",
                "why_it_matters": "This effectively allows the company to modify the scope of work unilaterally, which could change your day-to-day responsibilities.",
                "what_to_check": "Consider whether you should have the right to object to or terminate if changes materially alter the scope of work.",
            },
        ],
        "checklist": {
            "before_signing": [
                "Confirm which payment period applies — 15 days (Section 4.3) or 30 days (Section 12.2)",
                "Review liability and indemnification provisions — consider requesting a cap",
                "Clarify IP ownership — confirm pre-existing IP is excluded or separately licensed",
                "Verify renewal notice period — 30 days (Section 2.2) or 14 days (Section 15.12)",
                "Evaluate non-competition scope — 24 months across India",
                "Confirm insurance requirements and current coverage",
                "Review data protection obligations under DPDP Act",
                "Consider requesting symmetric termination rights",
            ],
            "after_signing": [
                "Set calendar reminder for renewal notice deadline",
                "Obtain required professional liability insurance",
                "Establish invoice submission process (by 5th of each month)",
                "Document pre-existing IP used in project",
                "Save executed copy of agreement",
                "Set up confidential information handling procedures",
            ],
            "upcoming": [
                "First invoice due — November 5, 2024",
                "Review agreement before renewal — by September 1, 2025",
                "Non-renewal notice deadline (30-day) — September 1, 2025",
                "Non-renewal notice deadline (14-day) — September 17, 2025",
                "Agreement expiry / auto-renewal — September 30, 2025",
            ],
        },
        "lawyer_brief": {
            "document_overview": "Independent Contractor Agreement between Acme Labs Private Limited (Company) and Alex Morgan (Contractor) for software development services. 12-month term from October 1, 2024. INR 75,000 monthly compensation. Governed by West Bengal law.",
            "key_facts": {
                "parties": "Acme Labs Pvt. Ltd. (Company) ↔ Alex Morgan (Contractor)",
                "term": "12 months from October 1, 2024, with automatic renewal",
                "payment": "INR 75,000 per month",
                "governing_law": "West Bengal, India",
                "dispute_resolution": "Binding arbitration in Kolkata",
                "termination": "30 days' written notice (either party); immediate for cause (Company only)",
            },
            "items_to_discuss": [
                {
                    "title": "Unlimited Indemnification",
                    "description": "Section 14.1 requires the Contractor to indemnify against 'any and all' claims with no monetary cap. Section 13.2 carves indemnification out from the general limitation of liability.",
                    "source": "Section 14.1 (Page 5) / Section 13.2 (Page 5)",
                },
                {
                    "title": "Broad IP Assignment Including Pre-Existing IP",
                    "description": "Section 5.3 assigns pre-existing IP and grants an unrestricted perpetual license. This goes beyond typical work-for-hire.",
                    "source": "Section 5.3 (Page 2)",
                },
                {
                    "title": "Automatic Renewal with Conflicting Notice Periods",
                    "description": "Section 2.2 requires 30 days' notice for non-renewal; Section 15.12 requires only 14 days. This inconsistency needs resolution.",
                    "source": "Section 2.2 (Page 1) / Section 15.12 (Page 7)",
                },
                {
                    "title": "Conflicting Payment Terms",
                    "description": "Section 4.3 requires payment within 15 days of receipt; Section 12.2 requires payment within 30 days of invoice date.",
                    "source": "Section 4.3 (Page 2) / Section 12.2 (Page 5)",
                },
                {
                    "title": "24-Month Non-Competition Across India",
                    "description": "Section 7.1 restricts competing for 24 months post-termination across all of India — a broad scope for a contractor agreement.",
                    "source": "Section 7.1 (Page 3)",
                },
                {
                    "title": "Unilateral Amendment of Work Scope",
                    "description": "Section 15.4 allows the Company to update operational guidelines with only 14 days' notice, despite the general mutual-amendment requirement.",
                    "source": "Section 15.4 (Page 6)",
                },
            ],
            "questions_for_counsel": [
                "Is the indemnification in Section 14.1 intended to be unlimited? Should it be capped at the total fees paid under the agreement?",
                "Should pre-existing IP be excluded from the assignment in Section 5.3 and instead covered by a limited license?",
                "Which non-renewal notice period controls — 30 days (Section 2.2) or 14 days (Section 15.12)?",
                "Which payment timeline applies — 15 days from receipt (Section 4.3) or 30 days from invoice date (Section 12.2)?",
                "Is the 24-month non-competition clause enforceable under Indian law for an independent contractor?",
                "Can the unilateral amendment provision in Section 15.4 be scoped to prevent material changes to the work scope?",
                "Should the Contractor have immediate termination rights for the Company's material breach (symmetric to Section 8.2)?",
                "Is the 5-year post-termination confidentiality period proportionate?",
            ],
            "information_not_found": [
                "Specific deliverable milestones or acceptance criteria beyond Exhibit A",
                "Dispute resolution escalation process before arbitration",
                "Whether the Company has existing IP that overlaps with the Contractor's pre-existing IP",
                "Market rate comparison for the stated compensation",
                "Whether the Company has terminated previous contractors under similar terms",
            ],
        },
    }
