export enum CategoryId {
  MIND = 'mind',
  BODY = 'body',
  CAREER = 'career',
  AI = 'ai',
}

export enum AchievementGrade {
  SUPERHUMAN = 'SUPERHUMAN',
  OVERACHIEVER = 'OVERACHIEVER',
  TARGET_ACHIEVED = 'TARGET ACHIEVED',
  STRONG = 'STRONG',
  ON_TRACK = 'ON TRACK',
  NEEDS_WORK = 'YOU NEED TO WORK ON THIS',
  MISSED_WEEK = 'YOU MISSED THE WEEK',
  NOT_STARTED = 'NOT STARTED',
}

export type ThemeMode = 'dark' | 'light';

export type NavRoute =
  | 'dashboard'
  | 'tracker'
  | 'monthly'
  | 'yearly'
  | 'settings'
  | 'help';

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  weight: number; // e.g. 0.20, 0.20, 0.50, 0.10
  weightPercent: number;
  cappedAt100: boolean;
  cadence: 'weekly' | 'monthly';
  description: string;
  accentHex: string;
  accentSoftClass: string;
  accentTextClass: string;
  barBgClass: string;
}

export interface HabitDefinition {
  id: string;
  categoryId: CategoryId;
  name: string;
  shortName: string;
  description: string;
  /** Default weekly target (for weekly habits). 0 means tracked-only / excluded from scored denominator unless configured. */
  defaultWeeklyTarget: number;
  /** For monthly habits like AI Arsenal. */
  monthlyTarget?: number;
  cadence: 'weekly' | 'monthly';
  /** Optional external link label/URL key configurable in settings */
  externalLinkKey?: 'matiksUrl';
  isConfigurableTarget?: boolean;
}

/**
 * Persisted habit completion records keyed by ISO date string 'YYYY-MM-DD'
 * Mapping habitId -> true (only true entries are stored to keep storage clean).
 */
export type DailyEntriesMap = Record<string, Record<string, boolean>>;

/**
 * Optional daily notes keyed by ISO date string 'YYYY-MM-DD'.
 */
export type DailyNotesMap = Record<string, string>;

/**
 * Explicit monthly AI milestone entries keyed by 'YYYY-MM'
 * (a month also counts as achieved if the AI habit is checked on any day in that month).
 */
export type MonthlyAIMilestoneMap = Record<string, boolean>;

/**
 * Optional notes about which AI tools were tried in a month ('YYYY-MM').
 */
export type MonthlyAINotesMap = Record<string, string>;

export interface TrackerSettings {
  theme: ThemeMode;
  /** 0 = tracked only (preserves 3/5/5 Body scoring without distorting), 1..7 = weekly target days included in Body score. */
  groomingWeeklyTarget: number;
  /** Optional URL opened when clicking "Attention - Matiks" reference button. */
  matiksUrl: string;
  /** Display name used in the greeting on the dashboard. */
  userName: string;
  /** Whether demo data is currently loaded (always clearly labelled). */
  isDemoData: boolean;
}

export interface TrackerState {
  version: number;
  entries: DailyEntriesMap;
  notes: DailyNotesMap;
  aiMilestones: MonthlyAIMilestoneMap;
  aiNotes: MonthlyAINotesMap;
  settings: TrackerSettings;
  updatedAt: string;
}

export interface WeekBlock {
  weekNumber: number; // 1..5
  label: string; // "Week 1", etc.
  startDay: number;
  endDay: number;
  dates: string[]; // 'YYYY-MM-DD'
  daysInWeek: number;
  elapsedDays: number;
  isPartial: boolean;
  isFuture: boolean;
  isInProgress: boolean;
  isComplete: boolean;
}

export interface HabitWeekScore {
  habitId: string;
  habitName: string;
  completed: number;
  fullWeekTarget: number;
  adjustedTarget: number; // Scaled for shorter/partial weeks
  elapsedTarget: number; // Scaled for elapsed days inside in-progress week
  rawScorePercent: number;
  scorePercent: number; // Capped if Mind, uncapped if Body/Career
  isScored: boolean;
  isCapped: boolean;
}

export interface WeekCategoryScore {
  categoryId: CategoryId;
  scorePercent: number;
  rawScorePercent: number;
  completed: number;
  adjustedTarget: number;
  elapsedTarget: number;
  hasData: boolean;
  grade: AchievementGrade;
  habits: HabitWeekScore[];
}

export interface WeekPerformance {
  week: WeekBlock;
  categories: Record<CategoryId, WeekCategoryScore>;
  overallScorePercent: number; // Weighted across Mind/Body/Career normalized for weekly view (excl. monthly AI)
  totalCompleted: number;
  hasAnyEntry: boolean;
  grade: AchievementGrade;
}

export interface HabitMonthSummary {
  habitId: string;
  name: string;
  shortName: string;
  categoryId: CategoryId;
  completed: number;
  target: number; // Month total adjusted target (for scored habits) or elapsed days (for tracked-only)
  consistencyPercent: number; // completed / eligible target (capped at 100 for display)
  scorePercent: number; // Respects category capping rules
  isScored: boolean;
}

export interface CategoryMonthSummary {
  categoryId: CategoryId;
  scorePercent: number;
  weightedContribution: number; // scorePercent * weight
  completed: number;
  target: number;
  grade: AchievementGrade;
  hasActivity: boolean;
}

export interface MonthPerformance {
  year: number;
  month: number; // 0..11
  monthKey: string; // 'YYYY-MM'
  monthName: string;
  monthShort: string;
  daysInMonth: number;
  elapsedDays: number;
  isFuture: boolean;
  isCurrentMonth: boolean;
  isComplete: boolean;
  hasAnyEntry: boolean;
  isStarted: boolean; // elapsed OR has entries
  weeks: WeekPerformance[];
  categories: Record<CategoryId, CategoryMonthSummary>;
  overallScorePercent: number; // Weighted 20/20/50/10
  grade: AchievementGrade;
  aiAchieved: boolean;
  totalCompleted: number;
  habitSummaries: HabitMonthSummary[];
  mostConsistentHabit: HabitMonthSummary | null;
  leastConsistentHabit: HabitMonthSummary | null;
  dailyActivity: {
    day: number;
    dateKey: string;
    weekdayShort: string;
    completed: number;
    totalAvailable: number;
    isFuture: boolean;
    isToday: boolean;
    isWeekend: boolean;
    hasNote: boolean;
  }[];
}

export interface YearPerformance {
  year: number;
  isLeapYear: boolean;
  months: MonthPerformance[];
  /** Classic Excel workbook formula: average of all 12 monthly scores. */
  twelveMonthAverageScore: number;
  /** Active/started months average (excludes future untouched months). */
  ytdActiveAverageScore: number;
  activeMonthsCount: number;
  categoryAverages: Record<CategoryId, number>; // Average across active months
  categoryTwelveMonthAverages: Record<CategoryId, number>; // Average across all 12 months
  overallGrade: AchievementGrade;
  twelveMonthGrade: AchievementGrade;
  totalCompletedEntries: number;
  bestMonth: MonthPerformance | null;
  bestCategory: { categoryId: CategoryId; scorePercent: number } | null;
  aiMonthsAchieved: number;
  overallConsistencyPercent: number;
  currentStreakDays: number;
  longestStreakDays: number;
}
