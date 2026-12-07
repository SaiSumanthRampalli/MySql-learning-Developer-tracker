import { Check, ExternalLink } from 'lucide-react';
import {
  COMPLETION_REQUIREMENTS,
  CURRICULUM_META,
  FINAL_LEARNING_PRIORITY,
  OFFICIAL_REFERENCES,
} from '../data/curriculumExtras';

interface ReferencesViewProps {
  priorities: Record<number, boolean>;
  onTogglePriority: (priority: number) => void;
}

export function ReferencesView({
  priorities,
  onTogglePriority,
}: ReferencesViewProps) {
  const serverRefs = OFFICIAL_REFERENCES.filter(
    (r) => r.category === 'MySQL Server documentation'
  );
  const javaRefs = OFFICIAL_REFERENCES.filter(
    (r) => r.category === 'Java application development'
  );

  const completedPriorities = FINAL_LEARNING_PRIORITY.filter(
    (p) => priorities[p.priority]
  ).length;

  return (
    <div className="space-y-8">
      {/* Scope & Target Developer Outcome */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Curriculum Scope and Target Competency
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Version verification date: {CURRICULUM_META.verificationDate} · Recommended setup:{' '}
            {CURRICULUM_META.recommendedSetup}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              In Scope (Application Development)
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
              {CURRICULUM_META.scope}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              Explicitly Excluded
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
              {CURRICULUM_META.excluded}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
            Target Outcome
          </h3>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            {CURRICULUM_META.targetOutcome}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Final Learning Priority (Checkable roadmap) */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Final Learning Priority
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Recommended study order for an application developer
              </p>
            </div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              {completedPriorities}/{FINAL_LEARNING_PRIORITY.length} done
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {FINAL_LEARNING_PRIORITY.map((item) => {
              const checked = Boolean(priorities[item.priority]);
              return (
                <label
                  key={item.priority}
                  className={`flex items-center gap-3.5 px-5 py-3 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-sky-50/30 dark:bg-sky-950/10'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <span className="relative flex items-center justify-center shrink-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onTogglePriority(item.priority)}
                      className="peer sr-only"
                    />
                    <span className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 peer-checked:bg-sky-700 peer-checked:border-sky-700 dark:peer-checked:bg-sky-500 dark:peer-checked:border-sky-500 flex items-center justify-center transition-colors">
                      {checked && <Check className="w-3 h-3 text-white stroke-[2.5]" />}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-slate-400 w-6 tabular-nums shrink-0">
                    {String(item.priority).padStart(2, '0')}.
                  </span>
                  <span
                    className={`text-sm ${
                      checked
                        ? 'text-slate-500 dark:text-slate-400 line-through'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {item.subject}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Right column: Completion Requirements + Official References */}
        <div className="space-y-6">
          {/* Section 8: Completion Requirements */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Completion Requirements
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                To consider a topic mastered, the developer should be able to satisfy all 8 criteria (also checkable per module):
              </p>
            </div>
            <ol className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {COMPLETION_REQUIREMENTS.map((criterion, idx) => (
                <li key={criterion} className="px-5 py-2.5 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{criterion}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Section 9: Official References */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Official MySQL Learning References
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Source of truth manuals for the version-specific curriculum
              </p>
            </div>

            <div className="p-5 space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  MySQL Server documentation
                </h3>
                <ul className="space-y-2">
                  {serverRefs.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 dark:text-sky-400 dark:hover:text-sky-300 hover:underline"
                      >
                        <span>{ref.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Java application development
                </h3>
                <ul className="space-y-2">
                  {javaRefs.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 dark:text-sky-400 dark:hover:text-sky-300 hover:underline"
                      >
                        <span>{ref.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
