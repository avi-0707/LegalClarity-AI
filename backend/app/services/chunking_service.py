"""Smart chunking service — section-aware text chunking with metadata preservation."""

import re
import uuid
from dataclasses import dataclass, field
from app.services.parser_service import ParsedDocument, ParsedPage


@dataclass
class TextChunk:
    id: str
    text: str
    page_number: int
    section: str | None = None
    subsection: str | None = None
    chunk_index: int = 0
    metadata: dict = field(default_factory=dict)


# Pattern to identify section numbers like "1.1", "14.3", "SECTION 4"
SECTION_PATTERN = re.compile(
    r'(?:SECTION\s+)?(\d+(?:\.\d+)?)\s*[\.\:]?\s*',
    re.IGNORECASE,
)

SUBSECTION_PATTERN = re.compile(
    r'^(\d+\.\d+)\s',
    re.MULTILINE,
)


def _detect_current_section(text: str) -> str | None:
    """Detect the most recent section heading in a chunk of text."""
    matches = list(SECTION_PATTERN.finditer(text))
    if matches:
        return matches[0].group(1)
    return None


def _split_by_sections(text: str) -> list[dict]:
    """Split text into sections based on section headings."""
    # Find all section boundaries
    section_splits = re.split(
        r'\n(?=(?:SECTION\s+\d+|EXHIBIT\s+[A-Z]))',
        text,
        flags=re.IGNORECASE,
    )

    sections = []
    for part in section_splits:
        part = part.strip()
        if not part:
            continue

        section_match = re.match(
            r'(?:SECTION\s+)?(\d+)[\.\:]?\s*(.+?)(?:\n|$)',
            part,
            re.IGNORECASE,
        )
        section_id = section_match.group(1) if section_match else None
        sections.append({
            "section": section_id,
            "text": part,
        })

    return sections


def chunk_document(
    parsed: ParsedDocument,
    max_chunk_size: int = 1500,
    overlap: int = 200,
) -> list[TextChunk]:
    """
    Chunk a parsed document into section-aware chunks.
    
    Strategy:
    1. Split by sections (SECTION X)
    2. Within sections, split by subsections (X.Y)
    3. If still too large, split by paragraphs
    4. Add overlap between chunks for retrieval continuity
    """
    chunks: list[TextChunk] = []
    chunk_index = 0

    for page in parsed.pages:
        sections = _split_by_sections(page.text)

        for section_info in sections:
            section_text = section_info["text"]
            section_id = section_info["section"]

            # If section is small enough, keep as one chunk
            if len(section_text) <= max_chunk_size:
                subsection = _detect_subsection(section_text)
                chunks.append(TextChunk(
                    id=str(uuid.uuid4()),
                    text=section_text,
                    page_number=page.page_number,
                    section=section_id,
                    subsection=subsection,
                    chunk_index=chunk_index,
                    metadata={
                        "headings": page.headings,
                        "char_count": len(section_text),
                    },
                ))
                chunk_index += 1
            else:
                # Split by paragraphs
                paragraphs = section_text.split('\n\n')
                current_text = ""
                current_subsection = None

                for para in paragraphs:
                    para = para.strip()
                    if not para:
                        continue

                    # Check for subsection
                    sub_match = SUBSECTION_PATTERN.match(para)
                    if sub_match:
                        current_subsection = sub_match.group(1)

                    if len(current_text) + len(para) > max_chunk_size and current_text:
                        # Emit current chunk
                        chunks.append(TextChunk(
                            id=str(uuid.uuid4()),
                            text=current_text.strip(),
                            page_number=page.page_number,
                            section=section_id,
                            subsection=current_subsection,
                            chunk_index=chunk_index,
                            metadata={
                                "headings": page.headings,
                                "char_count": len(current_text),
                            },
                        ))
                        chunk_index += 1

                        # Carry overlap
                        if overlap > 0:
                            current_text = current_text[-overlap:] + "\n\n" + para
                        else:
                            current_text = para
                    else:
                        current_text += ("\n\n" if current_text else "") + para

                # Emit remaining text
                if current_text.strip():
                    chunks.append(TextChunk(
                        id=str(uuid.uuid4()),
                        text=current_text.strip(),
                        page_number=page.page_number,
                        section=section_id,
                        subsection=current_subsection,
                        chunk_index=chunk_index,
                        metadata={
                            "headings": page.headings,
                            "char_count": len(current_text),
                        },
                    ))
                    chunk_index += 1

    return chunks


def _detect_subsection(text: str) -> str | None:
    """Detect subsection number from text."""
    match = SUBSECTION_PATTERN.search(text)
    return match.group(1) if match else None
