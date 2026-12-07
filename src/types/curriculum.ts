export type CurriculumLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type ExpertiseLevel =
  | 'none'
  | 'awareness'
  | 'working'
  | 'proficient'
  | 'expert';

export interface ExpertiseMeta {
  value: ExpertiseLevel;
  label: string;
  shortLabel: string;
  rank: number;
  description: string;
}

export const EXPERTISE_LEVELS: ExpertiseMeta[] = [
  {
    value: 'none',
    label: 'Not Started',
    shortLabel: 'None',
    rank: 0,
    description: 'Have not studied this topic yet',
  },
  {
    value: 'awareness',
    label: 'Awareness',
    shortLabel: 'Aware',
    rank: 1,
    description: 'Read theory and understand core concepts',
  },
  {
    value: 'working',
    label: 'Working',
    shortLabel: 'Working',
    rank: 2,
    description: 'Can write SQL and apply with documentation',
  },
  {
    value: 'proficient',
    label: 'Proficient',
    shortLabel: 'Proficient',
    rank: 3,
    description: 'Production-ready and handles edge cases independently',
  },
  {
    value: 'expert',
    label: 'Expert',
    shortLabel: 'Expert',
    rank: 4,
    description: 'Deep mastery: optimizes execution plans and mentors others',
  },
];

export interface CurriculumTopic {
  id: string;
  code?: string;
  title: string;
  subtopics: string[];
  concepts?: string[];
  version?: string;
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  level: CurriculumLevel;
  introNote?: string;
  highlightNote?: string;
  versionSummary: string;
  sharedConcepts?: string[];
  topics: CurriculumTopic[];
}

export interface TopicProgress {
  learned: boolean;
  expertise: ExpertiseLevel;
  notes: string;
  updatedAt?: string;
}

export interface ProjectItem {
  id: string;
  level: CurriculumLevel;
  title: string;
  requiredKnowledge: string;
}

export interface ProjectProgress {
  completed: boolean;
  expertise: ExpertiseLevel;
  notes: string;
  repoOrDemoNote?: string;
}

export interface VersionGuideRow {
  version: string;
  requirement: string;
  priority: 'Low' | 'Essential' | 'Primary target' | 'Optional / specialist';
}

export interface FeatureMatrixRow {
  feature: string;
  v57: string;
  v80: string;
  v84: string;
  v97: string;
  v2610: string;
}

export interface ReferenceLink {
  category: 'MySQL Server documentation' | 'Java application development';
  title: string;
  url: string;
}

export interface PriorityItem {
  priority: number;
  subject: string;
}

export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  checkedInToday: boolean;
  isAtRiskToday: boolean;
  totalActiveDays: number;
  lastActiveDate: string | null;
}

export interface TrackerState {
  topics: Record<string, TopicProgress>;
  moduleRubrics: Record<string, boolean[]>;
  projects: Record<string, ProjectProgress>;
  priorities: Record<number, boolean>;
  activityDates: string[];
}
