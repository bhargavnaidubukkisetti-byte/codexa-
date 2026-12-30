import {
  CategoryDefinition,
  CategoryId,
  HabitDefinition,
  TrackerSettings,
  TrackerState,
} from '../types/tracker';
import { getDaysInMonth, toDateKey, toMonthKey } from '../utils/dateUtils';

export const CATEGORY_ORDER: CategoryId[] = [
  CategoryId.MIND,
  CategoryId.BODY,
  CategoryId.CAREER,
  CategoryId.AI,
];

export const CATEGORIES: Record<CategoryId, CategoryDefinition> = {
  [CategoryId.MIND]: {
    id: CategoryId.MIND,
    name: 'Mind',
    weight: 0.2,
    weightPercent: 20,
    cappedAt100: true,
    cadence: 'weekly',
    description: 'Clarity, physical reflection, attention control, and deliberate reading. Capped at 100%.',
    accentHex: '#A8D0E6',
    accentSoftClass: 'bg-[#A8D0E6]/25 text-[#24305E] dark:bg-[#A8D0E6]/15 dark:text-[#A8D0E6]',
    accentTextClass: 'text-[#2C6B8E] dark:text-[#A8D0E6]',
    barBgClass: 'bg-[#5A9FC2] dark:bg-[#A8D0E6]',
  },
  [CategoryId.BODY]: {
    id: CategoryId.BODY,
    name: 'Body',
    weight: 0.2,
    weightPercent: 20,
    cappedAt100: false,
    cadence: 'weekly',
    description: 'Physical strength, restorative sleep, nutrition, and grooming. Extra-achievement credit enabled.',
    accentHex: '#F76C6C',
    accentSoftClass: 'bg-[#F76C6C]/15 text-[#B93838] dark:bg-[#F76C6C]/15 dark:text-[#F76C6C]',
    accentTextClass: 'text-[#C84242] dark:text-[#F76C6C]',
    barBgClass: 'bg-[#F76C6C]',
  },
  [CategoryId.CAREER]: {
    id: CategoryId.CAREER,
    name: 'Career',
    weight: 0.5,
    weightPercent: 50,
    cappedAt100: false,
    cadence: 'weekly',
    description: 'Deep execution and strategic breadth. Drives half your total score with extra-achievement credit.',
    accentHex: '#5F77C4',
    accentSoftClass: 'bg-[#374785]/12 text-[#374785] dark:bg-[#5F77C4]/20 dark:text-[#B9C8F5]',
    accentTextClass: 'text-[#374785] dark:text-[#9CB0EA]',
    barBgClass: 'bg-[#374785] dark:bg-[#6E85D0]',
  },
  [CategoryId.AI]: {
    id: CategoryId.AI,
    name: 'AI',
    weight: 0.1,
    weightPercent: 10,
    cappedAt100: true,
    cadence: 'monthly',
    description: 'Monthly milestone: explore 20 tools and adopt at least 1 into your long-term AI Arsenal. Capped at 100%.',
    accentHex: '#F8E9A1',
    accentSoftClass: 'bg-[#F8E9A1]/40 text-[#735B09] dark:bg-[#F8E9A1]/15 dark:text-[#F8E9A1]',
    accentTextClass: 'text-[#876B08] dark:text-[#F8E9A1]',
    barBgClass: 'bg-[#D6B948] dark:bg-[#F8E9A1]',
  },
};

