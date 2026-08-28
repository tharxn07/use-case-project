import React, { useState } from 'react';
import { Sparkles, X, Plus, Check, HelpCircle, Loader2, Tag } from 'lucide-react';
import { aiApi, faqApi } from '../../api';

export const AiFaqGeneratorModal = ({ isOpen, onClose, document, onFaqCreated }) => {
  const [faqs, setFaqs] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [successCount, setSuccessCount] = useState(0);

  React.useEffect(() => {
    if (isOpen && document) {
      generateFaqs();
    } else {
      setFaqs([]);
      setSelectedIndices([]);
      setSuccessCount(0);
    }
  }, [isOpen, document]);

  const generateFaqs = async () => {
    if (!document) return;
    setLoading(true);
    try {
      const res = await aiApi.generateFAQs({
        documentId: document._id || document.id,
        content: document.content,
        title: document.title
      });
      const generated = res.data.faqs || [];
      setFaqs(generated);
      setSelectedIndices(generated.map((_, i) => i)); // select all by default
    } catch (err) {
      console.error('Failed to generate FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (index) => {
    setSelectedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleImport = async () => {
    if (selectedIndices.length === 0) return;
    setImporting(true);
    let count = 0;
    try {
      for (const idx of selectedIndices) {
        const item = faqs[idx];
        await faqApi.createFAQ({
          question: item.question,
          answer: item.answer,
          category: document.category || 'Engineering',
          tags: item.tags || [document.category]
        });
        count++;
      }
      setSuccessCount(count);
      if (onFaqCreated) onFaqCreated();
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Error importing FAQs:', err);
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                AI FAQ Generator
              </h3>
              <p className="text-xs text-slate-500 truncate max-w-md">
                Auto-generate Q&A pairs from: {document.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Analyzing document clauses and synthesizing Frequently Asked Questions...
              </p>
            </div>
          ) : successCount > 0 ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-center text-emerald-600 dark:text-emerald-400">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base">Successfully Imported {successCount} FAQs!</h4>
              <p className="text-xs text-slate-500">Available now in the FAQ Knowledge Hub.</p>
            </div>
          ) : faqs.length > 0 ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Select the questions you want to publish to the enterprise FAQ repository:
              </p>
              {faqs.map((faq, index) => {
                const isSelected = selectedIndices.includes(index);
                return (
                  <div
                    key={index}
                    onClick={() => toggleSelect(index)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-purple-50/50 dark:bg-purple-950/30 border-purple-300 dark:border-purple-800 shadow-xs'
                        : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center text-xs transition-colors ${
                            isSelected
                              ? 'bg-purple-600 text-white'
                              : 'border border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {faq.question}
                        </h4>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 pl-7 leading-relaxed">
                      {faq.answer}
                    </p>

                    {faq.tags && faq.tags.length > 0 && (
                      <div className="flex items-center gap-1.5 pl-7 pt-1">
                        <Tag className="w-3 h-3 text-slate-400" />
                        <div className="flex gap-1">
                          {faq.tags.map((t, tidx) => (
                            <span
                              key={tidx}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-slate-500"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-6">
              No FAQs could be extracted from this document.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <span className="text-xs text-slate-400">
            {selectedIndices.length} of {faqs.length} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={importing || loading || selectedIndices.length === 0}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white transition-colors"
            >
              {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Import to FAQ Base</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
