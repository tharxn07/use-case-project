import React, { useState } from 'react';
import { Sparkles, X, Check, Copy, ListOrdered, Users, CheckCircle2, Loader2 } from 'lucide-react';
import { aiApi } from '../../api';

export const AiSummarizerModal = ({ isOpen, onClose, document }) => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (isOpen && document) {
      generateSummary();
    } else {
      setSummaryData(null);
    }
  }, [isOpen, document]);

  const generateSummary = async () => {
    if (!document) return;
    setLoading(true);
    try {
      const res = await aiApi.summarizeDoc({
        documentId: document._id || document.id,
        content: document.content,
        title: document.title
      });
      setSummaryData(res.data);
    } catch (err) {
      console.error('Failed to summarize document:', err);
    } finally {
      setLoading(false);
    }
  };

  const copySummary = () => {
    if (!summaryData) return;
    const text = `**Executive Summary: ${document.title}**\n\n${summaryData.executiveSummary}\n\n**Key Takeaways:**\n${(summaryData.keyTakeaways || []).map(t => `- ${t}`).join('\n')}\n\n**Target Audience:**\n${(summaryData.audience || []).join(', ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                AI Executive Summary
              </h3>
              <p className="text-xs text-slate-500 truncate max-w-md">
                {document.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Extracting key architectural decisions and takeaways...
              </p>
            </div>
          ) : summaryData ? (
            <>
              {/* Executive Summary Card */}
              <div className="p-4 rounded-xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/60 space-y-2">
                <h4 className="text-xs font-bold text-brand-700 dark:text-brand-300 uppercase tracking-wider">
                  Executive Briefing
                </h4>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {summaryData.executiveSummary}
                </p>
              </div>

              {/* Key Takeaways */}
              {summaryData.keyTakeaways && summaryData.keyTakeaways.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-brand-500" />
                    <span>Key Takeaways & Architectural Decisions</span>
                  </h4>
                  <div className="space-y-2">
                    {summaryData.keyTakeaways.map((takeaway, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{takeaway}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Target Audience & Action Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {summaryData.audience && summaryData.audience.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Target Roles</span>
                    </h5>
                    <div className="flex flex-wrap gap-1.5">
                      {summaryData.audience.map((aud, aIdx) => (
                        <span
                          key={aIdx}
                          className="text-xs px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium text-slate-700 dark:text-slate-300"
                        >
                          {aud}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {summaryData.actionItems && summaryData.actionItems.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>Recommended Action Items</span>
                    </h5>
                    <ul className="text-xs space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
                      {summaryData.actionItems.map((act, actIdx) => (
                        <li key={actIdx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <span className="text-xs text-slate-400 font-mono">AI Model: Gemini 1.5 Flash</span>
          <div className="flex items-center gap-2">
            <button
              onClick={copySummary}
              disabled={loading || !summaryData}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Brief'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition-colors"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
