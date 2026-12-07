import { useCallback, useEffect, useMemo, useState } from 'react';
import { CURRICULUM_MODULES } from '../data/curriculumModules';
import { COMPLETION_REQUIREMENTS, RECOMMENDED_PROJECTS } from '../data/curriculumExtras';
import {
  CurriculumLevel,
  ExpertiseLevel,
  ProjectProgress,
  TopicProgress,
  TrackerState,
} from '../types/curriculum';
import {
  computeStreakStats,
  extractDatesFromTopics,
  msUntilNextLocalMidnight,
  normalizeActivityDates,
  recordActivityDate,
  toLocalDateKey,
} from '../utils/streak';

const STORAGE_KEY = 'mysql-developer-curriculum-tracker-v1';

const EMPTY_STATE: TrackerState = {
  topics: {},
  moduleRubrics: {},
  projects: {},
  priorities: {},
  activityDates: [],
};

const DEFAULT_TOPIC: TopicProgress = {
  learned: false,
  expertise: 'none',
  notes: '',
};

const DEFAULT_PROJECT: ProjectProgress = {
  completed: false,
  expertise: 'none',
  notes: '',
};

function hydrateTrackerState(parsed: Partial<TrackerState>): TrackerState {
  const topics =
    parsed.topics && typeof parsed.topics === 'object' ? parsed.topics : {};
  const moduleRubrics =
    parsed.moduleRubrics && typeof parsed.moduleRubrics === 'object'
      ? parsed.moduleRubrics
      : {};
  const projects =
    parsed.projects && typeof parsed.projects === 'object' ? parsed.projects : {};
  const priorities =
    parsed.priorities && typeof parsed.priorities === 'object'
      ? parsed.priorities
      : {};

  // Use stored activityDates when present; otherwise backfill once from existing topic timestamps
  const activityDates = Array.isArray(parsed.activityDates)
    ? normalizeActivityDates(parsed.activityDates)
    : extractDatesFromTopics(topics);

  return {
    topics,
    moduleRubrics,
    projects,
    priorities,
    activityDates,
  };
}

function loadInitialState(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    if (!parsed || typeof parsed !== 'object') return EMPTY_STATE;
    return hydrateTrackerState(parsed);
  } catch {
    return EMPTY_STATE;
  }
}

