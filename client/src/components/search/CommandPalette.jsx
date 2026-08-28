import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  X, 
  ArrowRight, 
  FileText, 
  Code2, 
  CheckSquare, 
  BookOpen, 
  Sparkles, 
  CornerDownLeft,
  Loader2,
  Tag
} from 'lucide-react';
import { useKnowledge } from '../../context/KnowledgeContext';
import { useAuth } from '../../context/AuthContext';
import { aiApi } from '../../api';
import { ClassificationBadge } from '../common/ClassificationBadge';
import { TypeBadge } from '../common/TypeBadge';

export const CommandPalette = () => {
  const { isCommandPaletteOpen, closeCommandPalette } = useKnowledge();
  const { role } = useAuth();
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const filterTypes = [
    { id: 'all', label: 'All Types' },
    { id: 'document', label: 'Docs' },
    { id: 'api', label: 'APIs' },
    { id: 'sop', label: 'SOPs' },
    { id: 'manual', label: 'Manuals' }
  ];

  const quickSuggestions = [
    'deployment rollback SOP',
    'Payment gateway API charges',
    'Zero-Trust security policy',
    'Kubernetes Velero backup',
    'Developer secure coding guide'
  ];

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!query) {
        // Fetch default recommendations
        handleSearch('architecture security');
      }
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isCommandPaletteOpen]);

  const handleSearch = async (searchTerm, typeFilter = selectedType) => {
    const q = searchTerm !== undefined ? searchTerm : query;
    if (!q || !q.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const res = await aiApi.semanticSearch({
        query: q,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        limit: 10
      });
      setResults(res.data.results || []);
      setSelectedIndex(0);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      selectResult(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      closeCommandPalette();
    }
  };

  const selectResult = (item) => {
    closeCommandPalette();
    navigate(`/documents/${item.id}`);
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20 flex items-start justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-brand-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search with AI semantic search (e.g. 'how to roll back deployment', 'payment api')..."
            className="w-full bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none text-base"
          />
          {loading && <Loader2 className="w-4 h-4 text-brand-500 animate-spin flex-shrink-0" />}
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults([]);
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={closeCommandPalette}
            className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md font-mono"
          >
            ESC
          </button>
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs">
          <span className="text-slate-400 font-medium mr-1">Filters:</span>
          {filterTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => {
                setSelectedType(type.id);
                handleSearch(query, type.id);
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                selectedType === type.id
                  ? 'bg-brand-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Quick Suggestions when empty */}
        {!query && results.length === 0 && (
          <div className="p-6 text-center space-y-3">
            <div className="inline-flex p-3 rounded-full bg-brand-50 dark:bg-brand-950/50 text-brand-500 mb-1">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              AI Semantic Vector Search
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Type natural language queries, technical questions, error messages, or SOP codes to find exact matching sections.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2">
              {quickSuggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(s);
                    handleSearch(s);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/40 hover:text-brand-600 dark:hover:text-brand-400 text-slate-600 dark:text-slate-400 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results List */}
        {results.length > 0 && (
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2">
            {results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => selectResult(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800/80 shadow-xs'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <TypeBadge type={item.type} />
                      <ClassificationBadge classification={item.classification} />
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {item.department} • {item.category}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </h4>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.snippet || item.summary}
                    </p>

                    {item.tags && item.tags.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <Tag className="w-3 h-3 text-slate-400" />
                        <div className="flex gap-1 flex-wrap">
                          {item.tags.slice(0, 4).map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confidence Badge & Enter action */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      {item.confidencePercent}% match
                    </span>
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[10px] text-brand-600 dark:text-brand-400 font-medium">
                        Open <CornerDownLeft className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer info bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span><kbd className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700">↑</kbd> <kbd className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700">↓</kbd> to navigate</span>
            <span><kbd className="font-mono bg-white dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700">↵</kbd> to select</span>
          </div>
          <div>
            RBAC Level: <span className="font-semibold text-slate-600 dark:text-slate-300 capitalize">{role}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
