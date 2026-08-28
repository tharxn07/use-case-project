import React from 'react';

export const StatusBadge = ({ status = 'published' }) => {
  const configs = {
    published: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    draft: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    in_review: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    archived: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
  };

  const label = status ? status.replace('_', ' ').toUpperCase() : 'PUBLISHED';
  return (
    <span className={`text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full border ${configs[status] || configs.published}`}>
      {label}
    </span>
  );
};