export function useCurriculumTracker() {
  const [state, setState] = useState<TrackerState>(loadInitialState);
  const [todayKey, setTodayKey] = useState<string>(() => toLocalDateKey());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Keep todayKey fresh across local midnight and tab focus / visibility changes
  useEffect(() => {
    const refreshToday = () => {
      const current = toLocalDateKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    };

    const timerId = window.setTimeout(refreshToday, msUntilNextLocalMidnight());
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshToday();
      }
    };

    window.addEventListener('focus', refreshToday);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('focus', refreshToday);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [todayKey]);

  const getTopicProgress = useCallback(
    (topicId: string): TopicProgress => state.topics[topicId] ?? DEFAULT_TOPIC,
    [state.topics]
  );

  const toggleTopicLearned = useCallback((topicId: string) => {
    const now = new Date();
    const currentDateKey = toLocalDateKey(now);
    setTodayKey((prev) => (prev === currentDateKey ? prev : currentDateKey));

    setState((prev) => {
      const current = prev.topics[topicId] ?? DEFAULT_TOPIC;
      const nextLearned = !current.learned;
      const nextExpertise: ExpertiseLevel = nextLearned
        ? current.expertise === 'none'
          ? 'working'
          : current.expertise
        : 'none';
      return {
        ...prev,
        activityDates: recordActivityDate(prev.activityDates, currentDateKey),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...current,
            learned: nextLearned,
            expertise: nextExpertise,
            updatedAt: now.toISOString(),
          },
        },
      };
    });
  }, []);

  const setTopicExpertise = useCallback((topicId: string, expertise: ExpertiseLevel) => {
    const now = new Date();
    const currentDateKey = toLocalDateKey(now);
    setTodayKey((prev) => (prev === currentDateKey ? prev : currentDateKey));

    setState((prev) => {
      const current = prev.topics[topicId] ?? DEFAULT_TOPIC;
      return {
        ...prev,
        activityDates: recordActivityDate(prev.activityDates, currentDateKey),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...current,
            expertise,
            learned: expertise !== 'none',
            updatedAt: now.toISOString(),
          },
        },
      };
    });
  }, []);

  const updateTopicNotes = useCallback((topicId: string, notes: string) => {
    const now = new Date();
    const currentDateKey = toLocalDateKey(now);
    setTodayKey((prev) => (prev === currentDateKey ? prev : currentDateKey));

    setState((prev) => {
      const current = prev.topics[topicId] ?? DEFAULT_TOPIC;
      return {
        ...prev,
        activityDates: recordActivityDate(prev.activityDates, currentDateKey),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...current,
            notes,
            updatedAt: now.toISOString(),
          },
        },
      };
    });
  }, []);

  const setModuleAllLearned = useCallback((topicIds: string[], learned: boolean) => {
    if (topicIds.length === 0) return;
    const now = new Date();
    const currentDateKey = toLocalDateKey(now);
    setTodayKey((prev) => (prev === currentDateKey ? prev : currentDateKey));

    setState((prev) => {
      const nextTopics = { ...prev.topics };
      const isoNow = now.toISOString();
      for (const id of topicIds) {
        const current = nextTopics[id] ?? DEFAULT_TOPIC;
        nextTopics[id] = {
          ...current,
          learned,
          expertise: learned
            ? current.expertise === 'none'
              ? 'working'
              : current.expertise
            : 'none',
          updatedAt: isoNow,
        };
      }
      return {
        ...prev,
        activityDates: recordActivityDate(prev.activityDates, currentDateKey),
        topics: nextTopics,
      };
    });
  }, []);

  const getModuleRubric = useCallback(
    (moduleId: string): boolean[] => {
      const existing = state.moduleRubrics[moduleId];
      if (existing && existing.length === COMPLETION_REQUIREMENTS.length) {
        return existing;
      }
      return new Array(COMPLETION_REQUIREMENTS.length).fill(false);
    },
    [state.moduleRubrics]
  );

  const toggleModuleRubric = useCallback((moduleId: string, index: number) => {
    setState((prev) => {
      const existing = prev.moduleRubrics[moduleId];
      const next =
        existing && existing.length === COMPLETION_REQUIREMENTS.length
          ? [...existing]
          : new Array(COMPLETION_REQUIREMENTS.length).fill(false);
      next[index] = !next[index];
      return {
        ...prev,
        moduleRubrics: {
          ...prev.moduleRubrics,
          [moduleId]: next,
        },
      };
    });
  }, []);

  const getProjectProgress = useCallback(
    (projectId: string): ProjectProgress => state.projects[projectId] ?? DEFAULT_PROJECT,
    [state.projects]
  );

  const toggleProjectCompleted = useCallback((projectId: string) => {
    setState((prev) => {
      const current = prev.projects[projectId] ?? DEFAULT_PROJECT;
      const nextCompleted = !current.completed;
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            ...current,
            completed: nextCompleted,
            expertise: nextCompleted
              ? current.expertise === 'none'
                ? 'working'
                : current.expertise
              : 'none',
          },
        },
      };
    });
  }, []);

  const setProjectExpertise = useCallback((projectId: string, expertise: ExpertiseLevel) => {
    setState((prev) => {
      const current = prev.projects[projectId] ?? DEFAULT_PROJECT;
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            ...current,
            expertise,
            completed: expertise !== 'none',
          },
        },
      };
    });
  }, []);

  const updateProjectNotes = useCallback((projectId: string, notes: string) => {
    setState((prev) => {
      const current = prev.projects[projectId] ?? DEFAULT_PROJECT;
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: {
            ...current,
            notes,
          },
        },
      };
    });
  }, []);

  const togglePriorityDone = useCallback((priority: number) => {
    setState((prev) => ({
      ...prev,
      priorities: {
        ...prev.priorities,
        [priority]: !prev.priorities[priority],
      },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState(EMPTY_STATE);
  }, []);

  const importState = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<TrackerState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'Invalid backup file format.' };
      }
      setState(hydrateTrackerState(parsed));
      return { ok: true, message: 'Progress backup imported.' };
    } catch {
      return { ok: false, message: 'Could not parse JSON file.' };
    }
  }, []);

  const exportStateJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        schemaVersion: 2,
        ...state,
      },
      null,
      2
    );
  }, [state]);

  const streak = useMemo(
    () => computeStreakStats(state.activityDates, todayKey),
    [state.activityDates, todayKey]
  );

  const stats = useMemo(() => {
    const allTopics = CURRICULUM_MODULES.flatMap((m) =>
      m.topics.map((t) => ({ moduleId: m.id, level: m.level, topicId: t.id }))
    );

    const totalTopics = allTopics.length;
    let learnedTopics = 0;
    let notedTopics = 0;

    const expertiseCounts: Record<ExpertiseLevel, number> = {
      none: 0,
      awareness: 0,
      working: 0,
      proficient: 0,
      expert: 0,
    };

    const byLevel: Record<CurriculumLevel, { total: number; learned: number }> = {
      Beginner: { total: 0, learned: 0 },
      Intermediate: { total: 0, learned: 0 },
      Advanced: { total: 0, learned: 0 },
      Expert: { total: 0, learned: 0 },
    };

    const byModule: Record<string, { total: number; learned: number }> = {};

    for (const item of allTopics) {
      const progress = state.topics[item.topicId] ?? DEFAULT_TOPIC;
      byLevel[item.level].total += 1;
      if (!byModule[item.moduleId]) {
        byModule[item.moduleId] = { total: 0, learned: 0 };
      }
      byModule[item.moduleId].total += 1;

      if (progress.learned) {
        learnedTopics += 1;
        byLevel[item.level].learned += 1;
        byModule[item.moduleId].learned += 1;
      }
      if (progress.notes.trim().length > 0) {
        notedTopics += 1;
      }
      expertiseCounts[progress.expertise] += 1;
    }

    const totalProjects = RECOMMENDED_PROJECTS.length;
    const completedProjects = RECOMMENDED_PROJECTS.filter(
      (p) => state.projects[p.id]?.completed
    ).length;

    const percentLearned =
      totalTopics > 0 ? Math.round((learnedTopics / totalTopics) * 100) : 0;

    return {
      totalTopics,
      learnedTopics,
      notedTopics,
      percentLearned,
      expertiseCounts,
      byLevel,
      byModule,
      totalProjects,
      completedProjects,
    };
  }, [state.topics, state.projects]);

  return {
    state,
    stats,
    streak,
    getTopicProgress,
    toggleTopicLearned,
    setTopicExpertise,
    updateTopicNotes,
    setModuleAllLearned,
    getModuleRubric,
    toggleModuleRubric,
    getProjectProgress,
    toggleProjectCompleted,
    setProjectExpertise,
    updateProjectNotes,
    togglePriorityDone,
    resetAll,
    importState,
    exportStateJson,
  };
}
