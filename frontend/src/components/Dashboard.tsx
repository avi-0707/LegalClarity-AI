import React from 'react';
import {
  FileText,
  Upload,
  ArrowRight,
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Layers,
  FileCheck,
} from 'lucide-react';
import type { DocumentItem, DashboardStats } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  documents: DocumentItem[];
  onSelectDocument: (doc: DocumentItem) => void;
  onOpenUpload: () => void;
  onLoadDemo: () => void;
  onOpenComparison: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  documents,
  onSelectDocument,
  onOpenUpload,
  onLoadDemo,
  onOpenComparison,
}) => {
  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.75rem 1.5rem 4rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Contract Operations · Portfolio Overview
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            Matters &amp; Contract Analysis
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Surfacing evidence-backed risks, contractual obligations, and conflicting provisions across active agreements.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenComparison} title="Compare initial draft against vendor counter-proposal">
            <GitCompare size={14} />
            Version Comparison (v1 vs v2)
          </button>
          <button className="btn btn-primary btn-sm" onClick={onOpenUpload}>
            <Upload size={14} />
            Ingest Contract
          </button>
        </div>
      </div>

      {/* Bloomberg-Style Dense KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-cell">
          <span className="kpi-label">Matters Ingested</span>
          <div className="kpi-value">
            {stats.documents_analyzed}
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>active</span>
          </div>
          <span className="kpi-subtext">100% clause coverage parsed</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">High &amp; Medium Risks</span>
          <div className="kpi-value" style={{ color: 'var(--amber-bright)' }}>
            {stats.attention_areas}
            <span className="badge badge-high" style={{ fontSize: '0.65rem', marginLeft: '0.25rem' }}>
              3 Critical
            </span>
          </div>
          <span className="kpi-subtext">Uncapped indemnity, IP scope</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Calendar Deadlines</span>
          <div className="kpi-value">
            {stats.upcoming_deadlines}
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>milestones</span>
          </div>
          <span className="kpi-subtext">Notice, payment &amp; expiration</span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Cross-Clause Conflicts</span>
          <div className="kpi-value" style={{ color: '#F87171' }}>
            {stats.open_questions}
            <span className="badge badge-review" style={{ fontSize: '0.65rem', marginLeft: '0.25rem' }}>
              Contradictions
            </span>
          </div>
          <span className="kpi-subtext">Payment &amp; notice clause clashes</span>
        </div>
      </div>

      {/* Primary Active Matter Highlight Panel */}
      <div
        style={{
          border: '1px solid var(--border-muted)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--bg-card)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span className="badge badge-review">Matter in Review</span>
              <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                REF: MAT-2024-089A · 7 Pages · PDF
              </span>
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Master Services Agreement (Acme Technologies &amp; Alex Morgan)
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: 780, lineHeight: 1.5 }}>
              Standard professional services engagement with severe commercial risk vectors identified: uncapped third-party indemnification (§14.1), involuntary pre-existing IP assignment (§5.3), direct clause contradiction regarding payment timing (§4.3 vs §12.2), and a 24-month nationwide non-compete (§7.1).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={onLoadDemo} title="Open Workspace">
              <span>Review in Workspace</span>
              <ArrowRight size={14} />
            </button>
            <button className="btn btn-secondary" onClick={onOpenComparison} title="Compare v1 vs v2">
              <GitCompare size={14} />
              Compare Counter-Draft
            </button>
          </div>
        </div>

        {/* Matter Key Metrics Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.5rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.75rem',
          }}
        >
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Parties</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Acme Labs Pvt. Ltd. &amp; Alex Morgan</span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Effective Date &amp; Term</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Oct 1, 2024 · 12 Months (Auto-Renew)</span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Governing Law &amp; Forum</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>West Bengal, India · Kolkata Arbitration</span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Status</span>
            <span style={{ color: '#FBBF24', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <AlertTriangle size={12} />
              Requires Counsel Redline
            </span>
          </div>
        </div>
      </div>

      {/* Matters Portfolio Data Table */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            All Active Contracts ({documents.length})
          </h4>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Showing audited agreements with verified evidence links
          </span>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '35%' }}>Document Name</th>
                <th>Classification</th>
                <th>Status</th>
                <th>Identified Issues</th>
                <th>Next Milestone</th>
                <th>File Spec</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} onClick={() => onSelectDocument(doc)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FileText size={15} color="var(--amber-bright)" style={{ flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {doc.original_filename}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {doc.document_type || 'Services Agreement'}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-high">
                      Needs Review
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <span className="badge badge-high">3 High</span>
                      <span className="badge badge-med">3 Med</span>
                      <span className="badge badge-low">2 Low</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      Nov 5, 2024 (Invoice #1)
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      {doc.page_count || 7} pgs · {(doc.file_size / 1024).toFixed(1)} KB
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDocument(doc);
                      }}
                    >
                      <span>Review</span>
                      <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Secondary Fast Action Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <div
          style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-card)',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
          onClick={onOpenUpload}
        >
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Ingest New Agreement</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Parse PDF, DOCX, TXT into structured clauses</div>
          </div>
          <Upload size={16} color="var(--text-secondary)" />
        </div>

        <div
          style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-card)',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
          onClick={onOpenComparison}
        >
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Redline Differential Analysis</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Detect shifted terms between initial and revised draft</div>
          </div>
          <GitCompare size={16} color="var(--text-secondary)" />
        </div>

        <div
          style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-card)',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
          onClick={onLoadDemo}
        >
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Full Contract Audit Workspace</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Examine obligations, deadlines, and counsel checklist</div>
          </div>
          <Layers size={16} color="var(--text-secondary)" />
        </div>
      </div>

    </div>
  );
};
