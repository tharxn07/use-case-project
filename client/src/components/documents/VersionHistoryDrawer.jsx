import React from 'react';
import { History, X, Clock, User, ArrowRight, Shield } from 'lucide-react';

export const VersionHistoryDrawer = ({ isOpen, onClose, document, onSelectVersion }) => {
  if (!isOpen || !document) return null;

  const versions = document.versions || [
    {
      version: document.version || '1.0.0',
      updatedBy: document.author?.name || 'Author',
      updatedAt: document.updatedAt || document.createdAt,
      changeLog: 'Initial publication'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Version History & Audit Log
              </h3>
              <p className="text-xs text-slate-400">
                {versions.length} revisions recorded
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {versions.map((ver, idx) => {
              const isCurrent = ver.version === document.version;
              return (
                <div key={idx} className="relative group">
                  {/* Dot */}
                  <div
                    className={`absolute -left-[29px] top-1 w-3.5 h-3.5 rounded-full border-2 transition-transform group-hover:scale-125 ${
                      isCurrent
                        ? 'bg-brand-600 border-white dark:border-slate-900 ring-4 ring-brand-100 dark:ring-brand-950'
                        : 'bg-slate-300 dark:bg-slate-700 border-white dark:border-slate-900'
                    }`}
                  />

                  <div
                    className={`p-4 rounded-xl border transition-all space-y-2 ${
                      isCurrent
                        ? 'bg-brand-50/50 dark:bg-brand-950/30 border-brand-200 dark:border-brand-800'
                        : 'bg-slate-50/70 dark:bg-slate-850/50 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-brand-600 dark:text-brand-400">
                          v{ver.version}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            Current Active
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(ver.updatedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {ver.changeLog || 'Revisions and content updates'}
                    </p>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        {ver.updatedBy || 'Contributor'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <p className="text-[11px] text-slate-400 text-center">
            All document revisions are immutably signed and logged for SOC2 compliance.
          </p>
        </div>

      </div>
    </div>
  );
};
