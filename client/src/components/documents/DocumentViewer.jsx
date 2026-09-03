import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { 
  Bookmark, 
  Sparkles, 
  History, 
  Download, 
  Edit3, 
  Share2, 
  Eye, 
  Clock, 
  User, 
  Calendar, 
  Tag, 
  ChevronRight,
  Check,
  HelpCircle,
  Shield,
  FileText,
  Copy
} from 'lucide-react';
import { ClassificationBadge } from '../common/ClassificationBadge';
import { TypeBadge } from '../common/TypeBadge';
import { StatusBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useKnowledge } from '../../context/KnowledgeContext';
import { docsApi } from '../../api';
import { VersionHistoryDrawer } from './VersionHistoryDrawer';
import { AiSummarizerModal } from '../ai/AiSummarizerModal';
import { AiFaqGeneratorModal } from '../ai/AiFaqGeneratorModal';
import { ApiExplorer } from '../apis/ApiExplorer';
import { SopRunner } from '../sops/SopRunner';

export const DocumentViewer = ({ document, onDocumentUpdated }) => {
  const { isEditor } = useAuth();
  const { isBookmarked, toggleBookmark, recordView } = useKnowledge();
  const navigate = useNavigate();

  const [isVersionDrawerOpen, setIsVersionDrawerOpen] = useState(false);
  const [isSummarizerOpen, setIsSummarizerOpen] = useState(false);
  const [isFaqGeneratorOpen, setIsFaqGeneratorOpen] = useState(false);
  const [toc, setToc] = useState([]);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (document) {
      recordView(document);

      // Extract Markdown headings for Table of Contents
      const lines = (document.content || '').split('\n');
      const headings = [];
      lines.forEach((line) => {
        const match = line.match(/^(#{1,3})\s+(.+)$/);
        if (match) {
          const level = match[1].length;
          const text = match[2].trim();
          const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
          headings.push({ level, text, id });
        }
      });
      setToc(headings);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [document?._id, document?.id]);

  if (!document) return null;

  const bookmarked = isBookmarked(document._id || document.id);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const scrollToHeading = (id) => {
    const element = window.document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Breadcrumbs & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-brand-600 dark:hover:text-brand-400">Knowledge Hub</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link 
            to={`/${document.type === 'document' ? 'documents' : document.type === 'api' ? 'apis' : document.type === 'sop' ? 'sops' : 'manuals'}`} 
            className="capitalize hover:text-brand-600 dark:hover:text-brand-400"
          >
            {document.type}s
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs">{document.category}</span>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          
          {/* Bookmark Button */}
          <button
            onClick={() => toggleBookmark(document._id || document.id, document.title)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
              bookmarked
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
            <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          {/* AI Summarize */}
          <button
            onClick={() => setIsSummarizerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/50 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            <span>AI Brief</span>
          </button>

          {/* AI FAQ Generator (for Editors/Admins) */}
          {isEditor && (
            <button
              onClick={() => setIsFaqGeneratorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/50 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-purple-500" />
              <span>Extract FAQs</span>
            </button>
          )}

          {/* Version History Drawer Trigger */}
          <button
            onClick={() => setIsVersionDrawerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>v{document.version || '1.0.0'}</span>
          </button>

          {/* Export Dropdown */}
          <div className="relative group">
            <a
              href={docsApi.exportDocumentUrl(document._id || document.id, 'markdown')}
              download={`${document.slug}.md`}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export</span>
            </a>
          </div>

          {/* Share Link */}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
            title="Copy shareable link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Edit Button (if authorized) */}
          {isEditor && (
            <Link
              to={`/documents/${document._id || document.id}/edit`}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 transition-colors shadow-xs"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </Link>
          )}

        </div>
      </div>

      {/* Document Header & Metadata Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <TypeBadge type={document.type} size="md" />
          <ClassificationBadge classification={document.classification} size="md" />
          <StatusBadge status={document.status} />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {document.department} • {document.category}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
          {document.title}
        </h1>

        {document.summary && (
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {document.summary}
          </p>
        )}

        {/* Metadata Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Author: <strong>{document.author?.name || 'Technical Writer'}</strong></span>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Updated: {new Date(document.updatedAt || document.createdAt).toLocaleDateString()}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>{document.viewsCount || 1} views</span>
            </span>
          </div>

          {/* Tags */}
          {document.tags && document.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              {document.tags.map((t, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Layout with Sticky TOC Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Document Body */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Interactive API Explorer (if API document) */}
          {document.type === 'api' && document.apiSpec && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <ApiExplorer apiSpec={document.apiSpec} />
            </div>
          )}

          {/* Interactive SOP Runner (if SOP document) */}
          {document.type === 'sop' && document.sopDetails && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <SopRunner 
                sopDetails={document.sopDetails} 
                sopTitle={document.title}
                docId={document._id || document.id}
                onStateUpdated={onDocumentUpdated}
              />
            </div>
          )}

          {/* Main Markdown Body */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="prose dark:prose-invert prose-slate max-w-none prose-headings:scroll-mt-20">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  h1: ({ node, ...props }) => {
                    const id = String(props.children).toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                    return <h1 id={id} className="text-2xl font-bold border-b border-slate-200 dark:border-slate-800 pb-2 mb-4" {...props} />;
                  },
                  h2: ({ node, ...props }) => {
                    const id = String(props.children).toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                    return <h2 id={id} className="text-xl font-bold mt-8 mb-3" {...props} />;
                  },
                  h3: ({ node, ...props }) => {
                    const id = String(props.children).toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
                    return <h3 id={id} className="text-lg font-semibold mt-6 mb-2" {...props} />;
                  }
                }}
              >
                {document.content}
              </ReactMarkdown>
            </div>
          </div>

          {/* Attachments Section if present */}
          {document.attachments && document.attachments.length > 0 && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-500" />
                <span>Uploaded Attachments & Raw Files</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {document.attachments.map((file, fIdx) => (
                  <a
                    key={fIdx}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors group"
                  >
                    <div className="truncate">
                      <p className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-brand-600">
                        {file.name}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase font-mono">
                        {file.fileType} • {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Download className="w-4 h-4 text-slate-400 group-hover:text-brand-500" />
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Sticky Table of Contents Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-24 space-y-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Table of Contents
            </h4>
            {toc.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No headings in document.</p>
            ) : (
              <nav className="space-y-1 text-xs">
                {toc.map((heading, idx) => (
                  <button
                    key={idx}
                    onClick={() => scrollToHeading(heading.id)}
                    className={`block w-full text-left truncate py-1 text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors ${
                      heading.level === 1 ? 'font-semibold pl-0' : heading.level === 2 ? 'pl-2.5 font-medium' : 'pl-4 text-[11px]'
                    }`}
                  >
                    {heading.text}
                  </button>
                ))}
              </nav>
            )}
          </div>

          {/* Quick AI Action Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-50/50 dark:from-brand-950/40 dark:to-indigo-950/40 border border-brand-200/80 dark:border-brand-800/60 text-xs space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-brand-800 dark:text-brand-300">
              <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-pulse" />
              <span>Ask AI About This Document</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Have specific questions about this specification? Query the AI Knowledge Assistant with automatic citation grounding.
            </p>
            <button
              onClick={() => setIsSummarizerOpen(true)}
              className="w-full py-1.5 text-center text-xs font-semibold rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-xs transition-colors"
            >
              Generate AI Summary
            </button>
          </div>
        </div>

      </div>

      {/* Modals & Drawers */}
      <VersionHistoryDrawer
        isOpen={isVersionDrawerOpen}
        onClose={() => setIsVersionDrawerOpen(false)}
        document={document}
      />

      <AiSummarizerModal
        isOpen={isSummarizerOpen}
        onClose={() => setIsSummarizerOpen(false)}
        document={document}
      />

      <AiFaqGeneratorModal
        isOpen={isFaqGeneratorOpen}
        onClose={() => setIsFaqGeneratorOpen(false)}
        document={document}
        onFaqCreated={onDocumentUpdated}
      />

    </div>
  );
};
