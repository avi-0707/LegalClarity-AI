import React from 'react';
import type { TimelineEvent, Citation } from '../types';

interface TimelineTabProps {
  timeline: TimelineEvent[];
  onSelectCitation: (citation: Citation) => void;
}

export const TimelineTab: React.FC<TimelineTabProps> = ({ timeline, onSelectCitation }) => {
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'effective':
        return 'badge-neutral';
      case 'payment':
        return 'badge-med';
      case 'notice':
        return 'badge-high';
      case 'expiry':
        return 'badge-low';
      default:
        return 'badge-neutral';
    }
  };

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          Deadlines &amp; Key Dates
        </h3>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Chronological extraction of all contractual milestones, notice periods, and expiration dates.
        </p>
      </div>

      {/* Timeline Data Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '6%' }}>#</th>
              <th style={{ width: '12%' }}>Type</th>
              <th style={{ width: '15%' }}>Date / Period</th>
              <th style={{ width: '22%' }}>Event</th>
              <th style={{ width: '30%' }}>Details</th>
              <th style={{ width: '15%', textAlign: 'right' }}>Source</th>
            </tr>
          </thead>
          <tbody>
            {timeline.map((event, idx) => (
              <tr key={idx}>
                <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
                  {idx + 1}
                </td>
                <td>
                  <span className={`badge ${getTypeBadge(event.event_type)}`}>
                    {event.event_type}
                  </span>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 600, color: 'var(--amber-bright)' }}>
                  {event.date_text || '—'}
                </td>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {event.title}
                </td>
                <td style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {event.description || '—'}
                </td>
                <td style={{ textAlign: 'right' }}>
                  {event.source_page && (
                    <button
                      className="citation-chip"
                      onClick={() =>
                        onSelectCitation({
                          page: event.source_page,
                          section: event.source_section,
                          text: event.source_text,
                        })
                      }
                    >
                      P.{event.source_page}, §{event.source_section || 'ref'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
        All dates are extracted directly from the document text. Dates without explicit calendar values are expressed as contractual periods relative to the effective date.
      </div>
    </div>
  );
};
