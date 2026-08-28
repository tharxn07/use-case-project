import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, Lock } from 'lucide-react';

export const ClassificationBadge = ({ classification = 'Public', size = 'sm' }) => {
  const configs = {
    Public: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      icon: ShieldCheck
    },
    Internal: {
      bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
      icon: Shield
    },
    Confidential: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
      icon: Lock
    },
    Restricted: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
      icon: ShieldAlert
    }
  };

  const config = configs[classification] || configs.Public;
  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';
  const iconSize = size === 'sm' ? 12 : 14;

  return (
    <span className={`inline-flex items-center gap-1 font-medium rounded-full border ${config.bg} ${sizeClasses}`}>
      <Icon size={iconSize} />
      <span>{classification}</span>
    </span>
  );
};
