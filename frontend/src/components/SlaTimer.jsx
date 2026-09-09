import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function SlaTimer({ deadline, status }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isBreached, setIsBreached] = useState(false);
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (!deadline || status === 'RESOLVED' || status === 'CLOSED') {
      return;
    }

    const interval = setInterval(() => {
      const target = new Date(deadline).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft('SLA BREACHED');
        setIsBreached(true);
        clearInterval(interval);
      } else {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft(`${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`);
        setIsWarning(hours < 2); // Under 2 hours left
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline, status]);

  if (status === 'RESOLVED' || status === 'CLOSED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved Within Target
      </span>
    );
  }

  if (!deadline) return null;

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold ${
        isBreached
          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse'
          : isWarning
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse'
          : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
      }`}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>{timeLeft || 'Calculating...'}</span>
    </div>
  );
}
