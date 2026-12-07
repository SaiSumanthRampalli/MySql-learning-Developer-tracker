import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  CURRICULUM_META,
  FEATURE_MATRIX,
  FEATURE_MATRIX_DISCLAIMER,
  MYSQL_VERSIONS_TO_LEARN,
} from '../data/curriculumExtras';

type HighlightVersion = 'none' | 'v57' | 'v80' | 'v84' | 'v97' | 'v2610';

function getCellTone(value: string): string {
  const lower = value.toLowerCase();
  if (lower === 'yes') {
    return 'text-emerald-700 dark:text-emerald-400 font-medium';
  }
  if (lower === 'no') {
    return 'text-slate-400 dark:text-slate-500';
  }
  if (lower.includes('documented') || lower.includes('8.0.')) {
    return 'text-sky-700 dark:text-sky-400 font-medium';
  }
  return 'text-amber-700 dark:text-amber-400 font-medium';
}

export function VersionMatrixView() {
  const [query, setQuery] = useState('');
  const [highlightCol, setHighlightCol] = useState<HighlightVersion>('v97');

  const filteredMatrix = FEATURE_MATRIX.filter((row) =>
    row.feature.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Section 1: MySQL versions to learn */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
            MySQL Versions to Learn
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Learn the features introduced across versions and understand compatibility rather than studying every release independently.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5 whitespace-nowrap">Version</th>
                  <th className="py-3 px-5">Developer requirement</th>
                  <th className="py-3 px-5 whitespace-nowrap">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {MYSQL_VERSIONS_TO_LEARN.map((row) => (
                  <tr
                    key={row.version}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.version}
                    </td>
                    <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                      {row.requirement}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap text-xs font-medium">
                      <span
                        className={
                          row.priority === 'Primary target'
                            ? 'text-sky-700 dark:text-sky-400 font-semibold'
                            : row.priority === 'Essential'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {row.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <p>
              <strong className="font-semibold text-slate-800 dark:text-slate-200">
                Recommended learning setup:{' '}
              </strong>
              {CURRICULUM_META.recommendedSetup}
            </p>
            <p>
              {CURRICULUM_META.releaseContext} Verification date: {CURRICULUM_META.verificationDate}.
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Complete version-wise feature matrix */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
              Complete Version-Wise Feature Matrix
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Quick-reference compatibility table across major MySQL release lines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter features..."
                aria-label="Filter feature matrix"
                className="pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none w-48"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-xs">
              {(
                [
                  ['v57', '5.7'],
                  ['v80', '8.0'],
                  ['v84', '8.4'],
                  ['v97', '9.7'],
                  ['v2610', '26.10'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHighlightCol((prev) => (prev === key ? 'none' : key))}
                  className={`px-2 py-1 font-mono rounded-[5px] transition-colors whitespace-nowrap shrink-0 ${
                    highlightCol === key
                      ? 'bg-white text-sky-800 font-semibold shadow-xs dark:bg-slate-900 dark:text-sky-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5">Developer feature</th>
                  <th
                    className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap ${
                      highlightCol === 'v57' ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300' : ''
                    }`}
                  >
                    5.7
                  </th>
                  <th
                    className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap ${
                      highlightCol === 'v80' ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300' : ''
                    }`}
                  >
                    8.0
                  </th>
                  <th
                    className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap ${
                      highlightCol === 'v84' ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300' : ''
                    }`}
                  >
                    8.4 LTS
                  </th>
                  <th
                    className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap ${
                      highlightCol === 'v97' ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300' : ''
                    }`}
                  >
                    9.7 LTS
                  </th>
                  <th
                    className={`py-3 px-4 font-mono tabular-nums whitespace-nowrap ${
                      highlightCol === 'v2610' ? 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300' : ''
                    }`}
                  >
                    26.10
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
                {filteredMatrix.map((row) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">
                      {row.feature}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-xs tabular-nums ${getCellTone(row.v57)} ${
                        highlightCol === 'v57' ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      {row.v57}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-xs tabular-nums ${getCellTone(row.v80)} ${
                        highlightCol === 'v80' ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      {row.v80}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-xs tabular-nums ${getCellTone(row.v84)} ${
                        highlightCol === 'v84' ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      {row.v84}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-xs tabular-nums ${getCellTone(row.v97)} ${
                        highlightCol === 'v97' ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      {row.v97}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono text-xs tabular-nums ${getCellTone(row.v2610)} ${
                        highlightCol === 'v2610' ? 'bg-sky-50/40 dark:bg-sky-950/20' : ''
                      }`}
                    >
                      {row.v2610}
                    </td>
                  </tr>
                ))}
                {filteredMatrix.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                      No matching features found for "{query}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 italic">
            {FEATURE_MATRIX_DISCLAIMER}
          </div>
        </div>
      </section>
    </div>
  );
}
