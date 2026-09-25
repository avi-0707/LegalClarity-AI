import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  FileText,
  Calendar,
  AlertTriangle,
  MessageSquare,
  GitCompare,
  Briefcase,
  Layers,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import type {
  DocumentItem,
  SummaryData,
  Obligation,
  TimelineEvent,
  RiskFinding,
  Inconsistency,
  Citation,
} from '../types';
import { DocumentViewer } from './DocumentViewer';
import { ExecutiveSummaryTab } from './ExecutiveSummaryTab';
import { ObligationsTab } from './ObligationsTab';
import { TimelineTab } from './TimelineTab';
import { RiskRadarTab } from './RiskRadarTab';
import { InconsistenciesTab } from './InconsistenciesTab';
import { GroundedQATab } from './GroundedQATab';
import { ScenarioExplorerTab } from './ScenarioExplorerTab';
import { ComparisonTab } from './ComparisonTab';
import { LawyerPrepTab } from './LawyerPrepTab';
import { api } from '../services/api';

interface WorkspaceProps {
  document: DocumentItem;
  onBackToDashboard: () => void;
  initialTab?: string;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  document,
  onBackToDashboard,
  initialTab = 'summary',
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [targetCitation, setTargetCitation] = useState<Citation | null>(null);

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [obligations, setObligations] = useState<Obligation[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [risks, setRisks] = useState<{ findings: RiskFinding[]; counts: Record<string, number> }>({
    findings: [],
    counts: {},
  });
  const [inconsistencies, setInconsistencies] = useState<Inconsistency[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getSummary(document.id),
      api.getObligations(document.id),
      api.getTimeline(document.id),
      api.getRisks(document.id),
      api.getInconsistencies(document.id),
    ]).then(([sum, obl, time, rsk, inc]) => {
      setSummary(sum);
      setObligations(obl);
      setTimeline(time);
      setRisks(rsk);
      setInconsistencies(inc);
      setLoading(false);
    });
  }, [document.id]);

  const handleSelectCitation = (citation: Citation) => {
    setTargetCitation(citation);
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'obligations', label: 'Obligations', count: obligations.length, icon: Layers },
    { id: 'timeline', label: 'Deadlines', count: timeline.length, icon: Calendar },
    { id: 'risks', label: 'Risk Review', count: risks.findings.length, icon: AlertTriangle, alert: risks.counts.high },
    { id: 'inconsistencies', label: 'Conflicts', count: inconsistencies.length, icon: AlertTriangle },
    { id: 'qa', label: 'Questions', icon: MessageSquare },
    { id: 'scenarios', label: 'Scenarios', icon: HelpCircle },
    { id: 'comparison', label: 'Version Diff', icon: GitCompare },
    { id: 'lawyer_prep', label: 'Counsel Prep', icon: Briefcase },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 52px)', overflow: 'hidden' }}>
      {/* Workspace Breadcrumb Toolbar */}
      <div
        style={{
          padding: '0.45rem 1.25rem',
          backgroundColor: 'var(--bg-app)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          minHeight: '38px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button className="btn btn-sm btn-ghost" onClick={onBackToDashboard} style={{ border: '1px solid var(--border-subtle)' }}>
            <ArrowLeft size={13} />
            Matters
          </button>

          <span style={{ color: 'var(--border-muted)', fontSize: '0.75rem' }}>/</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {document.name}
            </span>
            <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
              {document.page_count} pgs
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#10B981', fontWeight: 500 }}>
            <ShieldCheck size={13} />
            Source Verification: Active
          </span>
          <span style={{ color: 'var(--border-muted)' }}>·</span>
          <span style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            {document.status === 'analyzed' ? 'Analysis Complete' : document.status}
          </span>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="workspace-layout">
        {/* Left Pane: Document Viewer */}
        <DocumentViewer document={document} targetCitation={targetCitation} />

        {/* Right Pane: Analysis Workspace */}
        <div className="analysis-pane">
          {/* Tab Navigation */}
          <div className="tabs-header">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  title={tab.label}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="tab-count">{tab.count}</span>
                  )}
                  {tab.alert && tab.alert > 0 && (
                    <span className="badge badge-high" style={{ fontSize: '0.62rem', padding: '0.08rem 0.3rem' }}>
                      {tab.alert}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 20, height: 20, border: '2px solid var(--border-muted)', borderTopColor: 'var(--amber-bright)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ fontSize: '0.82rem' }}>Analyzing contract provisions and extracting structured data...</p>
              </div>
            ) : (
              <>
                {activeTab === 'summary' && summary && (
                  <ExecutiveSummaryTab summary={summary} onSelectCitation={handleSelectCitation} />
                )}
                {activeTab === 'obligations' && (
                  <ObligationsTab obligations={obligations} onSelectCitation={handleSelectCitation} />
                )}
                {activeTab === 'timeline' && (
                  <TimelineTab timeline={timeline} onSelectCitation={handleSelectCitation} />
                )}
                {activeTab === 'risks' && (
                  <RiskRadarTab
                    findings={risks.findings}
                    counts={risks.counts}
                    onSelectCitation={handleSelectCitation}
                  />
                )}
                {activeTab === 'inconsistencies' && (
                  <InconsistenciesTab
                    inconsistencies={inconsistencies}
                    onSelectCitation={handleSelectCitation}
                  />
                )}
                {activeTab === 'qa' && (
                  <GroundedQATab documentId={document.id} onSelectCitation={handleSelectCitation} />
                )}
                {activeTab === 'scenarios' && (
                  <ScenarioExplorerTab
                    documentId={document.id}
                    onSelectCitation={handleSelectCitation}
                  />
                )}
                {activeTab === 'comparison' && (
                  <ComparisonTab onSelectCitation={handleSelectCitation} />
                )}
                {activeTab === 'lawyer_prep' && <LawyerPrepTab documentId={document.id} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
