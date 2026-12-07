import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  FolderKanban,
  Layers,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Table2,
  Upload,
  X,
} from 'lucide-react';
import { CURRICULUM_META } from './data/curriculumExtras';
import { CURRICULUM_MODULES, LEVEL_DESCRIPTIONS } from './data/curriculumModules';
import { DailyStreakPanel } from './components/DailyStreakPanel';
import { ModuleSection } from './components/ModuleSection';
import { ProjectsView } from './components/ProjectsView';
import { ReferencesView } from './components/ReferencesView';
import { VersionMatrixView } from './components/VersionMatrixView';
import { useCurriculumTracker } from './hooks/useCurriculumTracker';
import {
  CurriculumLevel,
  EXPERTISE_LEVELS,
  ExpertiseLevel,
} from './types/curriculum';

type ActiveTab = 'curriculum' | 'projects' | 'matrix' | 'references';
type StatusFilter = 'all' | 'learned' | 'unlearned';

const LEVEL_ORDER: CurriculumLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

const THEME_KEY = 'mysql-curriculum-theme';

export default function App() {
  const tracker = useCurriculumTracker();

  const [activeTab, setActiveTab] = useState<ActiveTab>('curriculum');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters for Curriculum view
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | CurriculumLevel>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expertiseFilter, setExpertiseFilter] = useState<'all' | ExpertiseLevel>('all');

  // Module expand/collapse state — open first 2 modules by default so content is immediately accessible
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const m of CURRICULUM_MODULES) {
      initial[m.id] = m.number <= 2;
    }
    return initial;
  });

  // Inline confirmation & notification states (no window.alert/confirm)
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Dark / Light mode
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Compute filtered modules and their visible topics
  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return CURRICULUM_MODULES.map((mod) => {
      if (levelFilter !== 'All' && mod.level !== levelFilter) {
        return null;
      }

      const visibleTopics = mod.topics.filter((topic) => {
        const progress = tracker.getTopicProgress(topic.id);

        if (statusFilter === 'learned' && !progress.learned) return false;
        if (statusFilter === 'unlearned' && progress.learned) return false;
        if (expertiseFilter !== 'all' && progress.expertise !== expertiseFilter) return false;

        if (!q) return true;

        const haystack = [
          `module ${mod.number}`,
          mod.title,
          mod.level,
          mod.versionSummary,
          topic.code ?? '',
          topic.title,
          ...topic.subtopics,
          ...(topic.concepts ?? []),
          topic.version ?? '',
          progress.notes,
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      });

      if (visibleTopics.length === 0) return null;
      return { module: mod, visibleTopics };
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [searchQuery, levelFilter, statusFilter, expertiseFilter, tracker]);

  // Group filtered modules by level
  const groupedByLevel = useMemo(() => {
    const groups: Record<CurriculumLevel, typeof filteredModules> = {
      Beginner: [],
      Intermediate: [],
      Advanced: [],
      Expert: [],
    };
    for (const item of filteredModules) {
      groups[item.module.level].push(item);
    }
    return groups;
  }, [filteredModules]);

  const anyExpanded = filteredModules.some((item) => expandedModules[item.module.id]);

  const handleToggleAllModules = () => {
    const nextValue = !anyExpanded;
    setExpandedModules((prev) => {
      const next = { ...prev };
      for (const item of filteredModules) {
        next[item.module.id] = nextValue;
      }
      return next;
    });
  };

  const handleJumpToLevel = (level: CurriculumLevel) => {
    setActiveTab('curriculum');
    setLevelFilter(level);
    setSidebarOpen(false);
    // Ensure the first module of the selected level is expanded
    const firstMod = CURRICULUM_MODULES.find((m) => m.level === level);
    if (firstMod) {
      setExpandedModules((prev) => ({ ...prev, [firstMod.id]: true }));
    }
  };

  const handleExport = () => {
    const json = tracker.exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mysql-curriculum-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNotice({ text: 'Progress exported to JSON.', tone: 'info' });
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = tracker.importState(String(reader.result ?? ''));
      setNotice({ text: result.message, tone: result.ok ? 'info' : 'error' });
    };
    reader.readAsText(file);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setLevelFilter('All');
    setStatusFilter('all');
    setExpertiseFilter('all');
  };

  const activeBreadcrumb =
    activeTab === 'curriculum'
      ? levelFilter === 'All'
        ? 'Curriculum Tracker / All 35 Modules'
        : `Curriculum Tracker / ${levelFilter}`
      : activeTab === 'projects'
      ? 'Recommended Projects'
      : activeTab === 'matrix'
      ? 'Versions & Feature Matrix'
      : 'Priority & Official References';

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    levelFilter !== 'All' ||
    statusFilter !== 'all' ||
    expertiseFilter !== 'all';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (260px desktop, drawer mobile) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[264px] shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('curriculum');
              setLevelFilter('All');
              setSidebarOpen(false);
            }}
            className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            MySQL Curriculum
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <nav aria-label="Primary sections" className="space-y-1">
            {(
              [
                {
                  id: 'curriculum',
                  label: 'Curriculum Tracker',
                  icon: Layers,
                  meta: `${tracker.stats.learnedTopics}/${tracker.stats.totalTopics}`,
                },
                {
                  id: 'projects',
                  label: 'Projects',
                  icon: FolderKanban,
                  meta: `${tracker.stats.completedProjects}/${tracker.stats.totalProjects}`,
                },
                {
                  id: 'matrix',
                  label: 'Version Matrix',
                  icon: Table2,
                  meta: '8.4 / 9.7',
                },
                {
                  id: 'references',
                  label: 'Priority & Docs',
                  icon: BookOpen,
                  meta: '12 steps',
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {item.meta}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Curriculum Tiers Progress Breakdown */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 px-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
              <span>Curriculum Tiers</span>
              <span className="font-mono tabular-nums">{tracker.stats.percentLearned}%</span>
            </div>

            <div className="space-y-1.5">
              {LEVEL_ORDER.map((lvl) => {
                const { learned, total } = tracker.stats.byLevel[lvl];
                const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
                const isSelected = activeTab === 'curriculum' && levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleJumpToLevel(lvl)}
                    className={`w-full text-left px-2.5 py-2 rounded-md transition-colors ${
                      isSelected
                        ? 'bg-slate-100 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{lvl}</span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {learned}/{total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-700 dark:bg-sky-400 transition-transform duration-200 origin-left"
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      {LEVEL_DESCRIPTIONS[lvl].moduleRange}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 shrink-0">
          <div className="font-medium text-slate-700 dark:text-slate-300">
            Target: MySQL 8.4 & 9.7 LTS
          </div>
          <div>Verified {CURRICULUM_META.verificationDate}</div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, concise utility actions on right */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
              {activeBreadcrumb}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-sky-700 text-white hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Progress</span>
              <span className="sm:hidden">Export</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Inline Feedback Notice */}
        {notice && (
          <div
            role="status"
            className={`px-6 py-2.5 text-xs font-medium border-b flex items-center justify-between ${
              notice.tone === 'error'
                ? 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-900'
                : 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-900'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-current opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {activeTab === 'curriculum' && (
            <>
              {/* Hero / Header Summary */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-start lg:items-end justify-between gap-4">
                  <div className="max-w-3xl min-w-0 flex-1">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                      MySQL Developer Curriculum
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {CURRICULUM_META.scope}
                    </p>
                  </div>

                  <DailyStreakPanel streak={tracker.streak} />
                </div>

                {/* Single-elevation 4-column summary strip (no nested card sandwiches) */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                  <div className="p-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Topics Learned
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {tracker.stats.learnedTopics}
                        <span className="text-base font-normal text-slate-400">
                          /{tracker.stats.totalTopics}
                        </span>
                      </span>
                      <span className="text-xs font-mono tabular-nums font-medium text-sky-700 dark:text-sky-400">
                        {tracker.stats.percentLearned}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-700 dark:bg-sky-400 transition-transform duration-200 origin-left"
                        style={{ transform: `scaleX(${tracker.stats.percentLearned / 100})` }}
                      />
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Expertise Breakdown
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-2 text-xs">
                      {(
                        [
                          ['awareness', 'Aware', 'text-sky-700 dark:text-sky-400'],
                          ['working', 'Work', 'text-cyan-700 dark:text-cyan-400'],
                          ['proficient', 'Prof', 'text-emerald-700 dark:text-emerald-400'],
                          ['expert', 'Expert', 'text-amber-700 dark:text-amber-400'],
                        ] as const
                      ).map(([key, label, cls]) => (
                        <div key={key}>
                          <div className={`font-mono text-base font-semibold tabular-nums ${cls}`}>
                            {tracker.stats.expertiseCounts[key]}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Notes & Verification Projects
                    </div>
                    <div className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center justify-between">
                        <span>Topics with study notes</span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {tracker.stats.notedTopics}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Projects built</span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('projects')}
                          className="font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400 hover:underline"
                        >
                          {tracker.stats.completedProjects}/{tracker.stats.totalProjects}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Recommended Setup
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      MySQL 8.4 LTS & 9.7 LTS
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      35 modules · Beginner to Expert · Saves locally
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex flex-wrap items-center gap-3">
                {/* Live Search */}
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search modules, SQL keywords, concepts, or your notes..."
                    aria-label="Search curriculum"
                    className="w-full min-h-[38px] pl-9 pr-8 py-1.5 text-xs sm:text-sm rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:border-sky-600 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Level Segmented Tabs */}
                <div className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
                  {(['All', ...LEVEL_ORDER] as const).map((lvl) => {
                    const active = levelFilter === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevelFilter(lvl)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 ${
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

                {/* Learned Status Filter */}
                <select
                  aria-label="Filter by learned status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="min-h-[36px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-sky-600 focus:outline-none"
                >
                  <option value="all">Status: All</option>
                  <option value="learned">Learned only</option>
                  <option value="unlearned">Not learned yet</option>
                </select>

                {/* Expertise Filter */}
                <select
                  aria-label="Filter by expertise level"
                  value={expertiseFilter}
                  onChange={(e) =>
                    setExpertiseFilter(e.target.value as 'all' | ExpertiseLevel)
                  }
                  className="min-h-[36px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-sky-600 focus:outline-none"
                >
                  <option value="all">Expertise: All</option>
                  {EXPERTISE_LEVELS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Expertise: {opt.label}
                    </option>
                  ))}
                </select>

                {/* Expand / Collapse All */}
                <button
                  type="button"
                  onClick={handleToggleAllModules}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {anyExpanded ? (
                    <>
                      <ChevronsDownUp className="w-3.5 h-3.5" />
                      <span>Collapse all</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="w-3.5 h-3.5" />
                      <span>Expand all</span>
                    </>
                  )}
                </button>

                {/* Inline 2-step Reset Progress */}
                {confirmReset ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        tracker.resetAll();
                        setConfirmReset(false);
                        setNotice({ text: 'All curriculum progress has been reset.', tone: 'info' });
                      }}
                      className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700 whitespace-nowrap shrink-0"
                    >
                      Confirm reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    title="Reset all saved checkboxes, expertise levels, and notes"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Empty Filter State */}
              {filteredModules.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    No curriculum topics match your current filters.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Try clearing your search term or switching back to all levels and expertise states.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-2 px-4 py-2 text-xs font-medium rounded-md bg-sky-700 text-white hover:bg-sky-800 transition-colors"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-10">
                  {LEVEL_ORDER.map((lvl) => {
                    const levelItems = groupedByLevel[lvl];
                    if (levelItems.length === 0) return null;
                    const levelStats = tracker.stats.byLevel[lvl];
                    const levelMeta = LEVEL_DESCRIPTIONS[lvl];

                    return (
                      <div key={lvl} className="space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
                          <div>
                            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                              {levelMeta.heading}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {levelMeta.subtitle}
                            </p>
                          </div>
                          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                            {levelMeta.moduleRange} · {levelStats.learned}/{levelStats.total} learned
                          </div>
                        </div>

                        <div className="space-y-3">
                          {levelItems.map(({ module, visibleTopics }) => {
                            const modStats = tracker.stats.byModule[module.id] ?? {
                              learned: 0,
                              total: module.topics.length,
                            };
                            return (
                              <ModuleSection
                                key={module.id}
                                module={module}
                                visibleTopics={visibleTopics}
                                isExpanded={Boolean(expandedModules[module.id]) || Boolean(searchQuery.trim())}
                                onToggleExpand={() =>
                                  setExpandedModules((prev) => ({
                                    ...prev,
                                    [module.id]: !prev[module.id],
                                  }))
                                }
                                learnedCount={modStats.learned}
                                totalCount={modStats.total}
                                getTopicProgress={tracker.getTopicProgress}
                                onToggleLearned={tracker.toggleTopicLearned}
                                onSetExpertise={tracker.setTopicExpertise}
                                onUpdateNotes={tracker.updateTopicNotes}
                                onSetAllLearned={tracker.setModuleAllLearned}
                                rubricChecks={tracker.getModuleRubric(module.id)}
                                onToggleRubric={(idx) =>
                                  tracker.toggleModuleRubric(module.id, idx)
                                }
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              getProjectProgress={tracker.getProjectProgress}
              onToggleCompleted={tracker.toggleProjectCompleted}
              onSetExpertise={tracker.setProjectExpertise}
              onUpdateNotes={tracker.updateProjectNotes}
            />
          )}

          {activeTab === 'matrix' && <VersionMatrixView />}

          {activeTab === 'references' && (
            <ReferencesView
              priorities={tracker.state.priorities}
              onTogglePriority={tracker.togglePriorityDone}
            />
          )}
        </main>
      </div>
    </div>
  );
}
