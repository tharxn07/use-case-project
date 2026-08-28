import React from 'react';
import { FileText, Code2, CheckSquare, BookOpen } from 'lucide-react';

export const TypeBadge = ({ type = 'document', size = 'sm' }) => {
  const configs = {
    document: {
      label: 'Document',
      bg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      icon: FileText
    },
    api: {
      label: 'API Spec',
      bg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
      icon: Code2
    },
    sop: {
      label: 'SOP Workflow',
      bg: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800',
      icon: CheckSquare
    },
    manual: {
      label: 'Manual',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
      icon: BookOpen
    }
  };

  const config = configs[type] || configs.document;
  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';
  const iconSize = size === 'sm' ? 12 : 14;

  return (
    <span className={`inline-flex items-center gap-1 font-medium rounded-full border ${config.bg} ${sizeClasses}`}>
      <Icon size={iconSize} />
      <span>{config.label}</span>
    </span>
  );
};

export const StatusBadge = ({ status = 'published' }) => {
  const configs = {
    published: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    in_review: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    archived: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
  };

  const label = status ? status.replace('_', ' ').toUpperCase() : 'PUBLISHED';
  return (
    <span className={`text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded ${configs[status] || configs.published}`}>
      {label}
    </span>
  );
};
