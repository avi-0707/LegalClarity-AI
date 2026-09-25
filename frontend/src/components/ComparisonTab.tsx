import React, { useState, useEffect } from 'react';
import { GitCompare, PlusCircle, MinusCircle, RefreshCw, Bookmark, ArrowRight } from 'lucide-react';
import type { ComparisonData, Citation } from '../types';
import { api } from '../services/api';

interface ComparisonTabProps {
  onSelectCitation: (citation: Citation) => void;
}

export const ComparisonTab: React.FC<ComparisonTabProps> = ({ onSelectCitation }) => {
  const [data, setData] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getComparison('demo').then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        <div style={{ width: 20, height: 20, border: '2px solid var(--border-muted)', borderTopColor: 'var(--amber-bright)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
        Loading version comparison...
      </div>
    );
  }

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'modified': return { Icon: RefreshCw, badge: 'badge-neutral', label: 'Modified' };
      case 'removed': return { Icon: MinusCircle, badge: 'badge-high', label: 'Removed' };
      case 'added': return { Icon: PlusCircle, badge: 'badge-low', label: 'Added' };
      default: return { Icon: RefreshCw, badge: 'badge-neutral', label: type };
    }
  };

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <GitCompare size={16} color="var(--text-muted)" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Version Diff
          </h3>
        </div>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Substantive changes between contract versions with clause-level redlining.
        </p>
      </div>

      {/* Version Metadata */}
      <div style={{ padding: '0.85rem 1rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F87171' }}>
            {data.document_a_name}
          </span>
          <ArrowRight size={14} color="var(--text-dim)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#10B981' }}>
            {data.document_b_name}
          </span>
          <span style={{ marginLeft: 'auto', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
            {data.changes.length} substantive changes
          </span>
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {data.summary}
        </p>
      </div>

      {/* Changes List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {data.changes.map((change, idx) => {
          const { Icon, badge, label } = getChangeIcon(change.change_type);
          return (
            <div key={idx} style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-card)', overflow: 'hidden' }}>
              {/* Change Header */}
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                    <span className={`badge ${badge}`}>
                      <Icon size={11} /> {label}
                    </span>
                    {change.category && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                        [{change.category}]
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{change.title}</h4>
                </div>
                {change.source_a_page && (
                  <button
                    className="citation-chip"
                    onClick={() =>
                      onSelectCitation({ page: change.source_a_page, section: change.source_a_section })
                    }
                    style={{ flexShrink: 0 }}
                  >
                    <Bookmark size={10} /> §{change.source_a_section} · P.{change.source_a_page}
                  </button>
                )}
              </div>

              {/* Description */}
              <div style={{ padding: '0.65rem 1rem' }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {change.description}
                </p>
              </div>

              {/* Diff Grid */}
              {(change.old_text || change.new_text) && (
                <div className="clause-diff-grid" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  {change.old_text && (
                    <div className="clause-diff-box source-a">
                      <span style={{ fontSize: '0.68rem', color: '#F87171', fontWeight: 600, display: 'block', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        — Original
                      </span>
                      <p style={{ fontFamily: 'var(--font-legal)', fontSize: '0.78rem', color: '#FECDD3', lineHeight: 1.5 }}>
                        {change.old_text}
                      </p>
                    </div>
                  )}
                  {change.new_text && (
                    <div className="clause-diff-box source-b">
                      <span style={{ fontSize: '0.68rem', color: '#10B981', fontWeight: 600, display: 'block', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        + Revised
                      </span>
                      <p style={{ fontFamily: 'var(--font-legal)', fontSize: '0.78rem', color: '#A7F3D0', lineHeight: 1.5 }}>
                        {change.new_text}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
