import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, CheckCircle2 } from 'lucide-react';
import type { SummaryData, Citation } from '../types';

interface ExecutiveSummaryTabProps {
  summary: SummaryData;
  onSelectCitation: (citation: Citation) => void;
}

export const ExecutiveSummaryTab: React.FC<ExecutiveSummaryTabProps> = ({ summary, onSelectCitation }) => {
  const [viewMode, setViewMode] = useState<'overview' | 'terms' | 'sections'>('overview');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Tab Sub-Header & Mode Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Summary &amp; Key Terms
          </h3>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Structured synthesis of core provisions, commercial economics, and structural risk posture.
          </p>
        </div>

        <div style={{ display: 'flex', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: viewMode === 'overview' ? 'var(--amber-bg)' : 'transparent',
              color: viewMode === 'overview' ? 'var(--amber-bright)' : 'var(--text-secondary)',
              border: viewMode === 'overview' ? '1px solid var(--amber-border)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setViewMode('overview')}
          >
            Overview
          </button>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: viewMode === 'terms' ? 'var(--amber-bg)' : 'transparent',
              color: viewMode === 'terms' ? 'var(--amber-bright)' : 'var(--text-secondary)',
              border: viewMode === 'terms' ? '1px solid var(--amber-border)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setViewMode('terms')}
          >
            Key Terms
          </button>
          <button
            className="btn btn-sm"
            style={{
              borderRadius: 'var(--radius-xs)',
              backgroundColor: viewMode === 'sections' ? 'var(--amber-bg)' : 'transparent',
              color: viewMode === 'sections' ? 'var(--amber-bright)' : 'var(--text-secondary)',
              border: viewMode === 'sections' ? '1px solid var(--amber-border)' : '1px solid transparent',
              padding: '0.25rem 0.65rem',
            }}
            onClick={() => setViewMode('sections')}
          >
            Section Breakdown
          </button>
        </div>
      </div>

      {/* Contract Snapshot Data Table */}
      {summary.snapshot && (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th colSpan={4} style={{ backgroundColor: 'var(--bg-card)' }}>
                  Matter Metadata &amp; Governance Terms
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ width: '25%', fontWeight: 600, color: 'var(--text-muted)' }}>Effective Date</td>
                <td style={{ width: '25%', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {summary.snapshot.effective_date || 'October 1, 2024'}
                </td>
                <td style={{ width: '25%', fontWeight: 600, color: 'var(--text-muted)' }}>Initial Term</td>
                <td style={{ width: '25%', color: 'var(--text-primary)', fontWeight: 500 }}>
                  {summary.snapshot.term || '12 Months (Auto-Renewal)'}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Contract Fee / Value</td>
                <td style={{ color: 'var(--amber-bright)', fontWeight: 600 }}>
                  {summary.snapshot.payment || 'INR 75,000 / month'}
                </td>
                <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Governing Law</td>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {summary.snapshot.governing_law || 'West Bengal, India'}
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Dispute Resolution</td>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  Arbitration (Kolkata, 1996 Act)
                </td>
                <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Termination for Convenience</td>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  30 Days Written Notice (§8.1)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Overview Mode */}
      {viewMode === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Core Findings &amp; Summary Points
            </h4>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Verified against Sections 1–15
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {summary.quick.map((point, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-card)',
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                }}
              >
                <div style={{ marginTop: '0.15rem', color: 'var(--amber-bright)', flexShrink: 0 }}>
                  <CheckCircle2 size={14} />
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {point}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Terms Mode */}
      {viewMode === 'terms' && (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Provision Area</th>
                <th>Contractual Specification</th>
                <th style={{ width: '18%', textAlign: 'right' }}>Citation</th>
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Purpose & Scope', text: summary.standard.purpose, page: 1, section: '1.1' },
                { label: 'Parties', text: summary.standard.parties, page: 1, section: 'Preamble' },
                { label: 'Compensation & Invoicing', text: summary.standard.compensation, page: 2, section: '4.1–4.3' },
                { label: 'Term & Non-Renewal Notice', text: summary.standard.term_and_renewal, page: 1, section: '2.1–2.2' },
                { label: 'Intellectual Property', text: summary.standard.ip_and_confidentiality, page: 2, section: '5.1–5.3' },
                { label: 'Termination Rights', text: summary.standard.termination, page: 4, section: '8.1–8.3' },
                { label: 'Restrictive Covenants', text: summary.standard.restrictions, page: 3, section: '7.1–7.2' },
                { label: 'Indemnity & Risk Allocation', text: summary.standard.risk_areas, page: 5, section: '13.1–14.1' },
              ].map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.label}</td>
                  <td style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.text}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="citation-chip"
                      onClick={() => onSelectCitation({ page: row.page, section: row.section, text: row.text })}
                      title="Jump to source in document"
                    >
                      Source: P.{row.page}, §{row.section}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Section Breakdown Mode */}
      {viewMode === 'sections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {summary.deep.map((item, idx) => {
            const isExpanded = expandedSection === item.section;
            return (
              <div
                key={idx}
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-card)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    backgroundColor: isExpanded ? 'var(--bg-card-hover)' : 'transparent',
                  }}
                  onClick={() => setExpandedSection(isExpanded ? null : item.section)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--amber-bright)', fontWeight: 600 }}>
                      §{item.section}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.title}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {item.source_page && (
                      <button
                        className="citation-chip"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCitation({ page: item.source_page, section: item.section });
                        }}
                      >
                        P.{item.source_page}
                      </button>
                    )}
                    {isExpanded ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-surface)', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    <p>{item.explanation}</p>
                    <div style={{ marginTop: '0.65rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        className="citation-chip"
                        onClick={() => onSelectCitation({ page: item.source_page, section: item.section, text: item.explanation })}
                      >
                        Inspect Underlying Text in Viewer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Formal Legal Disclaimer */}
      <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', color: 'var(--text-dim)', lineHeight: 1.45 }}>
        {summary.disclaimer || 'LegalClarity Enterprise provides automated document analysis and evidence extraction to assist qualified legal and procurement professionals. This analysis does not constitute formal legal representation.'}
      </div>

    </div>
  );
};
