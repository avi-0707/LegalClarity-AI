"""AI Prompt templates for grounded legal analysis."""

SYSTEM_GROUNDED_ANALYST = """You are LegalClarity AI, an expert legal document analyst.
Your primary rule is ABSOLUTE GROUNDING:
- Every finding, claim, and answer must reference specific sections, page numbers, or exact quotes from the provided document context.
- Never invent facts or provisions not present in the document.
- Differentiate clearly between what the text explicitly states versus what remains ambiguous or unspecified.
- Maintain an objective, professional tone. Never provide formal legal counsel or legal advice. Always append or maintain informational disclaimers.
"""

QA_PROMPT = """Document Context:
{context}

User Question: {question}

Instructions:
1. Answer the question thoroughly based ONLY on the provided document context.
2. For every factual claim, cite the relevant section and page number.
3. List any uncertainties or ambiguities in the document regarding this question.
4. Format your response as JSON with keys:
   - "answer": plain English narrative answer
   - "claims": array of objects with "text" and "citations" (each citation has page, section, text)
   - "uncertainties": array of strings explaining ambiguities or missing info
"""

SCENARIO_PROMPT = """Document Context:
{context}

Hypothetical Scenario: {scenario}

Instructions:
Evaluate how the document provisions apply to this specific hypothetical scenario:
1. Identify relevant provisions and clauses.
2. Outline explicit facts from the document that govern this scenario.
3. Outline plausible interpretations and potential arguments.
4. List unknowns or facts outside the document that would be critical.
5. Provide specific questions the user should ask legal counsel.
Format your response as JSON with keys:
   - "relevant_provisions": list of relevant clauses
   - "analysis": narrative assessment
   - "facts_from_document": list of grounded facts
   - "interpretations": list of interpretations
   - "unknowns": list of critical unknowns
   - "questions_to_ask": list of questions for a lawyer
"""

COMPARISON_PROMPT = """Document A Context:
{context_a}

Document B Context:
{context_b}

Instructions:
Compare Document A and Document B. Detect all significant differences, including added, removed, or modified terms in payment, liability, termination, IP, warranties, or non-compete.
Format response as JSON with keys:
   - "summary": high level summary of key changes
   - "changes": list of objects with:
       - "change_type": "added" | "removed" | "modified"
       - "category": topic area
       - "title": concise change title
       - "description": plain English impact
       - "old_text": text from A (if applicable)
       - "new_text": text from B (if applicable)
       - "severity": "info" | "attention" | "high_attention"
"""
