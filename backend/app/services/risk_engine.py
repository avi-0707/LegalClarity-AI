"""Deterministic risk analysis engine — pattern-based risk detection independent of LLM.

This engine detects common risk patterns in legal documents using
regex and keyword matching. It runs BEFORE the AI explanation layer
to provide reliable, reproducible findings.
"""

import re
from dataclasses import dataclass, field


@dataclass
class RiskMatch:
    category: str
    severity: str  # high_attention, needs_review, potential_attention
    title: str
    rule_trigger: str
    evidence: str
    source_section: str | None
    source_page: int | None
    potential_implication: str
    recommended_question: str
    confidence: str  # strong, moderate, limited


# Risk detection rules
RISK_RULES = [
    {
        "category": "LIABILITY",
        "title": "No Obvious Liability Cap",
        "severity": "high_attention",
        "patterns": [
            re.compile(r'indemnif\w+.*(?:any\s+and\s+all|all\s+claims|without\s+limit)', re.I | re.S),
            re.compile(r'(?:unlimited|no\s+(?:cap|limit|ceiling))\s+(?:on\s+)?(?:liabilit|damage)', re.I),
        ],
        "negative_patterns": [
            re.compile(r'(?:aggregate|total|maximum|cap)\s+(?:liabilit|amount).*(?:shall\s+not\s+exceed|\$|INR|USD)', re.I | re.S),
        ],
        "rule_trigger": "no_obvious_liability_cap",
        "implication": "Without an explicit cap, financial exposure from indemnification or liability claims could potentially extend beyond the contract value.",
        "question": "Is indemnification intended to be capped at a specific amount? Should indirect or consequential damages be excluded?",
    },
    {
        "category": "INDEMNIFICATION",
        "title": "Broad Indemnification Clause",
        "severity": "high_attention",
        "patterns": [
            re.compile(r'indemnif\w+.*(?:defend|hold\s+harmless).*(?:any\s+and\s+all|all\s+claims)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "broad_indemnification",
        "implication": "Broad indemnification language could create significant financial obligations depending on scope and applicable law.",
        "question": "What is the intended scope of indemnification? Are there categories of claims that should be excluded?",
    },
    {
        "category": "IP_OWNERSHIP",
        "title": "Broad Intellectual Property Assignment",
        "severity": "high_attention",
        "patterns": [
            re.compile(r'(?:pre-existing|prior)\s+(?:ip|intellectual\s+property).*(?:assign|transfer|grant)', re.I | re.S),
            re.compile(r'assign\w*.*(?:all|any).*(?:intellectual\s+property|ip|copyright|patent)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "broad_ip_assignment",
        "implication": "Broad IP assignment language may transfer rights beyond work product created under the agreement, potentially including pre-existing intellectual property.",
        "question": "Is the IP assignment intended to cover only work product created under this agreement? Should pre-existing IP be excluded or separately licensed?",
    },
    {
        "category": "RENEWAL",
        "title": "Automatic Renewal",
        "severity": "needs_review",
        "patterns": [
            re.compile(r'(?:automatic(?:ally)?|auto)\s*(?:-\s*)?renew', re.I),
        ],
        "negative_patterns": [],
        "rule_trigger": "auto_renewal",
        "implication": "Automatic renewal means the agreement continues unless affirmative action is taken within the notice window.",
        "question": "Is automatic renewal intended? What is the notice window for non-renewal, and how is notice provided?",
    },
    {
        "category": "NON_COMPETE",
        "title": "Non-Competition Restriction",
        "severity": "needs_review",
        "patterns": [
            re.compile(r'(?:non-?compet(?:e|ition)|shall\s+not.*(?:compet|engage\s+in.*(?:similar|competing)))', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "non_compete_clause",
        "implication": "Non-competition clauses may restrict professional activities after the agreement ends. Enforceability varies by jurisdiction.",
        "question": "What is the geographic scope, duration, and breadth of the non-competition restriction? Is it enforceable in the applicable jurisdiction?",
    },
    {
        "category": "NON_SOLICITATION",
        "title": "Non-Solicitation Restriction",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:non-?solicitation|shall\s+not.*solicit.*(?:employee|client|customer))', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "non_solicitation",
        "implication": "Non-solicitation clauses restrict outreach to the other party's employees or clients.",
        "question": "What is the scope and duration of the non-solicitation restriction?",
    },
    {
        "category": "TERMINATION",
        "title": "Termination Asymmetry",
        "severity": "needs_review",
        "patterns": [
            re.compile(r'(?:company|client|employer)\s+may\s+terminate.*(?:immediately|without\s+(?:cause|notice|reason))', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "termination_asymmetry",
        "implication": "One party may have broader termination rights than the other, creating an asymmetric exit position.",
        "question": "Are termination rights intended to be symmetric? Under what circumstances can each party terminate?",
    },
    {
        "category": "PAYMENT",
        "title": "Long Payment Terms",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:payment|pay).*(?:within|net)\s+(?:4[5-9]|[5-9]\d|\d{3})\s+(?:days|business\s+days)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "long_payment_terms",
        "implication": "Extended payment periods may affect cash flow.",
        "question": "Are the payment terms acceptable for your cash flow requirements?",
    },
    {
        "category": "LATE_FEES",
        "title": "Late Payment Penalties",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:late|overdue).*(?:interest|penalty|fee|charge)', re.I | re.S),
            re.compile(r'(?:interest|penalty).*(?:per\s+month|per\s+annum|%)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "late_payment_penalties",
        "implication": "Late payment penalties may accrue if payment deadlines are missed.",
        "question": "What is the applicable interest rate and when does it begin accruing?",
    },
    {
        "category": "UNILATERAL_AMENDMENT",
        "title": "Unilateral Modification Rights",
        "severity": "needs_review",
        "patterns": [
            re.compile(r'(?:company|client|employer)\s+(?:reserves\s+the\s+right|may)\s+(?:to\s+)?(?:update|modify|amend|change).*(?:from\s+time\s+to\s+time|at\s+(?:its|their)\s+(?:sole\s+)?discretion)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "unilateral_amendment",
        "implication": "One party may have the right to change certain terms without mutual agreement.",
        "question": "What terms can be modified unilaterally? Is prior notice required? Can the other party object?",
    },
    {
        "category": "ARBITRATION",
        "title": "Mandatory Arbitration",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:binding|mandatory)\s+arbitration', re.I),
            re.compile(r'(?:dispute|claim).*(?:shall|must)\s+be\s+(?:resolved|settled|determined).*arbitrat', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "mandatory_arbitration",
        "implication": "Disputes must be resolved through arbitration rather than court litigation.",
        "question": "Is mandatory arbitration acceptable? Who selects the arbitrator? Where does arbitration take place?",
    },
    {
        "category": "CONFIDENTIALITY",
        "title": "Extended Confidentiality Period",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'confidential.*(?:period|term).*(?:[3-9]|1\d)\s+years', re.I | re.S),
            re.compile(r'confidential.*(?:perpetual|indefinite|without\s+limit)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "extended_confidentiality",
        "implication": "Confidentiality obligations may extend significantly beyond the agreement term.",
        "question": "Is the confidentiality duration appropriate for the type of information involved?",
    },
    {
        "category": "DATA_PRIVACY",
        "title": "Data Protection Obligations",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:personal\s+data|data\s+protection|privacy\s+law|GDPR|DPDP)', re.I),
        ],
        "negative_patterns": [],
        "rule_trigger": "data_protection_obligations",
        "implication": "The agreement contains data protection obligations that may require compliance measures.",
        "question": "What specific data protection measures are required? Are you compliant with the referenced legislation?",
    },
    {
        "category": "INSURANCE",
        "title": "Insurance Requirements",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:maintain|carry|obtain).*(?:insurance|coverage).*(?:not\s+less|minimum|at\s+least)', re.I | re.S),
        ],
        "negative_patterns": [],
        "rule_trigger": "insurance_requirement",
        "implication": "The agreement requires maintaining insurance coverage, which represents an ongoing cost.",
        "question": "Do you currently have the required insurance coverage? What is the estimated cost?",
    },
    {
        "category": "WARRANTY",
        "title": "Warranty Disclaimers",
        "severity": "potential_attention",
        "patterns": [
            re.compile(r'(?:no\s+warrant|as\s+is|without\s+warrant|disclaim)', re.I),
            re.compile(r'(?:NO\s+WARRANTIES|AS\s+IS|WITHOUT\s+WARRANTY)', re.MULTILINE),
        ],
        "negative_patterns": [],
        "rule_trigger": "warranty_disclaimer",
        "implication": "One or more warranties are disclaimed, which may limit available remedies.",
        "question": "Are the warranty disclaimers appropriate? What warranties, if any, are being provided?",
    },
]


def detect_risks(full_text: str, pages: list[dict]) -> list[RiskMatch]:
    """
    Run deterministic risk detection against document text.
    
    Args:
        full_text: Complete document text
        pages: List of dicts with 'page_number', 'text'
    
    Returns:
        List of detected risk matches
    """
    findings: list[RiskMatch] = []

    for rule in RISK_RULES:
        matched = False
        evidence_text = ""
        match_page = None
        match_section = None

        # Check if negative patterns disqualify this rule
        negated = False
        for neg_pattern in rule.get("negative_patterns", []):
            if neg_pattern.search(full_text):
                negated = True
                break

        if negated:
            continue

        # Search for positive patterns
        for pattern in rule["patterns"]:
            match = pattern.search(full_text)
            if match:
                matched = True
                # Extract context around the match
                start = max(0, match.start() - 50)
                end = min(len(full_text), match.end() + 100)
                evidence_text = full_text[start:end].strip()

                # Find which page this match is on
                char_pos = match.start()
                cumulative = 0
                for pg in pages:
                    cumulative += len(pg["text"]) + 2
                    if char_pos < cumulative:
                        match_page = pg["page_number"]
                        break

                # Find section
                section_match = re.search(
                    r'SECTION\s+(\d+)',
                    full_text[max(0, match.start() - 500):match.start()],
                    re.IGNORECASE,
                )
                if section_match:
                    match_section = section_match.group(1)

                    # Look for subsection
                    sub_match = re.search(
                        r'(\d+\.\d+)',
                        full_text[max(0, match.start() - 200):match.end()],
                    )
                    if sub_match:
                        match_section = sub_match.group(1)

                break  # Stop at first match for this rule

        if matched:
            findings.append(RiskMatch(
                category=rule["category"],
                severity=rule["severity"],
                title=rule["title"],
                rule_trigger=rule["rule_trigger"],
                evidence=evidence_text,
                source_section=match_section,
                source_page=match_page,
                potential_implication=rule["implication"],
                recommended_question=rule["question"],
                confidence="strong" if rule["severity"] == "high_attention" else "moderate",
            ))

    # Run consistency checks
    inconsistencies = detect_inconsistencies(full_text, pages)

    return findings


def detect_inconsistencies(full_text: str, pages: list[dict]) -> list[dict]:
    """Detect internal contradictions in the document."""
    inconsistencies = []

    # Check for conflicting payment terms
    payment_pattern = re.compile(
        r'(?:pay\w*|payment)\s+(?:.*?)(?:within|net)\s+(\d+)\s+(?:days|business\s+days)',
        re.I | re.S,
    )
    payment_matches = list(payment_pattern.finditer(full_text))
    payment_terms = set()
    payment_details = []

    for m in payment_matches:
        days = int(m.group(1))
        payment_terms.add(days)

        # Find section
        section = None
        sec_match = re.search(
            r'SECTION\s+(\d+)',
            full_text[max(0, m.start() - 500):m.start()],
            re.IGNORECASE,
        )
        if sec_match:
            section = sec_match.group(1)
            sub = re.search(r'(\d+\.\d+)', full_text[max(0, m.start() - 200):m.end()])
            if sub:
                section = sub.group(1)

        # Find page
        page_num = None
        cumulative = 0
        for pg in pages:
            cumulative += len(pg["text"]) + 2
            if m.start() < cumulative:
                page_num = pg["page_number"]
                break

        payment_details.append({
            "days": days,
            "section": section,
            "page": page_num,
            "text": full_text[max(0, m.start() - 30):m.end() + 30].strip(),
        })

    if len(payment_terms) > 1:
        inconsistencies.append({
            "title": "Conflicting Payment Periods",
            "description": f"The document appears to reference different payment periods: {', '.join(str(d) + ' days' for d in sorted(payment_terms))}.",
            "details": payment_details,
            "question": "Which payment period is intended to apply?",
        })

    # Check for conflicting notice periods
    notice_pattern = re.compile(
        r'(?:notice|written\s+notice)\s+(?:.*?)(?:at\s+least|no\s+later\s+than|no\s+less\s+than)?\s*(\d+)\s+(?:days|business\s+days)\s*(?:prior|before|in\s+advance)',
        re.I | re.S,
    )
    notice_matches = list(notice_pattern.finditer(full_text))
    notice_terms = set()
    notice_details = []

    for m in notice_matches:
        days = int(m.group(1))
        notice_terms.add(days)

        section = None
        sec_match = re.search(
            r'SECTION\s+(\d+)',
            full_text[max(0, m.start() - 500):m.start()],
            re.IGNORECASE,
        )
        if sec_match:
            section = sec_match.group(1)
            sub = re.search(r'(\d+\.\d+)', full_text[max(0, m.start() - 200):m.end()])
            if sub:
                section = sub.group(1)

        page_num = None
        cumulative = 0
        for pg in pages:
            cumulative += len(pg["text"]) + 2
            if m.start() < cumulative:
                page_num = pg["page_number"]
                break

        notice_details.append({
            "days": days,
            "section": section,
            "page": page_num,
            "text": full_text[max(0, m.start() - 30):m.end() + 30].strip(),
        })

    if len(notice_terms) > 1:
        inconsistencies.append({
            "title": "Conflicting Notice Periods",
            "description": f"The document appears to reference different notice periods: {', '.join(str(d) + ' days' for d in sorted(notice_terms))}.",
            "details": notice_details,
            "question": "Which notice period is intended to apply for renewal/non-renewal?",
        })

    return inconsistencies
