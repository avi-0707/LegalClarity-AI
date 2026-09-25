import React from 'react';
import { Scale, FileText, Upload, ChevronRight, User as UserIcon } from 'lucide-react';
import type { User, DocumentItem } from '../types';

interface NavbarProps {
  currentView: 'landing' | 'dashboard' | 'workspace';
  onNavigate: (view: 'landing' | 'dashboard' | 'workspace') => void;
  user: User | null;
  activeDocument: DocumentItem | null;
  onOpenUpload: () => void;
  onLoadDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  user,
  activeDocument,
  onOpenUpload,
  onLoadDemo,
}) => {
  return (
    <header className="nav-header">
      <div className="brand-wrapper" onClick={() => onNavigate('landing')} title="Go to Home">
        <div className="brand-icon">
          <Scale size={16} strokeWidth={2.4} />
        </div>
        <div className="brand-text">
          <h1>
            LegalClarity
            <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem', borderRadius: '3px', background: 'rgba(217, 119, 6, 0.12)', border: '1px solid rgba(217, 119, 6, 0.3)', color: '#FBBF24', fontWeight: 600, letterSpacing: '0.04em' }}>
              ENTERPRISE
            </span>
          </h1>
          <span className="brand-tagline">Evidence-Backed Document Review</span>
        </div>
      </div>

      {activeDocument && currentView === 'workspace' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-dim)' }}>Matter:</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeDocument.name}
          </span>
          <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>
            {activeDocument.document_type || 'Contract'}
          </span>
        </div>
      )}

      <div className="nav-actions">
        <button
          className={`btn btn-sm ${currentView === 'dashboard' ? 'btn-secondary' : 'btn-ghost'}`}
          onClick={() => onNavigate('dashboard')}
          title="Matters Dashboard"
        >
          <FileText size={14} />
          Matters
        </button>

        {activeDocument && currentView !== 'workspace' && (
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onNavigate('workspace')}
            title="Open Document Analysis"
          >
            Review Workspace
            <ChevronRight size={13} />
          </button>
        )}

        <button 
          className="btn btn-sm btn-ghost" 
          onClick={onLoadDemo} 
          title="Load Benchmark Services Agreement"
          style={{ border: '1px solid var(--border-subtle)' }}
        >
          Open Master Agreement
        </button>

        <button className="btn btn-sm btn-primary" onClick={onOpenUpload}>
          <Upload size={13} />
          Upload Document
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.35rem', paddingLeft: '0.65rem', borderLeft: '1px solid var(--border-subtle)' }}>
          <span className="pulse-dot" title="Engine Status: Verified & Operational" />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
            {user?.full_name?.split(',')[0] || 'S. Jenkins, Esq.'}
          </span>
          <div style={{ width: 24, height: 24, borderRadius: '4px', background: 'var(--bg-card)', border: '1px solid var(--border-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <UserIcon size={12} />
          </div>
        </div>
      </div>
    </header>
  );
};
