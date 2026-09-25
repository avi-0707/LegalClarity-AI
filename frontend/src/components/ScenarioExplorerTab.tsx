import React, { useState } from 'react';
import { Play, Bookmark, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import type { ScenarioResponse, Citation } from '../types';
import { api } from '../services/api';

interface ScenarioExplorerTabProps {
  documentId: string;
  onSelectCitation: (citation: Citation) => void;
}

export const ScenarioExplorerTab: React.FC<ScenarioExplorerTabProps> = ({
  documentId,
  onSelectCitation,
}) => {
  const [scenarioInput, setScenarioInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScenarioResponse | null>(null);

  const presetScenarios = [
    'Client delays invoice payment beyond the 45-day window.',
    'Contractor seeks early termination to accept a competing engagement.',
    'Reuse of pre-existing code libraries and open-source dependencies.',
  ];

  const handleRunScenario = async (text?: string) => {
    const query = text || scenarioInput;
    if (!query.trim() || loading) return;
    setLoading(true);
    try {
      const data = await api.analyzeScenario(documentId, query);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Sub-Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          Hypothetical Analysis
        </h3>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Test "what-if" contingencies against the agreement's provisions. Every assessment is grounded in the document text.
        </p>
      </div>

      {/* Preset Scenarios */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
          Common Scenarios
        </span>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {presetScenarios.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                setScenarioInput(s);
                handleRunScenario(s);
              }}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.35rem 0.7rem',
                fontSize: '0.74rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'border-color 0.15s ease',
              }}
              onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--amber-border)')}
              onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Input */}
      <div
        style={{
          padding: '0.75rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
        }}
      >
        <textarea
          rows={2}
          placeholder="Describe a hypothetical scenario (e.g., 'Client disputes 20% of the final invoice')..."
          value={scenarioInput}
          onChange={(e) => setScenarioInput(e.target.value)}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            resize: 'none',
            fontFamily: 'var(--font-primary)',
            lineHeight: 1.5,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            disabled={loading || !scenarioInput.trim()}
            onClick={() => handleRunScenario()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.35rem 0.75rem',
              backgroundColor: scenarioInput.trim() ? 'var(--amber-bg)' : 'transparent',
              border: `1px solid ${scenarioInput.trim() ? 'var(--amber-border)' : 'var(--border-subtle)'}`,
              borderRadius: 'var(--radius-xs)',
              color: scenarioInput.trim() ? 'var(--amber-bright)' : 'var(--text-dim)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: scenarioInput.trim() ? 'pointer' : 'default',
            }}
          >
            <Play size={13} />
            {loading ? 'Analyzing...' : 'Run Analysis'}
          </button>
        </div>
      </div>

      {/* Result Display */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          
          {/* Scenario Header */}
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
              Analysis Result
            </span>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.15rem' }}>
              "{result.scenario}"
            </h4>
          </div>

          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
            {result.analysis}
          </p>

          {/* Governing Provisions */}
          {result.relevant_provisions && result.relevant_provisions.length > 0 && (
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                Governing Provisions
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {result.relevant_provisions.map((p, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.65rem 0.85rem',
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--amber-bright)' }}>
                        §{p.section}: {p.title}
                      </span>
                      <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.15rem', lineHeight: 1.5, fontFamily: 'var(--font-legal)' }}>
                        "{p.text}"
                      </p>
                    </div>
                    {p.page_number && (
                      <button
                        className="citation-chip"
                        onClick={() =>
                          onSelectCitation({ page: p.page_number, section: p.section, text: p.text })
                        }
                        style={{ flexShrink: 0 }}
                      >
                        <Bookmark size={10} /> P.{p.page_number}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Facts vs Interpretations */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {result.facts_from_document && (
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <CheckCircle2 size={13} /> Established Facts
                </div>
                <ul style={{ paddingLeft: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {result.facts_from_document.map((f, i) => (
                    <li key={i} style={{ marginBottom: '0.2rem' }}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.interpretations && (
              <div style={{ padding: '0.85rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--amber-bright)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <AlertTriangle size={13} /> Interpretive Positions
                </div>
                <ul style={{ paddingLeft: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {result.interpretations.map((it, i) => (
                    <li key={i} style={{ marginBottom: '0.2rem' }}>{it}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Questions for Counsel */}
          {result.questions_to_ask && result.questions_to_ask.length > 0 && (
            <div style={{ padding: '0.85rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <HelpCircle size={13} /> Counsel Discussion Points
              </div>
              <ol style={{ paddingLeft: '1.1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {result.questions_to_ask.map((q, i) => (
                  <li key={i} style={{ marginBottom: '0.2rem' }}>{q}</li>
                ))}
              </ol>
            </div>
          )}

          <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
            {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
};