export const HABITS: HabitDefinition[] = [
  // MIND — 20% (capped at 100%)
  {
    id: 'mind_walk',
    categoryId: CategoryId.MIND,
    name: '20-min Walk',
    shortName: '20-min Walk',
    description: 'Uninterrupted 20-minute outdoor walk for mental reset and clarity.',
    defaultWeeklyTarget: 7,
    cadence: 'weekly',
  },
  {
    id: 'mind_attention',
    categoryId: CategoryId.MIND,
    name: 'Attention - Matiks',
    shortName: 'Attention (Matiks)',
    description: 'Focused attention and mental agility drill using Matiks.',
    defaultWeeklyTarget: 7,
    cadence: 'weekly',
    externalLinkKey: 'matiksUrl',
  },
  {
    id: 'mind_reading',
    categoryId: CategoryId.MIND,
    name: 'Reading',
    shortName: 'Reading',
    description: 'Intentional daily reading to sharpen thinking and vocabulary.',
    defaultWeeklyTarget: 7,
    cadence: 'weekly',
  },

  // BODY — 20% (uncapped extra-achievement credit)
  {
    id: 'body_fitness',
    categoryId: CategoryId.BODY,
    name: 'Fitness',
    shortName: 'Fitness',
    description: 'Strength training, cardio, sports, or structured workout session.',
    defaultWeeklyTarget: 3,
    cadence: 'weekly',
  },
  {
    id: 'body_sleep',
    categoryId: CategoryId.BODY,
    name: 'Sleep',
    shortName: 'Sleep',
    description: 'Quality sleep schedule meeting your nightly recovery standard.',
    defaultWeeklyTarget: 5,
    cadence: 'weekly',
  },
  {
    id: 'body_food',
    categoryId: CategoryId.BODY,
    name: 'Food',
    shortName: 'Food',
    description: 'Intentional, clean, fuel-focused nutrition across the day.',
    defaultWeeklyTarget: 5,
    cadence: 'weekly',
  },
  {
    id: 'body_grooming',
    categoryId: CategoryId.BODY,
    name: 'Grooming',
    shortName: 'Grooming',
    description: 'Personal grooming routine preserved from the original workbook.',
    defaultWeeklyTarget: 0, // Tracked-only by default to preserve 3/5/5 Body weighting; adjustable 1-7 in Settings.
    cadence: 'weekly',
    isConfigurableTarget: true,
  },

  // CAREER — 50% (uncapped extra-achievement credit)
  {
    id: 'career_depth',
    categoryId: CategoryId.CAREER,
    name: 'Depth',
    shortName: 'Depth',
    description: 'Deep, focused craft work moving your highest-leverage goal forward.',
    defaultWeeklyTarget: 5,
    cadence: 'weekly',
  },
  {
    id: 'career_breadth',
    categoryId: CategoryId.CAREER,
    name: 'Breadth',
    shortName: 'Breadth',
    description: 'Networking, distribution, strategic learning, or cross-domain leverage.',
    defaultWeeklyTarget: 2,
    cadence: 'weekly',
  },

  // AI — 10% (capped at 100%, monthly target)
  {
    id: 'ai_arsenal',
    categoryId: CategoryId.AI,
    name: 'Did you try 20 tools & add at least 1 to your long-term AI Arsenal?',
    shortName: 'AI Arsenal (20 tried / 1 kept)',
    description: 'Monthly milestone: test 20 AI workflows or tools and permanently adopt at least 1.',
    defaultWeeklyTarget: 0,
    monthlyTarget: 1,
    cadence: 'monthly',
  },
];

export const HABIT_MAP: Record<string, HabitDefinition> = Object.fromEntries(
  HABITS.map((h) => [h.id, h])
);

export const HABITS_BY_CATEGORY: Record<CategoryId, HabitDefinition[]> = {
  [CategoryId.MIND]: HABITS.filter((h) => h.categoryId === CategoryId.MIND),
  [CategoryId.BODY]: HABITS.filter((h) => h.categoryId === CategoryId.BODY),
  [CategoryId.CAREER]: HABITS.filter((h) => h.categoryId === CategoryId.CAREER),
  [CategoryId.AI]: HABITS.filter((h) => h.categoryId === CategoryId.AI),
};

export const WEEKLY_HABITS = HABITS.filter((h) => h.cadence === 'weekly');

export const DEFAULT_SETTINGS: TrackerSettings = {
  theme: 'dark',
  groomingWeeklyTarget: 0,
  matiksUrl: 'https://matiks.in',
  userName: '',
  isDemoData: false,
};

export const STORAGE_VERSION = 1;

export function createEmptyTrackerState(overrides?: Partial<TrackerSettings>): TrackerState {
  return {
    version: STORAGE_VERSION,
    entries: {},
    notes: {},
    aiMilestones: {},
    aiNotes: {},
    settings: {
      ...DEFAULT_SETTINGS,
      ...overrides,
    },
    updatedAt: new Date().toISOString(),
  };
}

export const MOTIVATIONAL_QUOTES: string[] = [
  'Intensity makes a good story. Consistency makes progress.',
  'Small daily reps compound faster than occasional sprints.',
  'Depth moves the needle. Breadth widens the luck surface.',
  'Win today’s checkboxes; the yearly grade writes itself.',
  'Protect your attention, train your body, ship your craft.',
  'You don’t need a perfect week—you need a non-zero standard.',
  'Measure honestly. Adjust weekly. Execute relentlessly.',
];

export function getDailyQuote(seedDateKey: string): string {
  let hash = 0;
  for (let i = 0; i < seedDateKey.length; i++) {
    hash = (hash * 31 + seedDateKey.charCodeAt(i)) >>> 0;
  }
  return MOTIVATIONAL_QUOTES[hash % MOTIVATIONAL_QUOTES.length];
}

/** Resolve the effective weekly target for a habit given user settings. */
export function getEffectiveWeeklyTarget(
  habit: HabitDefinition,
  settings: TrackerSettings
): number {
  if (habit.id === 'body_grooming') {
    return settings.groomingWeeklyTarget;
  }
  return habit.defaultWeeklyTarget;
}

