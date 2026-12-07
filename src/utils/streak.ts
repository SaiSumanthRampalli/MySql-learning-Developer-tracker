import { StreakStats, TopicProgress } from '../types/curriculum';

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/**
 * Formats a Date object as a local calendar date key ("YYYY-MM-DD").
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a "YYYY-MM-DD" string into a UTC midnight epoch timestamp so calendar
 * day arithmetic is completely immune to Daylight Saving Time transitions.
 * Returns null if the string is malformed or represents a non-existent date
 * (e.g. "2026-02-31").
 */
export function parseDateKeyToUtcDayMs(dateKey: string): number | null {
  const match = DATE_KEY_PATTERN.exec(dateKey);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return utcMs;
}

/**
 * Returns the signed number of calendar days between two valid date keys
 * (laterKey - earlierKey).
 */
export function diffCalendarDays(earlierKey: string, laterKey: string): number | null {
  const a = parseDateKeyToUtcDayMs(earlierKey);
  const b = parseDateKeyToUtcDayMs(laterKey);
  if (a === null || b === null) return null;
  return Math.round((b - a) / MS_PER_DAY);
}

/**
 * Validates, deduplicates, and sorts an array of candidate "YYYY-MM-DD" keys
 * in ascending chronological order.
 */
export function normalizeActivityDates(rawDates: unknown): string[] {
  if (!Array.isArray(rawDates)) return [];
  const validSet = new Set<string>();
  for (const item of rawDates) {
    if (typeof item === 'string' && parseDateKeyToUtcDayMs(item) !== null) {
      validSet.add(item);
    }
  }
  return Array.from(validSet).sort();
}

/**
 * Extracts local calendar dates from existing topic `updatedAt` timestamps
 * to seamlessly backfill legacy saved progress that predates `activityDates`.
 */
export function extractDatesFromTopics(
  topics: Record<string, TopicProgress>
): string[] {
  const dates = new Set<string>();
  for (const progress of Object.values(topics)) {
    if (progress && typeof progress.updatedAt === 'string') {
      const parsed = new Date(progress.updatedAt);
      if (!Number.isNaN(parsed.getTime())) {
        dates.add(toLocalDateKey(parsed));
      }
    }
  }
  return Array.from(dates).sort();
}

/**
 * Appends `dateKey` to a sorted, deduplicated activityDates array if absent.
 * Returns the original array reference when already present to avoid unnecessary
 * state churn while typing notes.
 */
export function recordActivityDate(
  activityDates: string[],
  dateKey: string
): string[] {
  if (parseDateKeyToUtcDayMs(dateKey) === null) return activityDates;
  if (activityDates.includes(dateKey)) return activityDates;
  return [...activityDates, dateKey].sort();
}

/**
 * Computes current consecutive-day streak, all-time best streak, and today's
 * check-in state deterministically from normalized local activity dates.
 */
export function computeStreakStats(
  activityDates: string[],
  todayKey: string = toLocalDateKey()
): StreakStats {
  const normalized = normalizeActivityDates(activityDates);
  const todayMs = parseDateKeyToUtcDayMs(todayKey);

  if (normalized.length === 0 || todayMs === null) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      checkedInToday: false,
      isAtRiskToday: false,
      totalActiveDays: 0,
      lastActiveDate: null,
    };
  }

  // Ignore any future dates caused by manual clock skew when computing current streak,
  // while still computing bestStreak across valid dates up to today.
  const validUpToToday = normalized.filter((d) => {
    const ms = parseDateKeyToUtcDayMs(d);
    return ms !== null && ms <= todayMs;
  });

  if (validUpToToday.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      checkedInToday: false,
      isAtRiskToday: false,
      totalActiveDays: 0,
      lastActiveDate: null,
    };
  }

  // Calculate all-time best consecutive run
  let bestStreak = 1;
  let running = 1;
  for (let i = 1; i < validUpToToday.length; i++) {
    const delta = diffCalendarDays(validUpToToday[i - 1], validUpToToday[i]);
    if (delta === 1) {
      running += 1;
      if (running > bestStreak) {
        bestStreak = running;
      }
    } else {
      running = 1;
    }
  }

  const lastActiveDate = validUpToToday[validUpToToday.length - 1];
  const daysSinceLast = diffCalendarDays(lastActiveDate, todayKey);
  const checkedInToday = daysSinceLast === 0;

  // Current streak is alive if the latest interaction was today (delta 0)
  // or yesterday (delta 1, pending today's check-in).
  let currentStreak = 0;
  if (daysSinceLast === 0 || daysSinceLast === 1) {
    currentStreak = 1;
    for (let i = validUpToToday.length - 2; i >= 0; i--) {
      const delta = diffCalendarDays(validUpToToday[i], validUpToToday[i + 1]);
      if (delta === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    bestStreak,
    checkedInToday,
    isAtRiskToday: currentStreak > 0 && !checkedInToday,
    totalActiveDays: validUpToToday.length,
    lastActiveDate,
  };
}

/**
 * Returns milliseconds remaining until the next local midnight (+250ms buffer)
 * so an open tab cleanly rolls over todayKey on day change.
 */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    250
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}
