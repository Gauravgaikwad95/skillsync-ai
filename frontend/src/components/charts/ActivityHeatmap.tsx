import { useMemo } from 'react';
import { format, eachDayOfInterval, subDays, parseISO, isValid } from 'date-fns';
import { cn } from '../../utils/cn';

interface ActivityDay {
  _id: string;   // 'YYYY-MM-DD'
  count: number;
}

interface ActivityHeatmapProps {
  data: ActivityDay[];
  days?: number;
  className?: string;
}

export default function ActivityHeatmap({
  data,
  days = 91, // 13 weeks
  className,
}: ActivityHeatmapProps) {
  const today = new Date();
  const startDate = subDays(today, days - 1);

  // Build lookup: date string → count
  const lookup = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach(d => { map[d._id] = d.count; });
    return map;
  }, [data]);

  // All days in range
  const allDays = useMemo(() =>
    eachDayOfInterval({ start: startDate, end: today }),
    [startDate, today]
  );

  // Max count for intensity scaling
  const maxCount = useMemo(() =>
    Math.max(1, ...data.map(d => d.count)),
    [data]
  );

  function getIntensity(count: number): string {
    if (!count) return 'bg-white/4 border-white/5';
    const ratio = count / maxCount;
    if (ratio >= 0.75) return 'bg-primary-500 border-primary-400/50';
    if (ratio >= 0.50) return 'bg-primary-600/70 border-primary-500/30';
    if (ratio >= 0.25) return 'bg-primary-700/50 border-primary-600/20';
    return 'bg-primary-800/40 border-primary-700/15';
  }

  // Group days into weeks (columns)
  const weeks = useMemo(() => {
    const result: (typeof allDays[0] | null)[][] = [];
    let week: (typeof allDays[0] | null)[] = [];

    // Pad the first week
    const firstDayOfWeek = allDays[0].getDay();
    for (let i = 0; i < firstDayOfWeek; i++) week.push(null);

    allDays.forEach(day => {
      week.push(day);
      if (week.length === 7) { result.push(week); week = []; }
    });
    if (week.length > 0) result.push(week);

    return result;
  }, [allDays]);

  const monthLabels = useMemo(() => {
    const labels: { label: string; colIndex: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, i) => {
      const firstReal = week.find(d => d !== null);
      if (firstReal) {
        const month = firstReal.getMonth();
        if (month !== lastMonth) {
          labels.push({ label: format(firstReal, 'MMM'), colIndex: i });
          lastMonth = month;
        }
      }
    });
    return labels;
  }, [weeks]);

  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={cn('space-y-2', className)}>
      {/* Month labels */}
      <div className="flex gap-1 ml-8">
        {weeks.map((_, i) => {
          const ml = monthLabels.find(m => m.colIndex === i);
          return (
            <div key={i} className="w-3 flex-shrink-0 text-[9px] text-gray-600 text-center">
              {ml ? ml.label : ''}
            </div>
          );
        })}
      </div>

      {/* Grid */}
      <div className="flex gap-1">
        {/* Day-of-week labels */}
        <div className="flex flex-col gap-1 mr-1">
          {DAY_LABELS.map((d, i) => (
            <div key={d} className="h-3 text-[9px] text-gray-600 flex items-center">
              {i % 2 === 1 ? d.charAt(0) : ''}
            </div>
          ))}
        </div>

        {/* Cells */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => {
              if (!day) return <div key={di} className="w-3 h-3" />;
              const dateStr = format(day, 'yyyy-MM-dd');
              const count = lookup[dateStr] ?? 0;
              return (
                <div
                  key={di}
                  title={`${format(day, 'MMM d, yyyy')}: ${count} action${count !== 1 ? 's' : ''}`}
                  className={cn(
                    'w-3 h-3 rounded-sm border cursor-default transition-all duration-200 hover:scale-125',
                    getIntensity(count)
                  )}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 justify-end">
        <span className="text-[10px] text-gray-600">Less</span>
        {['bg-white/4', 'bg-primary-800/40', 'bg-primary-600/70', 'bg-primary-500'].map(c => (
          <div key={c} className={cn('w-3 h-3 rounded-sm border border-white/5', c)} />
        ))}
        <span className="text-[10px] text-gray-600">More</span>
      </div>
    </div>
  );
}
