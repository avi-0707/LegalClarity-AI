import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronLeft, ChevronRight, FileText, ArrowRight, X } from 'lucide-react';
import type { DocumentItem, DocumentPage } from '../types';

interface DocumentViewerProps {
  document: DocumentItem;
  targetCitation?: { page?: number; section?: string; text?: string } | null;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ document, targetCitation }) => {
  const pages: DocumentPage[] = document.pages || [];
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const textContainerRef = useRef<HTMLDivElement>(null);

  // Jump to page when citation changes
  useEffect(() => {
    if (targetCitation?.page) {
      const idx = targetCitation.page - 1;
      if (idx >= 0 && idx < pages.length) {
        setCurrentPageIndex(idx);
        if (textContainerRef.current) {
          textContainerRef.current.scrollTop = 0;
        }
      }
    }
  }, [targetCitation, pages.length]);

  const currentPage = pages[currentPageIndex] || {
    page_number: 1,
    text: 'Document content is loading or not available.',
    headings: [],
  };

  const highlightContent = (text: string) => {
    if (!text) return '';
    const activeSearch = searchQuery.trim();
    const activeCitationText = targetCitation?.text?.trim();

    if (!activeSearch && !activeCitationText) {
      return text;
    }

    const term = activeSearch || activeCitationText || '';
    if (term.length < 2) return text;

    try {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escaped})`, 'gi');
      const parts = text.split(regex);

      return parts.map((part, i) => {
        if (regex.test(part)) {
          return (
            <mark
              key={i}
              className={activeSearch ? 'search-match' : 'active-citation'}
            >
              {part}
            </mark>
          );
        }
        return part;
      });
    } catch {
      return text;
    }
  };

  return (
    <div className="document-pane">
      {/* Viewer Control Header */}
      <div
        style={{
          padding: '0.65rem 1rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
          <FileText size={15} color="var(--amber-bright)" style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={document.name}
          >
            {document.name}
          </span>
        </div>

        {/* Page Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
          <button
            className="btn btn-ghost btn-sm"
            disabled={currentPageIndex === 0}
            onClick={() => setCurrentPageIndex((prev) => Math.max(0, prev - 1))}
            style={{ padding: '0.2rem 0.4rem', border: '1px solid var(--border-subtle)' }}
            title="Previous Page"
          >
            <ChevronLeft size={13} />
          </button>
          
          <select
            value={currentPageIndex}
            onChange={(e) => setCurrentPageIndex(Number(e.target.value))}
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xs)',
              padding: '0.2rem 0.4rem',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {pages.map((_, idx) => (
              <option key={idx} value={idx}>
                Page {idx + 1} / {pages.length}
              </option>
            ))}
          </select>

          <button
            className="btn btn-ghost btn-sm"
            disabled={currentPageIndex >= pages.length - 1}
            onClick={() => setCurrentPageIndex((prev) => Math.min(pages.length - 1, prev + 1))}
            style={{ padding: '0.2rem 0.4rem', border: '1px solid var(--border-subtle)' }}
            title="Next Page"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Document Text Filter / Search Bar */}
      <div
        style={{
          padding: '0.4rem 1rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: 'rgba(10, 13, 20, 0.7)',
        }}
      >
        <Search size={13} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search verified contract terms (e.g., indemnity, non-compete, payment)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.78rem',
            width: '100%',
          }}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            title="Clear Search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Source Anchor Notification Banner */}
      {targetCitation && (
        <div
          style={{
            padding: '0.45rem 1rem',
            backgroundColor: 'var(--amber-bg)',
            borderBottom: '1px solid var(--amber-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.74rem',
            color: 'var(--amber-bright)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>Source Anchor:</span>
            <strong>Section {targetCitation.section || 'Cited Clause'}</strong>
            <span style={{ color: 'var(--text-secondary)' }}>· Page {targetCitation.page || currentPageIndex + 1}</span>
          </div>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            Evidence Highlighted
          </span>
        </div>
      )}

      {/* Authentic Legal Document Sheet */}
      <div ref={textContainerRef} className="legal-document-viewer">
        <div className="legal-document-page">
          <div className="legal-page-header">
            <span>{document.document_type || 'LEGAL INSTRUMENT'}</span>
            <span>SHEET {currentPage.page_number} OF {pages.length}</span>
            <span>CONFIDENTIAL</span>
          </div>

          <div className="legal-prose">
            {highlightContent(currentPage.text)}
          </div>
        </div>
      </div>

      {/* Section Jump Bar (Footer) */}
      {currentPage.headings && currentPage.headings.length > 0 && (
        <div
          style={{
            padding: '0.45rem 1rem',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            fontSize: '0.72rem',
          }}
        >
          <span style={{ color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600, fontSize: '0.68rem', letterSpacing: '0.04em' }}>
            Sections on Sheet:
          </span>
          {currentPage.headings.map((h, i) => (
            <span
              key={i}
              style={{
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                padding: '0.12rem 0.4rem',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              {h}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