/**
 * Generates deterministic, realistic demo data strictly when the user clicks
 * "Load 2027 Demo Data". Never loaded automatically.
 */
export function generateDemoData(currentTheme: 'dark' | 'light' = 'dark'): TrackerState {
  const entries: Record<string, Record<string, boolean>> = {};
  const notes: Record<string, string> = {};
  const aiMilestones: Record<string, boolean> = {};
  const aiNotes: Record<string, string> = {};

  const year = 2027;
  // Seed Jan through Jun with varied, realistic execution (Q1 strong, Apr dip, May rebound, Jun overachiever)
  const monthProfiles = [
    { month: 0, mind: 0.86, body: 0.72, depth: 0.80, breadth: 0.42, grooming: 0.70, ai: true },
    { month: 1, mind: 0.78, body: 0.65, depth: 0.74, breadth: 0.35, grooming: 0.60, ai: true },
    { month: 2, mind: 0.92, body: 0.88, depth: 0.90, breadth: 0.50, grooming: 0.75, ai: true },
    { month: 3, mind: 0.62, body: 0.48, depth: 0.55, breadth: 0.25, grooming: 0.50, ai: false },
    { month: 4, mind: 0.84, body: 0.76, depth: 0.86, breadth: 0.46, grooming: 0.80, ai: true },
    { month: 5, mind: 0.95, body: 0.92, depth: 0.96, breadth: 0.60, grooming: 0.85, ai: true },
  ];

  const aiSamples: Record<number, string> = {
    0: 'Tested 22 workflows; kept Raycast AI Quicklinks in long-term arsenal.',
    1: 'Explored 20 coding & research tools; added automated meeting summarizer.',
    2: 'Audited 21 design/writing utilities; adopted local transcription pipeline.',
    4: 'Benchmarked 24 agentic workflows; standardized deep-research brief template.',
    5: 'Evaluated 20 analytics helpers; integrated weekly KPI review prompt.',
  };

  const noteSamples: Record<string, string> = {
    '2027-01-01': 'First day of execution. Kept targets crisp and distractions low.',
    '2027-01-14': 'Strong deep-work block in the morning before checking messages.',
    '2027-02-19': 'Lower energy this week; prioritized sleep over late coding.',
    '2027-03-21': 'Best fitness rhythm so far this year.',
    '2027-04-11': 'Travel week disrupted routine—resetting Monday.',
    '2027-05-16': 'Momentum is back. Reading streak reached 12 consecutive days.',
    '2027-06-27': 'Overachiever month—hit both Depth and Breadth early.',
  };

  // Deterministic pseudo-random helper
  const roll = (seed: number) => {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  for (const profile of monthProfiles) {
    const days = getDaysInMonth(year, profile.month);
    const mKey = toMonthKey(year, profile.month);

    if (profile.ai) {
      aiMilestones[mKey] = true;
      aiNotes[mKey] = aiSamples[profile.month] || 'Completed 20 tool explorations and retained 1 core tool.';
    }

    for (let day = 1; day <= days; day++) {
      const dateKey = toDateKey(year, profile.month, day);
      const dayRecord: Record<string, boolean> = {};
      const baseSeed = year * 10000 + (profile.month + 1) * 100 + day;

      if (roll(baseSeed + 1) < profile.mind) dayRecord.mind_walk = true;
      if (roll(baseSeed + 2) < profile.mind * 0.96) dayRecord.mind_attention = true;
      if (roll(baseSeed + 3) < profile.mind * 0.92) dayRecord.mind_reading = true;

      if (roll(baseSeed + 4) < profile.body * 0.68) dayRecord.body_fitness = true;
      if (roll(baseSeed + 5) < profile.body * 0.95) dayRecord.body_sleep = true;
      if (roll(baseSeed + 6) < profile.body * 0.90) dayRecord.body_food = true;
      if (roll(baseSeed + 7) < profile.grooming) dayRecord.body_grooming = true;

      if (roll(baseSeed + 8) < profile.depth) dayRecord.career_depth = true;
      if (roll(baseSeed + 9) < profile.breadth) dayRecord.career_breadth = true;

      if (Object.keys(dayRecord).length > 0) {
        entries[dateKey] = dayRecord;
      }

      if (noteSamples[dateKey]) {
        notes[dateKey] = noteSamples[dateKey];
      }
    }
  }

  return {
    version: STORAGE_VERSION,
    entries,
    notes,
    aiMilestones,
    aiNotes,
    settings: {
      ...DEFAULT_SETTINGS,
      theme: currentTheme,
      isDemoData: true,
    },
    updatedAt: new Date().toISOString(),
  };
}
