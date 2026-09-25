"""Document parser service — extracts text and structure from PDF, DOCX, TXT files."""

import re
from pathlib import Path
from dataclasses import dataclass, field


@dataclass
class ParsedPage:
    page_number: int
    text: str
    headings: list[str] = field(default_factory=list)


@dataclass
class ParsedDocument:
    pages: list[ParsedPage]
    full_text: str
    metadata: dict = field(default_factory=dict)

    @property
    def total_pages(self) -> int:
        return len(self.pages)


# Regex patterns for identifying section headings
HEADING_PATTERNS = [
    re.compile(r'^(SECTION\s+\d+[\.\:]?\s*.+)$', re.MULTILINE | re.IGNORECASE),
    re.compile(r'^(ARTICLE\s+\d+[\.\:]?\s*.+)$', re.MULTILINE | re.IGNORECASE),
    re.compile(r'^(EXHIBIT\s+[A-Z][\.\:\s—\-].*)$', re.MULTILINE | re.IGNORECASE),
    re.compile(r'^(RECITALS|WHEREAS|NOW,?\s*THEREFORE).*$', re.MULTILINE | re.IGNORECASE),
    re.compile(r'^([A-Z][A-Z\s]{4,})$', re.MULTILINE),  # ALL CAPS lines as headings
]


def _extract_headings(text: str) -> list[str]:
    """Extract heading lines from text."""
    headings = []
    for pattern in HEADING_PATTERNS:
        for match in pattern.finditer(text):
            heading = match.group(1).strip()
            if heading and len(heading) < 200:
                headings.append(heading)
    return list(dict.fromkeys(headings))  # deduplicate preserving order


def parse_txt(file_path: Path) -> ParsedDocument:
    """Parse a plain text file with intelligent page/section detection."""
    text = file_path.read_text(encoding='utf-8', errors='replace')

    # Split by form feed for explicit page breaks, or treat as single page
    raw_pages = text.split('\f') if '\f' in text else [text]

    # If single page and text is long, split into logical sections
    if len(raw_pages) == 1 and len(text) > 3000:
        raw_pages = _split_into_logical_pages(text, target_size=3000)

    pages = []
    for i, page_text in enumerate(raw_pages):
        page_text = page_text.strip()
        if not page_text:
            continue
        headings = _extract_headings(page_text)
        pages.append(ParsedPage(
            page_number=i + 1,
            text=page_text,
            headings=headings,
        ))

    full_text = text
    return ParsedDocument(pages=pages, full_text=full_text)


def _split_into_logical_pages(text: str, target_size: int = 3000) -> list[str]:
    """Split long text into logical pages based on section boundaries."""
    section_pattern = re.compile(r'\n(?=SECTION\s+\d+)', re.IGNORECASE)
    sections = section_pattern.split(text)

    if len(sections) <= 1:
        # Fallback: split by size
        pages = []
        for i in range(0, len(text), target_size):
            pages.append(text[i:i + target_size])
        return pages

    # Group sections into pages
    pages = []
    current_page = ""
    for section in sections:
        if len(current_page) + len(section) > target_size and current_page:
            pages.append(current_page.strip())
            current_page = section
        else:
            current_page += section
    if current_page.strip():
        pages.append(current_page.strip())

    return pages


def parse_pdf(file_path: Path) -> ParsedDocument:
    """Parse a PDF file page by page."""
    try:
        from pypdf import PdfReader  # type: ignore
    except ImportError:
        raise RuntimeError("pypdf is required for PDF parsing. Install with: pip install pypdf")

    reader = PdfReader(str(file_path))
    pages = []
    full_text_parts = []

    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        full_text_parts.append(text)
        headings = _extract_headings(text)
        pages.append(ParsedPage(
            page_number=i + 1,
            text=text,
            headings=headings,
        ))

    metadata = {}
    if reader.metadata:
        metadata = {
            "title": reader.metadata.get("/Title", ""),
            "author": reader.metadata.get("/Author", ""),
            "subject": reader.metadata.get("/Subject", ""),
        }

    return ParsedDocument(
        pages=pages,
        full_text="\n\n".join(full_text_parts),
        metadata=metadata,
    )


def parse_docx(file_path: Path) -> ParsedDocument:
    """Parse a DOCX file with structural extraction."""
    try:
        from docx import Document as DocxDocument  # type: ignore
    except ImportError:
        raise RuntimeError("python-docx is required for DOCX parsing. Install with: pip install python-docx")

    doc = DocxDocument(str(file_path))
    text_parts = []
    headings_found = []

    for para in doc.paragraphs:
        text_parts.append(para.text)
        if para.style.name.startswith('Heading'):
            headings_found.append(para.text)

    full_text = "\n".join(text_parts)

    # Split into logical pages
    raw_pages = _split_into_logical_pages(full_text, target_size=3000)
    pages = []
    for i, page_text in enumerate(raw_pages):
        page_text = page_text.strip()
        if not page_text:
            continue
        page_headings = _extract_headings(page_text)
        pages.append(ParsedPage(
            page_number=i + 1,
            text=page_text,
            headings=page_headings,
        ))

    return ParsedDocument(pages=pages, full_text=full_text)


def parse_document(file_path: Path, mime_type: str) -> ParsedDocument:
    """Parse a document based on its MIME type."""
    if mime_type == "application/pdf":
        return parse_pdf(file_path)
    elif mime_type in ("application/vnd.openxmlformats-officedocument.wordprocessingml.document",):
        return parse_docx(file_path)
    elif mime_type in ("text/plain",):
        return parse_txt(file_path)
    else:
        # Fallback: try as text
        return parse_txt(file_path)
