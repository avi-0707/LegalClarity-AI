import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Inconsistency, Citation } from '../types';

interface InconsistenciesTabProps {
  inconsistencies: Inconsistency[];
  onSelectCitation: (citation: Citation) => void;
}

export const InconsistenciesTab: React.FC<InconsistenciesTabProps> = ({
  inconsistencies,
  onSelectCitation,
}) => {
  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <AlertTriangle size={16} color="#F87171" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Cross-Clause Conflicts ({inconsistencies.length})
          </h3>
        </div>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Provisions within this agreement that directly contradict each other, creating ambiguity or enforcement risk.
        </p>
      </div>

      {/* Conflict Cards with Side-by-Side Clause Comparison */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {inconsistencies.map((item, idx) => (
          <div
            key={idx}
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-card)',
              overflow: 'hidden',
            }}
          >
            {/* Conflict Header */}
            <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span className="badge badge-high">Conflict {idx + 1}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.title}
                  </span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {item.description}
                </p>
              </div>
            </div>

            {/* Side-by-Side Clause Comparison */}
            {item.provision_a && item.provision_b && (
              <div className="clause-diff-grid">
                {/* Provision A */}
                <div className="clause-diff-box source-a">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--amber-bright)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Provision A
                    </span>
                    {item.provision_a.section && (
                      <button
                        className="citation-chip"
                        onClick={() =>
                          onSelectCitation({
                            page: item.provision_a!.page,
                            section: item.provision_a!.section,
                            text: item.provision_a!.text,
                          })
                        }
                      >
                        §{item.provision_a.section} · P.{item.provision_a.page}
                      </button>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, fontFamily: 'var(--font-legal)', fontSize: '0.82rem' }}>
                    "{item.provision_a.text}"
                  </p>
                  {item.provision_a.value && (
                    <div style={{ marginTop: '0.35rem', padding: '0.3rem 0.5rem', backgroundColor: 'rgba(217, 119, 6, 0.08)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--amber-border)', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--amber-bright)', fontWeight: 600 }}>
                      Stated Value: {item.provision_a.value}
                    </div>
                  )}
                </div>

                {/* Provision B */}
                <div className="clause-diff-box source-b">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#93C5FD', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Provision B
                    </span>
                    {item.provision_b.section && (
                      <button
                        className="citation-chip"
                        onClick={() =>
                          onSelectCitation({
                            page: item.provision_b!.page,
                            section: item.provision_b!.section,
                            text: item.provision_b!.text,
                          })
                        }
                      >
                        §{item.provision_b.section} · P.{item.provision_b.page}
                      </button>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, fontFamily: 'var(--font-legal)', fontSize: '0.82rem' }}>
                    "{item.provision_b.text}"
                  </p>
                  {item.provision_b.value && (
                    <div style={{ marginTop: '0.35rem', padding: '0.3rem 0.5rem', backgroundColor: 'rgba(59, 130, 246, 0.08)', borderRadius: 'var(--radius-xs)', border: '1px solid rgba(59, 130, 246, 0.25)', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#93C5FD', fontWeight: 600 }}>
                      Stated Value: {item.provision_b.value}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Recommended Resolution */}
            {item.question && (
              <div style={{ padding: '0.65rem 1rem', borderTop: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-surface)', fontSize: '0.76rem' }}>
                <span style={{ color: 'var(--amber-bright)', fontWeight: 600, marginRight: '0.35rem' }}>
                  Resolution Required:
                </span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {item.question}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
