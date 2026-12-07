import { useState } from 'react';
import { Check } from 'lucide-react';
import { RECOMMENDED_PROJECTS } from '../data/curriculumExtras';
import {
  CurriculumLevel,
  ExpertiseLevel,
  ProjectProgress,
} from '../types/curriculum';
import { ExpertiseSelector } from './ExpertiseSelector';

interface ProjectsViewProps {
  getProjectProgress: (projectId: string) => ProjectProgress;
  onToggleCompleted: (projectId: string) => void;
  onSetExpertise: (projectId: string, level: ExpertiseLevel) => void;
  onUpdateNotes: (projectId: string, notes: string) => void;
}

const LEVELS: Array<'All' | CurriculumLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

export function ProjectsView({
  getProjectProgress,
  onToggleCompleted,
  onSetExpertise,
  onUpdateNotes,
}: ProjectsViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | CurriculumLevel>('All');

  const filteredProjects =
    levelFilter === 'All'
      ? RECOMMENDED_PROJECTS
      : RECOMMENDED_PROJECTS.filter((p) => p.level === levelFilter);

  const completedCount = RECOMMENDED_PROJECTS.filter(
    (p) => getProjectProgress(p.id).completed
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
            Recommended Project Sequence
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Verify the curriculum through actual development across all four engineering tiers.
          </p>
        </div>
        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
          {completedCount} / {RECOMMENDED_PROJECTS.length} projects built
        </div>
      </div>

      {/* Level filter tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
        {LEVELS.map((lvl) => {
          const active = levelFilter === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {lvl}
            </button>
          );
        })}
      </div>

      {/* Projects Grid / Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="hidden lg:grid lg:grid-cols-[100px_minmax(0,1.4fr)_330px_minmax(220px,1fr)] gap-4 px-5 py-3 bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div>Status</div>
          <div>Project & Required MySQL Knowledge</div>
          <div>Confidence / Expertise</div>
          <div>Implementation Notes</div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {filteredProjects.map((project, index) => {
            const progress = getProjectProgress(project.id);
            return (
              <div
                key={project.id}
                className={`px-5 py-4 grid grid-cols-1 lg:grid-cols-[100px_minmax(0,1.4fr)_330px_minmax(220px,1fr)] gap-4 items-start transition-colors ${
                  progress.completed
                    ? 'bg-sky-50/30 dark:bg-sky-950/10'
                    : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/20'
                }`}
              >
                {/* Checkbox */}
                <div className="flex items-center lg:pt-0.5">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[36px]">
                    <span className="relative flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={progress.completed}
                        onChange={() => onToggleCompleted(project.id)}
                        aria-label={`Mark ${project.title} as built`}
                        className="peer sr-only"
                      />
                      <span className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 peer-checked:bg-sky-700 peer-checked:border-sky-700 dark:peer-checked:bg-sky-500 dark:peer-checked:border-sky-500 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-600 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-slate-900 flex items-center justify-center transition-colors">
                        {progress.completed && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                      </span>
                    </span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        progress.completed
                          ? 'text-sky-800 dark:text-sky-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {progress.completed ? 'Built' : 'Planned'}
                    </span>
                  </label>
                </div>

                {/* Details */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {project.title}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      · {project.level}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Required knowledge: {project.requiredKnowledge}
                  </p>
                </div>

                {/* Expertise */}
                <div className="lg:pt-0.5">
                  <div className="lg:hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Level of Expertise
                  </div>
                  <ExpertiseSelector
                    value={progress.expertise}
                    onChange={(lvl) => onSetExpertise(project.id, lvl)}
                    ariaLabel={`Expertise level for project ${project.title}`}
                  />
                </div>

                {/* Notes */}
                <div>
                  <div className="lg:hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Implementation Notes
                  </div>
                  <input
                    type="text"
                    value={progress.notes}
                    onChange={(e) => onUpdateNotes(project.id, e.target.value)}
                    placeholder="Schema notes, repo link, benchmark..."
                    aria-label={`Implementation notes for ${project.title}`}
                    className="w-full min-h-[34px] rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/60 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
