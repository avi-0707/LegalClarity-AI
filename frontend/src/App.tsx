import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { Workspace } from './components/Workspace';
import { UploadModal } from './components/UploadModal';
import type { DocumentItem, User, DashboardStats } from './types';
import { api } from './services/api';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'workspace'>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [activeDocument, setActiveDocument] = useState<DocumentItem | null>(null);
  const [initialWorkspaceTab, setInitialWorkspaceTab] = useState<string>('summary');
  const [stats, setStats] = useState<DashboardStats>({
    documents_analyzed: 1,
    attention_areas: 8,
    upcoming_deadlines: 6,
    open_questions: 2,
  });
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Initialize user & documents
  useEffect(() => {
    api.loginDemo().then((u) => {
      setUser(u);
      loadDocuments();
      loadStats();
    });
  }, []);

  const loadDocuments = async () => {
    const docs = await api.getDocuments();
    setDocuments(docs);
    if (!activeDocument && docs.length > 0) {
      setActiveDocument(docs[0]);
    }
  };

  const loadStats = async () => {
    const s = await api.getStats();
    setStats(s);
  };

  const handleLoadDemo = async () => {
    const demoDoc = await api.seedDemoDocument();
    setActiveDocument(demoDoc);
    setCurrentView('workspace');
    setInitialWorkspaceTab('summary');
    await loadDocuments();
  };

  const handleSelectDocument = (doc: DocumentItem) => {
    setActiveDocument(doc);
    setCurrentView('workspace');
    setInitialWorkspaceTab('summary');
  };

  const handleUpload = async (file: File): Promise<DocumentItem> => {
    const newDoc = await api.uploadDocument(file);
    setActiveDocument(newDoc);
    setCurrentView('workspace');
    setInitialWorkspaceTab('summary');
    await loadDocuments();
    await loadStats();
    return newDoc;
  };

  const handleOpenComparison = async () => {
    if (!activeDocument) {
      const demoDoc = await api.seedDemoDocument();
      setActiveDocument(demoDoc);
    }
    setInitialWorkspaceTab('comparison');
    setCurrentView('workspace');
  };

  return (
    <div className="app-container">
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        user={user}
        activeDocument={activeDocument}
        onOpenUpload={() => setIsUploadOpen(true)}
        onLoadDemo={handleLoadDemo}
      />

      <main className="main-content">
        {currentView === 'landing' && (
          <LandingPage
            onGetStarted={() => setCurrentView('dashboard')}
            onLaunchDemo={handleLoadDemo}
          />
        )}

        {currentView === 'dashboard' && (
          <Dashboard
            stats={stats}
            documents={documents}
            onSelectDocument={handleSelectDocument}
            onOpenUpload={() => setIsUploadOpen(true)}
            onLoadDemo={handleLoadDemo}
            onOpenComparison={handleOpenComparison}
          />
        )}

        {currentView === 'workspace' && activeDocument && (
          <Workspace
            document={activeDocument}
            onBackToDashboard={() => setCurrentView('dashboard')}
            initialTab={initialWorkspaceTab}
          />
        )}
      </main>

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={handleUpload}
        onLoadDemo={handleLoadDemo}
      />
    </div>
  );
};

export default App;
