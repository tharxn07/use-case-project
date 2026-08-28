import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { FileText, Code2, CheckSquare, BookOpen } from 'lucide-react';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { CommandPalette } from './components/search/CommandPalette';
import { AiChatAssistant } from './components/ai/AiChatAssistant';
import { DocumentUploadModal } from './components/documents/DocumentUploadModal';

import { Dashboard } from './pages/Dashboard';
import { DocumentListPage } from './pages/DocumentListPage';
import { DocDetailPage } from './pages/DocDetailPage';
import { DocEditorPage } from './pages/DocEditorPage';
import { FaqPage } from './pages/FaqPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AiChatPage } from './pages/AiChatPage';
import { AdminUsersPage } from './pages/AdminUsersPage';

export function App() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* Top Enterprise Navigation */}
      <Navbar onOpenUploadModal={() => setIsUploadModalOpen(true)} />

      {/* Main Workspace Layout (Sidebar + Content View) */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard onOpenUploadModal={() => setIsUploadModalOpen(true)} />} />
            
            <Route 
              path="/documents" 
              element={
                <DocumentListPage 
                  typeFilter="document" 
                  title="Project Documents & Architecture Specs" 
                  description="System designs, Architecture Decision Records (ADRs), and technical specifications."
                  icon={FileText} 
                />
              } 
            />
            
            <Route 
              path="/apis" 
              element={
                <DocumentListPage 
                  typeFilter="api" 
                  title="Interactive API Catalog & Specifications" 
                  description="OpenAPI references, parameter validators, and interactive code snippet generators."
                  icon={Code2} 
                />
              } 
            />
            
            <Route 
              path="/sops" 
              element={
                <DocumentListPage 
                  typeFilter="sop" 
                  title="Standard Operating Procedures (SOPs)" 
                  description="Interactive step-by-step procedures with approval gates and emergency rollback runbooks."
                  icon={CheckSquare} 
                />
              } 
            />
            
            <Route 
              path="/manuals" 
              element={
                <DocumentListPage 
                  typeFilter="manual" 
                  title="Technical Manuals & Developer Guides" 
                  description="Comprehensive operator manuals, cluster runbooks, and developer onboarding blueprints."
                  icon={BookOpen} 
                />
              } 
            />

            <Route path="/documents/new" element={<DocEditorPage />} />
            <Route path="/documents/:id" element={<DocDetailPage />} />
            <Route path="/documents/:id/edit" element={<DocEditorPage />} />

            <Route path="/faqs" element={<FaqPage />} />
            <Route path="/ai-chat" element={<AiChatPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Routes>
        </main>
      </div>

      {/* Global Modals & Widgets */}
      <CommandPalette />
      <AiChatAssistant isStandalone={false} />
      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />

    </div>
  );
}

export default App;
