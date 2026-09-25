import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, Printer, HelpCircle } from 'lucide-react';
import type { LawyerBrief, ChecklistData, ChecklistItem } from '../types';
import { api } from '../services/api';

interface LawyerPrepTabProps {
  documentId: string;
}

export const LawyerPrepTab: React.FC<LawyerPrepTabProps> = ({ documentId }) => {
  const [brief, setBrief] = useState<LawyerBrief | null>(null);
  const [checklist, setChecklist] = useState<ChecklistData | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'brief' | 'checklist'>('brief');

  useEffect(() => {
    api.getLawyerBrief(documentId).then(setBrief);
    api.getChecklist(documentId).then(setChecklist);
  }, [documentId]);

  const handleToggleChecklist = async (item: ChecklistItem) => {
    if (!item.id) return;
    await api.toggleChecklistItem(item.id, !item.is_checked);
    setChecklist((prev) => {
      if (!prev) return prev;
      const cat = item.category as keyof ChecklistData;
      return {
        ...prev,
        [cat]: prev[cat].map((i) => (i.id === item.id ? { ...i, is_checked: !i.is_checked } : i)),
      };
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (!brief || !checklist) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        <div style={{ width: 20, height: 20, border: '2px solid var(--border-muted)', borderTopColor: 'var(--amber-bright)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
        Preparing counsel briefing packet...
      </div>
    );
  }

  const renderChecklistSection = (title: string, items: ChecklistItem[], borderColor: string) => (
    <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', overflow: 'hidden' }}>
      <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-subtle)', borderLeft: `3px solid ${borderColor}` }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {title}
        </h4>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            onClick={() => handleToggleChecklist(item)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              borderBottom: idx < items.length - 1 ? '1px solid var(--border-subtle)' : 'none',
              transition: 'background-color 0.12s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {item.is_checked ? (
              <CheckSquare size={16} color="#10B981" style={{ flexShrink: 0 }} />
            ) : (
              <Square size={16} color="var(--text-dim)" style={{ flexShrink: 0 }} />
            )}
            <span
              style={{
                fontSize: '0.8rem',
                color: item.is_checked ? 'var(--text-dim)' : 'var(--text-primary)',
                textDecoration: item.is_checked ? 'line-through' : 'none',
                lineHeight: 1.5,
              }}
            >
              {item.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Counsel Preparation
          </h3>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Structured briefing packet for attorney review and pre-/post-execution checklists.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
            {(['brief', 'checklist'] as const).map((t) => (
              <button
                key={t}
                className="btn btn-sm"
                style={{
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: activeSubTab === t ? 'var(--amber-bg)' : 'transparent',
                  color: activeSubTab === t ? 'var(--amber-bright)' : 'var(--text-secondary)',
                  border: activeSubTab === t ? '1px solid var(--amber-border)' : '1px solid transparent',
                  padding: '0.25rem 0.65rem',
                  textTransform: 'capitalize',
                }}
                onClick={() => setActiveSubTab(t)}
              >
                {t === 'brief' ? 'Briefing' : 'Checklist'}
              </button>
            ))}
          </div>

          <button
            onClick={handlePrint}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.3rem 0.6rem',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-muted)',
              fontSize: '0.74rem',
              cursor: 'pointer',
            }}
            title="Print or Save PDF"
          >
            <Printer size={13} />
            Export
          </button>
        </div>
      </div>

      {activeSubTab === 'brief' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Document Overview */}
          <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '1rem', backgroundColor: 'var(--bg-card)' }}>
            <h4 style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem' }}>
              Agreement Overview
            </h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {brief.document_overview}
            </p>
          </div>

          {/* Key Facts */}
          <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '1rem', backgroundColor: 'var(--bg-card)' }}>
            <h4 style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.55rem' }}>
              Key Contractual Facts
            </h4>
            <div className="data-table-container">
              <table className="data-table">
                <tbody>
                  {Object.entries(brief.key_facts).map(([key, val], idx) => (
                    <tr key={idx}>
                      <td style={{ width: '35%', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Priority Items */}
          <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', overflow: 'hidden' }}>
            <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-subtle)', borderLeft: '3px solid #F87171' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Items Requiring Attorney Review
              </h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {brief.items_to_discuss.map((item, idx) => (
                <div key={idx} style={{ padding: '0.65rem 1rem', borderBottom: idx < brief.items_to_discuss.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.title}
                    </span>
                    <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{item.source}</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Questions for Counsel */}
          <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', overflow: 'hidden' }}>
            <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HelpCircle size={14} color="var(--text-muted)" />
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Questions for Counsel
              </h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {brief.questions_for_counsel.map((q, idx) => (
                <div key={idx} style={{ padding: '0.5rem 1rem', borderBottom: idx < brief.questions_for_counsel.length - 1 ? '1px solid var(--border-subtle)' : 'none', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', marginRight: '0.5rem', fontSize: '0.72rem' }}>
                    {idx + 1}.
                  </span>
                  {q}
                </div>
              ))}
            </div>
          </div>

          {/* Information Gaps */}
          {brief.information_not_found && brief.information_not_found.length > 0 && (
            <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '1rem', backgroundColor: 'var(--bg-card)' }}>
              <h4 style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem' }}>
                Provisions Not Found (Potential Gaps)
              </h4>
              <ul style={{ paddingLeft: '1.1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {brief.information_not_found.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
            {brief.disclaimer}
          </div>
        </div>
      )}

      {activeSubTab === 'checklist' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {renderChecklistSection('Pre-Execution', checklist.before_signing, 'var(--amber-bright)')}
          {renderChecklistSection('Post-Execution', checklist.after_signing, '#10B981')}
          {renderChecklistSection('Upcoming Deadlines', checklist.upcoming, '#93C5FD')}
        </div>
      )}
    </div>
  );
};
