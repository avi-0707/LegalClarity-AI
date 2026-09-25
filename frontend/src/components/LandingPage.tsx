import React from 'react';
import {
  ShieldCheck,
  Zap,
  FileSearch,
  Scale,
  AlertTriangle,
  GitCompare,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Eye,
  HelpCircle,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLaunchDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLaunchDemo }) => {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.5rem 6rem' }}>
      {/* Hero Section */}
      <section style={{ textAlign: 'center', marginBottom: '5rem', position: 'relative' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 1rem',
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: 999,
            fontSize: '0.85rem',
            color: 'var(--accent-gold-light)',
            marginBottom: '1.5rem',
            fontWeight: 500,
          }}
        >
          <Sparkles size={14} color="#F59E0B" />
          <span>Hack2Skill Judging Prototype · Built for Complete Explainability</span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3.75rem',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            marginBottom: '1.5rem',
            background: 'linear-gradient(180deg, #FFFFFF 20%, #94A3B8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Legal documents shouldn't <br />
          require a law degree.
        </h1>

        <p
          style={{
            fontSize: '1.25rem',
            color: 'var(--text-secondary)',
            maxWidth: 760,
            margin: '0 auto 2.5rem',
            lineHeight: 1.6,
          }}
        >
          Transform complex contracts, agreements, and policies into clear, verifiable explanations.
          Pinpoint hidden risks, conflicting terms, key obligations, and lawyer-ready questions — with
          every claim grounded in verifiable document citations.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" style={{ padding: '0.8rem 1.75rem', fontSize: '1.05rem' }} onClick={onLaunchDemo}>
            <Sparkles size={18} />
            Explore Acme Demo Contract
            <ArrowRight size={16} />
          </button>
          <button className="btn btn-secondary" style={{ padding: '0.8rem 1.75rem', fontSize: '1.05rem' }} onClick={onGetStarted}>
            <FileSearch size={18} />
            Upload Your Own Contract
          </button>
        </div>

        {/* Verification badges */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2rem',
            marginTop: '3.5rem',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} color="#10B981" /> 100% Deterministic Citations
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} color="#10B981" /> Anti-Hallucination Guardrails
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} color="#10B981" /> Zero Training on User Data
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} color="#10B981" /> Client-Side Privacy Guarantee
          </span>
        </div>
      </section>

      {/* Core Differentiator Banner */}
      <section
        className="glass-panel"
        style={{
          padding: '2rem',
          marginBottom: '5rem',
          borderLeft: '4px solid var(--accent-gold)',
          background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.05) 0%, rgba(15, 23, 42, 0.8) 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={26} color="#F59E0B" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700 }}>
            Not Just Another LLM Wrapper — Grounded Intelligence
          </h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
          Generic chatbots hallucinate terms and provide speculative advice. LegalClarity AI pairs deterministic
          rule evaluation with RAG-based context extraction. Every obligation, risk tag, and timeline event is tied
          to the precise page and section. When provisions conflict (e.g. 15-day vs 30-day payment), we flag the
          exact contradiction rather than guessing.
        </p>
      </section>

      {/* 5-Step Workflow */}
      <section style={{ marginBottom: '5rem' }}>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: '0.5rem',
          }}
        >
          Upload → Understand → Verify → Identify → Prepare
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem', fontSize: '1rem' }}>
          Designed specifically for contractors, freelancers, small business owners, and non-lawyers.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem' }}>
          {[
            {
              step: '01',
              title: 'Ingest & Structure',
              desc: 'Upload PDF, DOCX, or TXT. Automatic extraction of clauses, recitals, exhibits, and structural headings.',
              icon: FileSearch,
              color: '#3B82F6',
            },
            {
              step: '02',
              title: 'Understand',
              desc: 'Multi-tiered summaries (30-second quick takeaway, 3-minute executive brief, deep section breakdown).',
              icon: Zap,
              color: '#F59E0B',
            },
            {
              step: '03',
              title: 'Verify Grounding',
              desc: 'Click on any finding or citation chip to highlight the source paragraph and page in the viewer.',
              icon: Eye,
              color: '#10B981',
            },
            {
              step: '04',
              title: 'Identify Traps',
              desc: 'Pinpoint uncapped liabilities, broad pre-existing IP assignments, and contradictory notice periods.',
              icon: AlertTriangle,
              color: '#F43F5E',
            },
            {
              step: '05',
              title: 'Prepare & Act',
              desc: 'Export lawyer-ready briefing notes, hypothetical scenario outputs, and actionable signing checklists.',
              icon: Briefcase,
              color: '#6366F1',
            },
          ].map((item, i) => (
            <div key={i} className="glass-panel" style={{ padding: '1.75rem 1.25rem', position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                }}
              >
                {item.step}
              </span>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: `rgba(${item.color === '#F59E0B' ? '245, 158, 11' : item.color === '#F43F5E' ? '244, 63, 94' : item.color === '#10B981' ? '16, 185, 129' : '99, 102, 241'}, 0.15)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: item.color,
                  marginBottom: '1.25rem',
                }}
              >
                <item.icon size={22} />
              </div>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                {item.title}
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section style={{ marginBottom: '5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, textAlign: 'center', marginBottom: '3rem' }}>
          Engineered for Rigorous Legal Tech Scrutiny
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Scale size={24} color="#F59E0B" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Contradiction Detector</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              Identifies conflicting clauses within the same document — such as 15-day payment (Section 4.3) vs 30-day payment (Section 12.2), or 30-day renewal notice (Section 2.2) vs 14-day notice (Section 15.12).
            </p>
            <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderRadius: 8, borderLeft: '3px solid #F59E0B' }}>
              <span style={{ fontSize: '0.75rem', color: '#FBBF24', fontWeight: 600, display: 'block' }}>EXAMPLE CONFLICT DETECTED</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Section 2.2: 30-day non-renewal vs Section 15.12: 14-day non-renewal notice.</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <HelpCircle size={24} color="#6366F1" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Scenario Simulator ("What If...")</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              Test real-world scenarios before signing: "What if the client delays payment for 45 days?", "Can I reuse my existing open-source code?", or "What happens if I quit early?".
            </p>
            <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderRadius: 8, borderLeft: '3px solid #6366F1' }}>
              <span style={{ fontSize: '0.75rem', color: '#818CF8', fontWeight: 600, display: 'block' }}>SIMULATOR OUTPUT</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Evaluates facts, explicit contract terms, plausible arguments, and lawyer questions.</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <GitCompare size={24} color="#10B981" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Contract Comparison & Redlining</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              Compare Draft v1 vs Counter-Proposal v2. Visual change markers categorized by liability, payment, IP, non-compete, and severity level.
            </p>
            <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderRadius: 8, borderLeft: '3px solid #10B981' }}>
              <span style={{ fontSize: '0.75rem', color: '#34D399', fontWeight: 600, display: 'block' }}>REDLINE DEMO INCLUDED</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Instantly inspect counter-proposals with aggregated risk differentials.</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section
        className="glass-panel"
        style={{
          textAlign: 'center',
          padding: '3.5rem 2rem',
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.4) 100%)',
          border: '1px solid var(--border-active)',
        }}
      >
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, marginBottom: '1rem' }}>
          Test LegalClarity AI Right Now
        </h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 2rem', fontSize: '1rem' }}>
          One click loads our benchmark 7-page Acme Independent Contractor Agreement with pre-computed risk findings, contradictions, and lawyer prep notes.
        </p>
        <button className="btn btn-primary" style={{ padding: '0.85rem 2.2rem', fontSize: '1.1rem' }} onClick={onLaunchDemo}>
          <Sparkles size={18} />
          Launch Demo Workspace
        </button>
      </section>
    </div>
  );
};
