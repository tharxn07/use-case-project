import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckSquare, 
  Square, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { docsApi } from '../../api';

export const SopRunner = ({ sopDetails, sopTitle, docId, onStateUpdated }) => {
  const { isEditor } = useAuth();
  const [completedStepIds, setCompletedStepIds] = useState([]);
  const [isRollbackOpen, setIsRollbackOpen] = useState(false);
  const [lifecycleState, setLifecycleState] = useState(sopDetails?.lifecycleState || 'Active');
  const [updatingState, setUpdatingState] = useState(false);

  if (!sopDetails || !sopDetails.steps || sopDetails.steps.length === 0) return null;

  const steps = sopDetails.steps;
  const totalSteps = steps.length;
  const completedCount = completedStepIds.length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  const totalEstimatedMinutes = steps.reduce((sum, s) => sum + (s.estimatedMinutes || 10), 0);

  const toggleStep = (stepId) => {
    setCompletedStepIds(prev => {
      const isDone = prev.includes(stepId);
      const next = isDone ? prev.filter(id => id !== stepId) : [...prev, stepId];

      if (next.length === totalSteps && !isDone) {
        // Trigger celebratory confetti on complete execution!
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      return next;
    });
  };

  const handleResetChecklist = () => {
    setCompletedStepIds([]);
  };

  const handleStateChange = async (newState) => {
    setUpdatingState(true);
    setLifecycleState(newState);
    try {
      if (docId) {
        await docsApi.updateDocument(docId, {
          sopDetails: {
            ...sopDetails,
            lifecycleState: newState
          },
          changeLog: `Changed SOP lifecycle state to ${newState}`
        });
        if (onStateUpdated) onStateUpdated();
      }
    } catch (err) {
      console.error('Failed to update SOP lifecycle state:', err);
    } finally {
      setUpdatingState(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SOP Header & SLA Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
              {sopDetails.sopCode || 'SOP'}
            </span>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Interactive Execution Checklist
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Target Unit: <strong>{sopDetails.targetDepartment}</strong> • Max SLA: <strong>{sopDetails.slaHours || 24} hours</strong>
          </p>
        </div>

        {/* Lifecycle State Selector for Editors/Admins */}
        <div className="flex items-center gap-2">
          {isEditor ? (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-medium">State:</span>
              <select
                value={lifecycleState}
                onChange={(e) => handleStateChange(e.target.value)}
                disabled={updatingState}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                <option value="Draft">Draft</option>
                <option value="In Review">In Review</option>
                <option value="Approved">Approved</option>
                <option value="Active">Active (Production)</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          ) : (
            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              {lifecycleState}
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Checklist Progress: {completedCount} / {totalSteps} steps completed ({progressPercent}%)
          </span>
          <div className="flex items-center gap-3">
            <span className="text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Est. ~{totalEstimatedMinutes} mins
            </span>
            {completedCount > 0 && (
              <button
                onClick={handleResetChecklist}
                className="text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Bar */}
        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              progressPercent === 100
                ? 'bg-emerald-500'
                : 'bg-gradient-to-r from-teal-500 to-brand-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {progressPercent === 100 && (
          <div className="flex items-center gap-2 pt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 animate-in fade-in">
            <Sparkles className="w-4 h-4 text-emerald-500 animate-bounce" />
            <span>SOP Fully Executed & Verified with Zero Deviations!</span>
          </div>
        )}
      </div>

      {/* Step by Step List */}
      <div className="space-y-3">
        {steps.map((step) => {
          const isDone = completedStepIds.includes(step.id);
          return (
            <div
              key={step.id}
              onClick={() => toggleStep(step.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                isDone
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Checkbox */}
              <div className="pt-0.5 flex-shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 hover:text-teal-600" />
                )}
              </div>

              {/* Step info */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-sm font-semibold ${isDone ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                    Step {step.id}: {step.title}
                  </h4>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {step.mandatory && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                        Mandatory
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono">
                      ~{step.estimatedMinutes || 10}m
                    </span>
                  </div>
                </div>

                <p className={`text-xs leading-relaxed ${isDone ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rollback Procedure Collapsible */}
      {sopDetails.rollbackSteps && sopDetails.rollbackSteps.length > 0 && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 overflow-hidden bg-rose-50/40 dark:bg-rose-950/20">
          <button
            onClick={() => setIsRollbackOpen(prev => !prev)}
            className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs text-rose-800 dark:text-rose-300 hover:bg-rose-100/50 dark:hover:bg-rose-950/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Emergency Rollback Runbook (Trigger if error threshold breached)</span>
            </div>
            {isRollbackOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {isRollbackOpen && (
            <div className="p-4 pt-0 border-t border-rose-200/60 dark:border-rose-900/40 space-y-2 text-xs text-rose-900 dark:text-rose-200 font-mono">
              {sopDetails.rollbackSteps.map((rb, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-white/70 dark:bg-slate-900/80 border border-rose-200 dark:border-rose-900">
                  {rb}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
