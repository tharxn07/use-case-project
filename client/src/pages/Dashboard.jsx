import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Sparkles, 
  PlusCircle, 
  UploadCloud, 
  FileText, 
  Code2, 
  CheckSquare, 
  BookOpen, 
  Shield, 
  Eye, 
  Bookmark, 
  ChevronRight, 
  ArrowRight,
  Filter,
  Layers,
  Loader2,
  Clock
} from 'lucide-react';
import { docsApi, analyticsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useKnowledge } from '../context/KnowledgeContext';
import { ClassificationBadge } from '../components/common/ClassificationBadge';
import { TypeBadge } from '../components/common/TypeBadge';

export const Dashboard = ({ onOpenUploadModal }) => {
  const { role, isEditor } = useAuth();
  const { openCommandPalette, isBookmarked, toggleBookmark } = useKnowledge();
  
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedClassification, setSelectedClassification] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await docsApi.getDocuments({
        type: selectedType !== 'all' ? selectedType : undefined,
        classification: selectedClassification !== 'all' ? selectedClassification : undefined,
        search: searchFilter || undefined
      });
      setDocs(res.data);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [selectedType, selectedClassification, searchFilter, role]);

  const typeCards = [
    { id: 'document', title: 'Project Documents', icon: FileText, desc: 'Specifications, ADRs, and Architecture Guides', to: '/documents', color: 'from-blue-500 to-indigo-600' },
    { id: 'api', title: 'Interactive APIs', icon: Code2, desc: 'OpenAPI specs, endpoints, and request sandboxes', to: '/apis', color: 'from-purple-500 to-pink-600' },
    { id: 'sop', title: 'SOP Workflows', icon: CheckSquare, desc: 'Step-by-step procedures with approval checklists', to: '/sops', color: 'from-teal-500 to-emerald-600' },
    { id: 'manual', title: 'Technical Manuals', icon: BookOpen, desc: 'Multi-chapter operator and developer manuals', to: '/manuals', color: 'from-amber-500 to-orange-600' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Hero Banner with Modern Gradient */}
      <div className="relative rounded-3xl bg-gradient-to-r from-brand-900 via-brand-700 to-indigo-900 p-6 sm:p-10 text-white shadow-xl overflow-hidden">
        
        {/* Subtle background glow circles */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-sky-500/20 rounded-full blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-sky-200 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Semantic Vector Search & Granular RBAC</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Centralized Enterprise Knowledge & Document Repository
          </h1>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
            Instantly discover architecture designs, interactive API specs, operational SOPs, and compliance manuals with intelligent AI grounding.
          </p>

          {/* Quick Search Action Bar */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={openCommandPalette}
              className="flex items-center gap-3 px-4 py-3 bg-white text-slate-800 hover:bg-slate-50 rounded-2xl shadow-lg font-medium text-sm transition-all flex-1 max-w-md group"
            >
              <Search className="w-4 h-4 text-brand-600 group-hover:scale-110 transition-transform" />
              <span className="text-slate-500 text-xs sm:text-sm">Type to search with AI semantics (Ctrl + K)...</span>
            </button>

            {isEditor && (
              <div className="flex gap-2">
                <Link
                  to="/documents/new"
                  className="flex items-center gap-2 px-4 py-3 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white rounded-2xl font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Doc</span>
                </Link>
                {onOpenUploadModal && (
                  <button
                    onClick={onOpenUploadModal}
                    className="flex items-center gap-2 px-4 py-3 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white rounded-2xl font-semibold text-xs sm:text-sm border border-white/20 transition-colors"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Category Showcase Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {typeCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.id}
              to={card.to}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 shadow-xs hover:shadow-md transition-all group space-y-3"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors flex items-center justify-between">
                  <span>{card.title}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Document Explorer Section */}
      <div className="space-y-4">
        
        {/* Filters Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <span>Explore Knowledge Base ({docs.length} assets)</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            
            {/* Type selector */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="document">Project Documents</option>
              <option value="api">Interactive APIs</option>
              <option value="sop">SOPs</option>
              <option value="manual">Manuals</option>
            </select>

            {/* Classification selector */}
            <select
              value={selectedClassification}
              onChange={(e) => setSelectedClassification(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Classifications</option>
              <option value="Public">Public</option>
              <option value="Internal">Internal</option>
              <option value="Confidential">Confidential</option>
              <option value="Restricted">Restricted</option>
            </select>

            {/* Quick text filter */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter titles..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none w-40 sm:w-48"
              />
            </div>

          </div>
        </div>

        {/* Document Cards Grid */}
        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
          </div>
        ) : docs.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300">No documents found</h4>
            <p className="text-xs text-slate-400">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {docs.map((doc) => {
              const docId = doc._id || doc.id;
              const bookmarked = isBookmarked(docId);

              return (
                <div
                  key={docId}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    
                    {/* Badges Bar */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <TypeBadge type={doc.type} />
                        <ClassificationBadge classification={doc.classification} />
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleBookmark(docId, doc.title);
                        }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          bookmarked
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title="Bookmark"
                      >
                        <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Title */}
                    <Link to={`/documents/${docId}`}>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
                        {doc.title}
                      </h3>
                    </Link>

                    {/* Summary */}
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {doc.summary || doc.content.slice(0, 140) + '...'}
                    </p>

                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      {doc.department} • v{doc.version || '1.0.0'}
                    </span>
                    <Link
                      to={`/documents/${docId}`}
                      className="font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                    >
                      Read <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};
