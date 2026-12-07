import { EXPERTISE_LEVELS, ExpertiseLevel } from '../types/curriculum';

interface ExpertiseSelectorProps {
  value: ExpertiseLevel;
  onChange: (level: ExpertiseLevel) => void;
  ariaLabel: string;
  compact?: boolean;
}

function getActiveClasses(level: ExpertiseLevel): string {
  switch (level) {
    case 'none':
      return 'bg-white text-slate-700 shadow-xs dark:bg-slate-800 dark:text-slate-200';
    case 'awareness':
      return 'bg-sky-50 text-sky-900 ring-1 ring-inset ring-sky-200 dark:bg-sky-950/70 dark:text-sky-200 dark:ring-sky-800';
    case 'working':
      return 'bg-cyan-50 text-cyan-900 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-950/70 dark:text-cyan-200 dark:ring-cyan-800';
    case 'proficient':
      return 'bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:ring-emerald-800';
    case 'expert':
      return 'bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:ring-amber-800';
  }
}

export function ExpertiseSelector({
  value,
  onChange,
  ariaLabel,
  compact = false,
}: ExpertiseSelectorProps) {
  return (
    <div className="w-full">
      {/* Desktop segmented button group */}
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        className={`hidden sm:inline-flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-800/80 ${
          compact ? 'gap-0.5' : 'gap-0.5'
        }`}
      >
        {EXPERTISE_LEVELS.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              title={`${opt.label}: ${opt.description}`}
              onClick={() => onChange(opt.value)}
              className={`px-2 py-1 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 ${
                isActive
                  ? getActiveClasses(opt.value)
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {opt.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Mobile accessible select */}
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value as ExpertiseLevel)}
        className="sm:hidden w-full min-h-[40px] rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {EXPERTISE_LEVELS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
