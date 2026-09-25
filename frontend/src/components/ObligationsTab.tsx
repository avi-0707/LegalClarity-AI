import React, { useState } from 'react';
import type { Obligation, Citation } from '../types';

interface ObligationsTabProps {
  obligations: Obligation[];
  onSelectCitation: (citation: Citation) => void;
}

export const ObligationsTab: React.FC<ObligationsTabProps> = ({ obligations, onSelectCitation }) => {
  const [partyFilter, setPartyFilter] = useState<'All' | 'Contractor' | 'Client' | 'Both'>('All');

  const filtered = obligations.filter((o) => {
    if (partyFilter === 'All') return true;
    return o.party.toLowerCase().includes(partyFilter.toLowerCase());
  });

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Obligations Matrix
          </h3>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Structured extraction of all binding commitments, triggers, deadlines, and consequences.
          </p>
        </div>

        <div style={{ display: 'flex', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
          {(['All', 'Contractor', 'Client', 'Both'] as const).map((f) => (
            <button
              key={f}
              className="btn btn-sm"
              style={{
                borderRadius: 'var(--radius-xs)',
                backgroundColor: partyFilter === f ? 'var(--amber-bg)' : 'transparent',
                color: partyFilter === f ? 'var(--amber-bright)' : 'var(--text-secondary)',
                border: partyFilter === f ? '1px solid var(--amber-border)' : '1px solid transparent',
                padding: '0.25rem 0.65rem',
              }}
              onClick={() => setPartyFilter(f)}
            >
              {f} {f === 'All' ? `(${obligations.length})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Obligations Data Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '14%' }}>Party</th>
              <th style={{ width: '30%' }}>Obligation</th>
              <th style={{ width: '15%' }}>Trigger / Condition</th>
              <th style={{ width: '12%' }}>Deadline</th>
              <th style={{ width: '17%' }}>Consequence</th>
              <th style={{ width: '12%', textAlign: 'right' }}>Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((obl, idx) => (
              <tr key={idx}>
                <td>
                  <span
                    className={`badge ${
                      obl.party.toLowerCase().includes('contractor')
                        ? 'badge-low'
                        : obl.party.toLowerCase().includes('both')
                        ? 'badge-neutral'
                        : 'badge-med'
                    }`}
                  >
                    {obl.party}
                  </span>
                </td>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.5 }}>
                  {obl.obligation}
                </td>
                <td style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
                  {obl.trigger || obl.condition || '—'}
                </td>
                <td>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: obl.deadline ? 'var(--amber-bright)' : 'var(--text-dim)' }}>
                    {obl.deadline || '—'}
                  </span>
                </td>
                <td style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
                  {obl.consequence || '—'}
                </td>
                <td style={{ textAlign: 'right' }}>
                  {obl.source_page && (
                    <button
                      className="citation-chip"
                      onClick={() =>
                        onSelectCitation({
                          page: obl.source_page,
                          section: obl.source_section,
                          text: obl.source_text,
                        })
                      }
                      title="Navigate to clause in document"
                    >
                      P.{obl.source_page}, §{obl.source_section || 'ref'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
        Each obligation is extracted from the document text and linked to its source clause. Click any Source reference to inspect the underlying provision in the document viewer.
      </div>
    </div>
  );
};
