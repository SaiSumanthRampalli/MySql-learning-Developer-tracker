import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileText,
} from 'lucide-react';
import { COMPLETION_REQUIREMENTS } from '../data/curriculumExtras';
import {
  CurriculumModule,
  CurriculumTopic,
  ExpertiseLevel,
  TopicProgress,
} from '../types/curriculum';
import { ExpertiseSelector } from './ExpertiseSelector';

interface ModuleSectionProps {
  module: CurriculumModule;
  visibleTopics: CurriculumTopic[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  learnedCount: number;
  totalCount: number;
  getTopicProgress: (topicId: string) => TopicProgress;
  onToggleLearned: (topicId: string) => void;
  onSetExpertise: (topicId: string, level: ExpertiseLevel) => void;
  onUpdateNotes: (topicId: string, notes: string) => void;
  onSetAllLearned: (topicIds: string[], learned: boolean) => void;
  rubricChecks: boolean[];
  onToggleRubric: (index: number) => void;
}

function isSqlLikeToken(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length > 36) return false;
  return /^[A-Z0-9_@().\s,/:-]+$/.test(trimmed) && /[A-Z]{2,}/.test(trimmed);
}

export function ModuleSection({
  module,
  visibleTopics,
  isExpanded,
  onToggleExpand,
  learnedCount,
  totalCount,
  getTopicProgress,
  onToggleLearned,
  onSetExpertise,
  onUpdateNotes,
  onSetAllLearned,
  rubricChecks,
  onToggleRubric,
}: ModuleSectionProps) {
  const [showRubric, setShowRubric] = useState(false);
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  const allLearned = totalCount > 0 && learnedCount === totalCount;
  const rubricDoneCount = rubricChecks.filter(Boolean).length;
  const progressPct = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

  return (
    <section
      id={`module-${module.number}`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
    >
      {/* Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-white dark:bg-slate-900">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex items-start gap-3 text-left flex-1 min-w-[240px] group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
        >
          <span className="mt-0.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                Module {module.number}. {module.title}
              </h3>
              {module.highlightNote && (
                <span className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  · {module.highlightNote}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{module.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {learnedCount}/{totalCount} learned ({progressPct}%)
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-md" title={module.versionSummary}>
                Version: {module.versionSummary}
              </span>
            </div>
          </div>
        </button>

        {/* Right module controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Thin progress bar */}
          <div
            className="hidden md:block w-24 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full bg-sky-700 dark:bg-sky-400 transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${progressPct / 100})` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowRubric((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
              showRubric
                ? 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span className="tabular-nums">Mastery {rubricDoneCount}/8</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSetAllLearned(
                module.topics.map((t) => t.id),
                !allLearned
              )
            }
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            {allLearned ? 'Clear all' : 'Mark all learned'}
          </button>
        </div>
      </div>

      {/* Optional Module Mastery Rubric Drawer (Section 8) */}
      {showRubric && (
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Module {module.number} Completion Requirements (8 Mastery Checks)
            </h4>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {rubricDoneCount} of 8 verified
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {COMPLETION_REQUIREMENTS.map((req, idx) => {
              const checked = rubricChecks[idx] ?? false;
              return (
                <label
                  key={req}
                  className="flex items-start gap-2.5 p-2 rounded-md hover:bg-white dark:hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleRubric(idx)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600 dark:border-slate-600 dark:bg-slate-900 cursor-pointer"
                  />
                  <span
                    className={`text-xs leading-relaxed ${
                      checked
                        ? 'text-slate-900 dark:text-slate-100 font-medium'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="font-mono text-slate-400 mr-1 tabular-nums">{idx + 1}.</span>
                    {req}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Expanded Topics Table */}
      {isExpanded && (
        <div className="border-t border-slate-200 dark:border-slate-800">
          {module.introNote && (
            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {module.introNote}
            </div>
          )}

          {/* Column Header (Desktop) */}
          <div className="hidden lg:grid lg:grid-cols-[96px_minmax(0,1.5fr)_330px_minmax(220px,0.9fr)] gap-4 px-5 py-2.5 bg-slate-50/70 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
            <div>Learned</div>
            <div>Topic, Subtopics & Concepts</div>
            <div>Level of Expertise</div>
            <div>Study Notes / Status</div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleTopics.map((topic) => {
              const progress = getTopicProgress(topic.id);
              const isNoteExpanded = expandedNoteId === topic.id;

              return (
                <div
                  key={topic.id}
                  className={`px-5 py-4 transition-colors grid grid-cols-1 lg:grid-cols-[96px_minmax(0,1.5fr)_330px_minmax(220px,0.9fr)] gap-4 items-start ${
                    progress.learned
                      ? 'bg-sky-50/30 dark:bg-sky-950/10'
                      : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/20'
                  }`}
                >
                  {/* Column 1: Learned Checkbox */}
                  <div className="flex items-center lg:pt-0.5">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[36px]">
                      <span className="relative flex items-center justify-center">
                        <input
                          type="checkbox"
                          checked={progress.learned}
                          onChange={() => onToggleLearned(topic.id)}
                          aria-label={`Mark ${topic.title} as learned`}
                          className="peer sr-only"
                        />
                        <span className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 peer-checked:bg-sky-700 peer-checked:border-sky-700 dark:peer-checked:bg-sky-500 dark:peer-checked:border-sky-500 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-600 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-slate-900 flex items-center justify-center transition-colors">
                          {progress.learned && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                        </span>
                      </span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          progress.learned
                            ? 'text-sky-800 dark:text-sky-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {progress.learned ? 'Learned' : 'To learn'}
                      </span>
                    </label>
                  </div>

                  {/* Column 2: Topic, Subtopics, Concepts, Version */}
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      {topic.code && (
                        <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                          {topic.code}
                        </span>
                      )}
                      <h4
                        className={`text-sm font-semibold leading-snug ${
                          progress.learned
                            ? 'text-slate-900 dark:text-slate-100'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {topic.title}
                      </h4>
                      {topic.version && (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          · {topic.version}
                        </span>
                      )}
                    </div>

                    {/* Subtopics */}
                    {topic.subtopics.length > 0 && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex flex-wrap gap-x-1.5 gap-y-1">
                        {topic.subtopics.map((item, idx) => (
                          <span key={`${topic.id}-sub-${idx}`} className="inline-flex items-center">
                            {isSqlLikeToken(item) ? (
                              <code className="font-mono text-[11.5px] px-1 py-0.5 rounded bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                {item}
                              </code>
                            ) : (
                              <span>{item}</span>
                            )}
                            {idx < topic.subtopics.length - 1 && (
                              <span
                                className="ml-1.5 text-slate-300 dark:text-slate-600"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Concepts & sub-concepts */}
                    {topic.concepts && topic.concepts.length > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          Concepts:{' '}
                        </span>
                        {topic.concepts.join(' · ')}
                      </p>
                    )}
                  </div>

                  {/* Column 3: Expertise Level Selector */}
                  <div className="lg:pt-0.5">
                    <div className="lg:hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Level of Expertise
                    </div>
                    <ExpertiseSelector
                      value={progress.expertise}
                      onChange={(lvl) => onSetExpertise(topic.id, lvl)}
                      ariaLabel={`Expertise level for ${topic.title}`}
                    />
                  </div>

                  {/* Column 4: Notes / Learn Log Text Box */}
                  <div className="min-w-0">
                    <div className="lg:hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Study Notes / Status
                    </div>
                    {isNoteExpanded ? (
                      <div className="space-y-1.5">
                        <textarea
                          rows={3}
                          value={progress.notes}
                          onChange={(e) => onUpdateNotes(topic.id, e.target.value)}
                          placeholder="Write SQL examples, version caveats, or learning notes..."
                          aria-label={`Detailed notes for ${topic.title}`}
                          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setExpandedNoteId(null)}
                            className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          >
                            Collapse note
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={progress.notes}
                          onChange={(e) => onUpdateNotes(topic.id, e.target.value)}
                          placeholder="Add notes or status..."
                          aria-label={`Notes for ${topic.title}`}
                          className="w-full min-h-[34px] rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setExpandedNoteId(topic.id)}
                          title="Expand multi-line notes editor"
                          aria-label={`Expand multi-line notes for ${topic.title}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Module Footer Note */}
          <div className="px-5 py-2.5 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <strong className="font-medium text-slate-700 dark:text-slate-300">
                Version notes:{' '}
              </strong>
              {module.versionSummary}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
