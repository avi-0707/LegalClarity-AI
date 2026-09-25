import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, ChevronRight, FileText } from 'lucide-react';
import type { RiskFinding, Citation } from '../types';

interface RiskRadarTabProps {
  findings: RiskFinding[];
  counts: Record<string, number>;
  onSelectCitation: (citation: Citation) => void;
}

export const RiskRadarTab: React.FC<RiskRadarTabProps> = ({ findings, counts, onSelectCitation }) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | 'high_attention' | 'needs_review' | 'potential_attention'>('all');

  const filtered = findings.filter((f) => {
    if (severityFilter === 'all') return true;
    return f.severity === severityFilter;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high_attention':
        return <span className="badge badge-high">High</span>;
      case 'needs_review':
        return <span className="badge badge-med">Medium</span>;
      case 'potential_attention':
        return <span className="badge badge-low">Low</span>;
      default:
        return <span className="badge badge-neutral">Info</span>;
    }
  };

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header & Severity Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Risk Review
          </h3>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Evidence-backed legal risk analysis, asymmetric liabilities, and commercial exposures.
          </p>
        </div>

        <div style={{ display: 'flex', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: severityFilter === 'all' ? 'var(--amber-bg)' : 'transparent',
              color: severityFilter === 'all' ? 'var(--amber-bright)' : 'var(--text-secondary)',
              border: severityFilter === 'all' ? '1px solid var(--amber-border)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setSeverityFilter('all')}
          >
            All ({findings.length})
          </button>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: severityFilter === 'high_attention' ? 'rgba(239, 68, 68, 0.12)' : 'transparent',
              color: severityFilter === 'high_attention' ? '#F87171' : 'var(--text-secondary)',
              border: severityFilter === 'high_attention' ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setSeverityFilter('high_attention')}
          >
            High ({counts.high || 3})
          </button>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: severityFilter === 'needs_review' ? 'var(--amber-bg)' : 'transparent',
              color: severityFilter === 'needs_review' ? 'var(--amber-bright)' : 'var(--text-secondary)',
              border: severityFilter === 'needs_review' ? '1px solid var(--amber-border)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setSeverityFilter('needs_review')}
          >
            Medium ({counts.needsReview || 3})
          </button>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: severityFilter === 'potential_attention' ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
              color: severityFilter === 'potential_attention' ? '#93C5FD' : 'var(--text-secondary)',
              border: severityFilter === 'potential_attention' ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setSeverityFilter('potential_attention')}
          >
            Low ({counts.potential || 2})
          </button>
        </div>
      </div>

      {/* Findings List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {filtered.map((item, idx) => (
          <div key={idx} className="finding-row">
            
            {/* Header: Badge, Category, Title, Source Chip */}
            <div className="finding-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                {getSeverityBadge(item.severity)}
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                  {item.category}
                </span>
                <span className="finding-title">
                  {item.title}
                </span>
              </div>

              {item.source_page && (
                <button
                  className="citation-chip"
                  onClick={() =>
                    onSelectCitation({
                      page: item.source_page,
                      section: item.source_section,
                      text: item.source_text,
                    })
                  }
                  title="Navigate to exact clause in viewer"
                >
                  Source: Page {item.source_page}, §{item.source_section || 'ref'}
                </button>
              )}
            </div>

            {/* Explanation */}
            <p className="finding-details">
              {item.explanation}
            </p>

            {/* Evidence Block */}
            {item.evidence && (
              <div
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  color: '#CBD5E1',
                  lineHeight: 1.5,
                }}
              >
                <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', marginBottom: '0.2rem', letterSpacing: '0.04em' }}>
                  Exact Textual Evidence:
                </span>
                "{item.evidence}"
              </div>
            )}

            {/* Bottom 2-Column Grid: Exposure & Recommended Redline */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '0.85rem',
                paddingTop: '0.65rem',
                borderTop: '1px solid var(--border-subtle)',
                fontSize: '0.76rem',
              }}
            >
              {item.potential_implication && (
                <div>
                  <span style={{ color: '#F87171', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>
                    Commercial Exposure:
                  </span>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {item.potential_implication}
                  </p>
                </div>
              )}

              {item.recommended_question && (
                <div>
                  <span style={{ color: 'var(--amber-bright)', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>
                    Recommended Redline / Question:
                  </span>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    "{item.recommended_question}"
                  </p>
                </div>
              )}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
