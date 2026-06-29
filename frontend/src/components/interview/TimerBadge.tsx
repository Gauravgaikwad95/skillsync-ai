import { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../../utils/cn';

interface TimerBadgeProps {
  startedAt?: string | Date | null;
  warningMinutes?: number;
  className?: string;
}

export default function TimerBadge({
  startedAt,
  warningMinutes = 45,
  className,
}: TimerBadgeProps) {
  const [elapsed, setElapsed] = useState(0); // seconds
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!startedAt) return;

    const start = new Date(startedAt).getTime();

    function tick() {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }

    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [startedAt]);

  if (!startedAt) return null;

  const hours   = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  const display = hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isWarning = minutes >= warningMinutes;

  return (
    <div className={cn(
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-mono font-semibold border transition-colors',
      isWarning
        ? 'bg-red-500/15 text-red-400 border-red-500/25'
        : 'bg-white/5 text-gray-300 border-white/10',
      className
    )}>
      <Clock className={cn('w-3.5 h-3.5', isWarning && 'animate-pulse')} />
      {display}
    </div>
  );
}
