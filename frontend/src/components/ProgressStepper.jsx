import React from 'react';
import { Check, Circle } from 'lucide-react';

const STEPS = [
  { id: 'OPEN', label: 'Submitted' },
  { id: 'ASSIGNED', label: 'Assigned' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'CLOSED', label: 'Closed' },
];

export default function ProgressStepper({ currentStatus }) {
  const isReopened = currentStatus === 'REOPENED';
  const getStepIndex = (status) => {
    if (status === 'REOPENED') return 2; // In Progress stage
    return STEPS.findIndex((s) => s.id === status);
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute left-6 right-6 top-4 h-0.5 bg-slate-800 z-0" />

        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-lg ${
                  isCompleted
                    ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25 ring-2 ring-emerald-500/20'
                    : isCurrent
                    ? 'bg-blue-600 text-white shadow-blue-500/30 ring-4 ring-blue-500/20 scale-110'
                    : 'bg-slate-950 text-slate-500 border border-slate-800'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
              </div>
              <span
                className={`text-[11px] font-semibold mt-2 ${
                  isCurrent ? 'text-blue-400' : isCompleted ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      {isReopened && (
        <p className="text-[10px] text-rose-400 font-semibold text-center mt-3 bg-rose-500/10 border border-rose-500/20 rounded-lg py-1">
          ⚠️ Complaint Reopened by Student — Re-assigned to active processing queue
        </p>
      )}
    </div>
  );
}
