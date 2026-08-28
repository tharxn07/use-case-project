import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, 
  Search, 
  Plus, 
  ThumbsUp, 
  ThumbsDown, 
  ChevronDown, 
  ChevronUp, 
  Tag, 
  Sparkles, 
  Check, 
  X,
  Trash2,
  Loader2
} from 'lucide-react';
import { faqApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export const FaqSection = () => {
  const { isEditor } = useAuth();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIds, setOpenFaqIds] = useState([]);
  const [votedMap, setVotedMap] = useState({});

  // Add FAQ Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newCategory, setNewCategory] = useState('Engineering');
  const [newTags, setNewTags] = useState('');
  const [creating, setCreating] = useState(false);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'Engineering', label: 'Engineering' },
    { id: 'Security & Compliance', label: 'Security & Compliance' },
    { id: 'APIs', label: 'APIs' },
    { id: 'DevOps & IT', label: 'DevOps & IT' },
    { id: 'HR & Benefits', label: 'HR & Benefits' }
  ];

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await faqApi.getFAQs({
        category: activeCategory !== 'all' ? activeCategory : undefined,
        search: searchQuery || undefined
      });
      setFaqs(res.data);
      // Open top 3 by default
      if (res.data.length > 0) {
        setOpenFaqIds(res.data.slice(0, 3).map(f => f._id || f.id));
      }
    } catch (err) {
      console.error('Failed to load FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [activeCategory, searchQuery]);

  const toggleFaq = (id) => {
    setOpenFaqIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleVote = async (id, type) => {
    if (votedMap[id]) return; // Already voted in session
    try {
      const res = await faqApi.voteFAQ(id, type);
      setVotedMap(prev => ({ ...prev, [id]: type }));
      setFaqs(prev => prev.map(f => (f._id === id || f.id === id ? res.data : f)));
    } catch (err) {
      console.error('Vote failed:', err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await faqApi.deleteFAQ(id);
      setFaqs(prev => prev.filter(f => (f._id || f.id) !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleCreateFaq = async (e) => {
    e.preventDefault();
    if (!newQuestion || !newAnswer) return;

    setCreating(true);
    try {
      const res = await faqApi.createFAQ({
        question: newQuestion,
        answer: newAnswer,
        category: newCategory,
        tags: newTags.split(',').map(t => t.trim()).filter(Boolean)
      });
      setFaqs(prev => [res.data, ...prev]);
      setIsAddModalOpen(false);
      setNewQuestion('');
      setNewAnswer('');
      setNewTags('');
    } catch (err) {
      console.error('Failed to create FAQ:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>FAQ Knowledge Base</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Common architectural patterns, procedural inquiries, and helpful answer voting
          </p>
        </div>

        {isEditor && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/20 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add FAQ</span>
          </button>
        )}
      </div>

      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex-shrink-0 ${
                activeCategory === cat.id
                  ? 'bg-brand-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* FAQs Accordion List */}
      {loading ? (
        <div className="py-16 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
        </div>
      ) : faqs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300">No FAQs matched your query</h4>
          <p className="text-xs text-slate-400">Try changing your search terms or category filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map(faq => {
            const faqId = faq._id || faq.id;
            const isOpen = openFaqIds.includes(faqId);
            const myVote = votedMap[faqId];

            return (
              <div
                key={faqId}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-all"
              >
                {/* Header question button */}
                <div
                  onClick={() => toggleFaq(faqId)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-850/50 transition-colors gap-3"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 flex-shrink-0">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider block mb-0.5">
                        {faq.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    {isEditor && (
                      <button
                        onClick={(e) => handleDelete(faqId, e)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Delete FAQ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <div className="text-slate-400">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Accordion Answer Content */}
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800/80 space-y-4 animate-in fade-in duration-150">
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      {faq.answer}
                    </p>

                    {/* Tags & Helpful voting footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-500">
                      
                      {/* Tags */}
                      {faq.tags && faq.tags.length > 0 ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Tag className="w-3 h-3 text-slate-400" />
                          {faq.tags.map((t, tidx) => (
                            <span
                              key={tidx}
                              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : <div />}

                      {/* Helpful voting */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <span className="text-[11px] text-slate-400">Was this helpful?</span>
                        <button
                          onClick={() => handleVote(faqId, 'helpful')}
                          disabled={!!myVote}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-all ${
                            myVote === 'helpful'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 border-emerald-300'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>{faq.helpfulCount || 0}</span>
                        </button>

                        <button
                          onClick={() => handleVote(faqId, 'notHelpful')}
                          disabled={!!myVote}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-all ${
                            myVote === 'notHelpful'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 border-rose-300'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600'
                          }`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                          <span>{faq.notHelpfulCount || 0}</span>
                        </button>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add FAQ Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-600" />
                <span>Create New Knowledge FAQ</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFaq} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. How do I request JIT production database access?"
                  required
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Answer *
                </label>
                <textarea
                  rows="4"
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Provide a clear, authoritative response..."
                  required
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Security & Compliance">Security & Compliance</option>
                    <option value="APIs">APIs</option>
                    <option value="DevOps & IT">DevOps & IT</option>
                    <option value="HR & Benefits">HR & Benefits</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="Access, Okta, JIT"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white transition-colors"
                >
                  {creating ? 'Publishing...' : 'Publish FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
