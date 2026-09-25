import React, { useState, useRef, useEffect } from 'react';
import { Send, Bookmark, User, Scale } from 'lucide-react';
import type { QAMessage, Citation } from '../types';
import { api } from '../services/api';

interface GroundedQATabProps {
  documentId: string;
  onSelectCitation: (citation: Citation) => void;
}

export const GroundedQATab: React.FC<GroundedQATabProps> = ({ documentId, onSelectCitation }) => {
  const [messages, setMessages] = useState<QAMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        'Enter a question about this agreement. All responses are sourced exclusively from the document text with verifiable section and page references. No external knowledge is used.',
      created_at: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'What notice period applies for early termination?',
    'Is indemnification liability capped at a specific amount?',
    'What are the invoice submission and late-payment terms?',
    'Can pre-existing code libraries be reused under this agreement?',
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (questionText?: string) => {
    const query = questionText || input;
    if (!query.trim() || loading) return;

    const userMsg: QAMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setInput('');
    setLoading(true);

    try {
      const resp = await api.askQuestion(documentId, query);
      const assistantMsg: QAMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content: resp.answer,
        citations: resp.citations,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-err-${Date.now()}`,
          role: 'assistant',
          content: 'Unable to process this query. Please rephrase and try again.',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>
      
      {/* Sub-Header */}
      <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          Document Interrogation
        </h3>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Ask natural-language questions. All responses are grounded in the document text with verifiable clause references.
        </p>
      </div>

      {/* Suggested Query Chips */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.35rem 0.7rem',
                fontSize: '0.74rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'border-color 0.15s ease',
              }}
              onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--amber-border)')}
              onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Message Thread */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              display: 'flex',
              gap: '0.6rem',
              alignItems: 'flex-start',
              flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
              maxWidth: '90%',
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            {/* Avatar */}
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: m.role === 'assistant' ? 'var(--amber-bg)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${m.role === 'assistant' ? 'var(--amber-border)' : 'var(--border-subtle)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                color: m.role === 'assistant' ? 'var(--amber-bright)' : 'var(--text-muted)',
              }}
            >
              {m.role === 'assistant' ? <Scale size={14} /> : <User size={14} />}
            </div>

            {/* Content */}
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: m.role === 'user' ? 'rgba(217, 119, 6, 0.06)' : 'var(--bg-card)',
                border: `1px solid ${m.role === 'user' ? 'var(--amber-border)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                {m.content}
              </p>

              {/* Citations */}
              {m.citations && m.citations.length > 0 && (
                <div style={{ marginTop: '0.65rem', paddingTop: '0.55rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.3rem', fontWeight: 600 }}>
                    Source References
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {m.citations.map((c, i) => (
                      <button
                        key={i}
                        className="citation-chip"
                        onClick={() => onSelectCitation(c)}
                        title={`Click to view: "${c.text}"`}
                      >
                        <Bookmark size={10} />
                        §{c.section || 'ref'} · P.{c.page}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--amber-bg)',
                border: '1px solid var(--amber-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Scale size={14} color="var(--amber-bright)" />
            </div>
            <div style={{ padding: '0.6rem 0.85rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                <div style={{ width: 12, height: 12, border: '1.5px solid var(--border-muted)', borderTopColor: 'var(--amber-bright)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Verifying provisions and extracting references...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{
          display: 'flex',
          gap: '0.5rem',
          padding: '0.4rem',
          backgroundColor: 'var(--bg-card)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <input
          type="text"
          placeholder="Ask about obligations, liabilities, terms, or definitions..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            paddingLeft: '0.5rem',
            fontFamily: 'var(--font-primary)',
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.35rem 0.75rem',
            backgroundColor: input.trim() ? 'var(--amber-bg)' : 'transparent',
            border: `1px solid ${input.trim() ? 'var(--amber-border)' : 'var(--border-subtle)'}`,
            borderRadius: 'var(--radius-xs)',
            color: input.trim() ? 'var(--amber-bright)' : 'var(--text-dim)',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: input.trim() ? 'pointer' : 'default',
          }}
        >
          <Send size={13} />
          Submit
        </button>
      </form>
    </div>
  );
};
