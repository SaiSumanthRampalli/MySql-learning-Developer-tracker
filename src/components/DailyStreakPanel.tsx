import { Check, Flame } from 'lucide-react';
import { StreakStats } from '../types/curriculum';

interface DailyStreakPanelProps {
  streak: StreakStats;
}

export function DailyStreakPanel({ streak }: DailyStreakPanelProps) {
  const { currentStreak, bestStreak, checkedInToday, isAtRiskToday } = streak;

  const dayLabel = currentStreak === 1 ? 'day' : 'days';
  const bestLabel = bestStreak === 1 ? '1 day' : `${bestStreak} days`;

  const statusText = checkedInToday
    ? 'Checked in today'
    : isAtRiskToday
    ? 'Due today to keep streak'
    : 'Study 1 topic to start';

  const iconTone = checkedInToday
    ? 'text-sky-700 dark:text-sky-400'
    : isAtRiskToday
    ? 'text-amber-700 dark:text-amber-400'
    : 'text-slate-400 dark:text-slate-500';

  const statusTone = checkedInToday
    ? 'text-emerald-700 dark:text-emerald-400'
    : isAtRiskToday
    ? 'text-amber-700 dark:text-amber-400'
    : 'text-slate-500 dark:text-slate-400';

  return (
    <div
      aria-label="Daily study streak"
      aria-live="polite"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 flex items-center gap-3.5 shrink-0"
    >
      <div
        className={`flex items-center justify-center shrink-0 transition-colors duration-200 ${iconTone}`}
        aria-hidden="true"
      >
        <Flame className="w-5 h-5" />
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily Streak
          </span>
          <span className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {currentStreak} {dayLabel}
          </span>
        </div>

        <div className="mt-0.5 flex items-center gap-2 text-xs whitespace-nowrap">
          <span className={`inline-flex items-center gap-1 font-medium ${statusTone}`}>
            {checkedInToday && <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />}
            <span>{statusText}</span>
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Best: {bestLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
