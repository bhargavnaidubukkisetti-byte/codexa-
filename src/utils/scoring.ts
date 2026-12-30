import {
  AchievementGrade,
  CategoryId,
  CategoryMonthSummary,
  DailyEntriesMap,
  HabitMonthSummary,
  HabitWeekScore,
  MonthPerformance,
  MonthlyAIMilestoneMap,
  TrackerSettings,
  WeekBlock,
  WeekCategoryScore,
  WeekPerformance,
  YearPerformance,
} from '../types/tracker';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  HABITS_BY_CATEGORY,
  WEEKLY_HABITS,
  getEffectiveWeeklyTarget,
} from '../config/habits';
import {
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
  WEEKDAY_3,
  getDaysInMonth,
  getWeekdayIndex,
  isLeapYear,
  shiftDateKey,
  toDateKey,
  toMonthKey,
} from './dateUtils';

const round1 = (value: number): number => Math.round(value * 10) / 10;

/**
 * Splits a month into 7-day blocks matching classic Excel habit trackers:
 * Week 1: Days 1-7
 * Week 2: Days 8-14
 * Week 3: Days 15-21
 * Week 4: Days 22-28
 * Week 5: Days 29-end (1 day Feb leap, 2 days 30-day mo, 3 days 31-day mo)
 */
export function buildMonthWeeks(
  year: number,
  month: number,
  todayKey: string
): WeekBlock[] {
  const daysInMonth = getDaysInMonth(year, month);
  const weeks: WeekBlock[] = [];

  for (let start = 1, w = 1; start <= daysInMonth; start += 7, w++) {
    const end = Math.min(start + 6, daysInMonth);
    const dates: string[] = [];
    let elapsedDays = 0;

    for (let d = start; d <= end; d++) {
      const key = toDateKey(year, month, d);
      dates.push(key);
      if (key <= todayKey) {
        elapsedDays++;
      }
    }

    const blockDays = dates.length;
    const isFuture = elapsedDays === 0;
    const isComplete = elapsedDays === blockDays;
    const isInProgress = elapsedDays > 0 && elapsedDays < blockDays;

    weeks.push({
      weekNumber: w,
      label: `Week ${w}`,
      startDay: start,
      endDay: end,
      dates,
      daysInWeek: blockDays,
      elapsedDays,
      isPartial: blockDays < 7,
      isFuture,
      isInProgress,
      isComplete,
    });
  }

  return weeks;
}

/**
 * Exact Achievement Grading System reproducing the workbook thresholds:
 * - SUPERHUMAN: >= 150%
 * - OVERACHIEVER: 101% - 149% (strictly > 100 and < 150)
 * - TARGET ACHIEVED: exactly 100%
 * - STRONG: 75% - 99%
 * - ON TRACK: < 75%, when projected progress keeps up (>= 75% pace)
 * - YOU NEED TO WORK ON THIS: falling behind
 * - YOU MISSED THE WEEK: completed past week with 0 entries
 * - NOT STARTED: untouched future period
 */
export function computeGrade(options: {
  scorePercent: number;
  projectedPercent?: number;
  isFuture?: boolean;
  isInProgress?: boolean;
  hasAnyEntry: boolean;
  isWeekly?: boolean;
  isComplete?: boolean;
}): AchievementGrade {
  const {
    scorePercent,
    projectedPercent,
    isFuture = false,
    isInProgress = false,
    hasAnyEntry,
    isWeekly = false,
    isComplete = true,
  } = options;

  if (isFuture && !hasAnyEntry) {
    return AchievementGrade.NOT_STARTED;
  }

  if (isWeekly && isComplete && !hasAnyEntry) {
    return AchievementGrade.MISSED_WEEK;
  }

  if (!isWeekly && !hasAnyEntry && !isComplete && isFuture) {
    return AchievementGrade.NOT_STARTED;
  }

  const rounded = Math.round(scorePercent * 10) / 10;

  if (rounded >= 150) {
    return AchievementGrade.SUPERHUMAN;
  }
  if (rounded >= 100.5) {
    return AchievementGrade.OVERACHIEVER;
  }
  if (rounded >= 99.5) {
    return AchievementGrade.TARGET_ACHIEVED;
  }
  if (rounded >= 75) {
    return AchievementGrade.STRONG;
  }

  // Below 75%: check projected pace for ON TRACK vs YOU NEED TO WORK ON THIS
  if (
    isInProgress &&
    projectedPercent !== undefined &&
    projectedPercent >= 75 &&
    hasAnyEntry
  ) {
    return AchievementGrade.ON_TRACK;
  }

  if (!hasAnyEntry && !isComplete && !isFuture) {
    // Month or week just started with no entries yet
    return AchievementGrade.NOT_STARTED;
  }

  return AchievementGrade.NEEDS_WORK;
}

/**
 * Checks whether the monthly AI Arsenal milestone is satisfied for 'YYYY-MM'.
 * Satisfied if the explicit monthly milestone toggle is true OR any day inside
 * the month has `ai_arsenal` checked.
 */
export function isAIAchievedForMonth(
  year: number,
  month: number,
  entries: DailyEntriesMap,
  aiMilestones: MonthlyAIMilestoneMap
): boolean {
  const monthKey = toMonthKey(year, month);
  if (aiMilestones[monthKey]) {
    return true;
  }
  const days = getDaysInMonth(year, month);
  for (let d = 1; d <= days; d++) {
    const dk = toDateKey(year, month, d);
    if (entries[dk]?.ai_arsenal) {
      return true;
    }
  }
  return false;
}

/** Count how many entries exist inside a specific month. */
function countMonthDayEntries(
  year: number,
  month: number,
  entries: DailyEntriesMap
): number {
  const days = getDaysInMonth(year, month);
  let count = 0;
  for (let d = 1; d <= days; d++) {
    const dk = toDateKey(year, month, d);
    const dayObj = entries[dk];
    if (!dayObj) continue;
    for (const val of Object.values(dayObj)) {
      if (val) count++;
    }
  }
  return count;
}

/** Compute weekly scores for Mind, Body, and Career (with partial-week scaling). */
export function calculateWeekPerformance(
  week: WeekBlock,
  entries: DailyEntriesMap,
  settings: TrackerSettings
): WeekPerformance {
  const weeklyCategories: CategoryId[] = [
    CategoryId.MIND,
    CategoryId.BODY,
    CategoryId.CAREER,
  ];

  let weekTotalCompleted = 0;
  const catScores = {} as Record<CategoryId, WeekCategoryScore>;

  for (const catId of weeklyCategories) {
    const cat = CATEGORIES[catId];
    const habits = HABITS_BY_CATEGORY[catId];
    const habitScores: HabitWeekScore[] = [];

    let catCompletedTotal = 0;
    let catTargetTotal = 0;
    let catElapsedTargetTotal = 0;
    let scoredRawSum = 0;
    let scoredCappedSum = 0;
    let scoredHabitCount = 0;
    let catHasEntry = false;

    for (const habit of habits) {
      const fullWeekTarget = getEffectiveWeeklyTarget(habit, settings);
      const isScored = fullWeekTarget > 0;
      let completed = 0;

      for (const dk of week.dates) {
        if (entries[dk]?.[habit.id]) {
          completed++;
        }
      }

      if (completed > 0) {
        catHasEntry = true;
        weekTotalCompleted += completed;
      }

      // Proportional target for partial/short weeks (e.g. Week 5)
      const adjustedTarget = isScored
        ? (fullWeekTarget * week.daysInWeek) / 7
        : 0;
      const elapsedTarget = isScored
        ? (fullWeekTarget * (week.elapsedDays > 0 ? week.elapsedDays : week.daysInWeek)) / 7
        : 0;

      const rawScorePercent =
        isScored && adjustedTarget > 0 ? (completed / adjustedTarget) * 100 : 0;
      const scorePercent =
        cat.cappedAt100 ? Math.min(100, rawScorePercent) : rawScorePercent;

      if (isScored) {
        catCompletedTotal += completed;
        catTargetTotal += adjustedTarget;
        catElapsedTargetTotal += elapsedTarget;
        scoredRawSum += rawScorePercent;
        scoredCappedSum += scorePercent;
        scoredHabitCount++;
      }

      habitScores.push({
        habitId: habit.id,
        habitName: habit.name,
        completed,
        fullWeekTarget,
        adjustedTarget: round1(adjustedTarget),
        elapsedTarget: round1(elapsedTarget),
        rawScorePercent: round1(rawScorePercent),
        scorePercent: round1(scorePercent),
        isScored,
        isCapped: cat.cappedAt100,
      });
    }

    const catRawScore = scoredHabitCount > 0 ? scoredRawSum / scoredHabitCount : 0;
    const catScore = scoredHabitCount > 0 ? scoredCappedSum / scoredHabitCount : 0;
    const projectedCatPercent =
      week.isInProgress && catElapsedTargetTotal > 0
        ? (catCompletedTotal / catElapsedTargetTotal) * 100
        : catScore;

    const catGrade = computeGrade({
      scorePercent: catScore,
      projectedPercent: cat.cappedAt100 ? Math.min(100, projectedCatPercent) : projectedCatPercent,
      isFuture: week.isFuture && !catHasEntry,
      isInProgress: week.isInProgress,
      hasAnyEntry: catHasEntry,
      isWeekly: true,
      isComplete: week.isComplete,
    });

    catScores[catId] = {
      categoryId: catId,
      scorePercent: round1(catScore),
      rawScorePercent: round1(catRawScore),
      completed: catCompletedTotal,
      adjustedTarget: round1(catTargetTotal),
      elapsedTarget: round1(catElapsedTargetTotal),
      hasData: catHasEntry,
      grade: catGrade,
      habits: habitScores,
    };
  }

  // Monthly AI slot placeholder inside WeekPerformance shape for uniform typing
  catScores[CategoryId.AI] = {
    categoryId: CategoryId.AI,
    scorePercent: 0,
    rawScorePercent: 0,
    completed: 0,
    adjustedTarget: 0,
    elapsedTarget: 0,
    hasData: false,
    grade: AchievementGrade.NOT_STARTED,
    habits: [],
  };

  // Weekly overall score normalized across Mind (20) + Body (20) + Career (50) = 90
  const weeklyWeightSum = 0.2 + 0.2 + 0.5;
  const overallWeekScore =
    (catScores[CategoryId.MIND].scorePercent * 0.2 +
      catScores[CategoryId.BODY].scorePercent * 0.2 +
      catScores[CategoryId.CAREER].scorePercent * 0.5) /
    weeklyWeightSum;

  // Projected overall pace for an in-progress week
  const projectedOverall =
    week.isInProgress && week.elapsedDays > 0
      ? Math.min(300, (overallWeekScore * week.daysInWeek) / week.elapsedDays)
      : overallWeekScore;

  const hasAnyEntry = weekTotalCompleted > 0;

  return {
    week,
    categories: catScores,
    overallScorePercent: round1(overallWeekScore),
    totalCompleted: weekTotalCompleted,
    hasAnyEntry,
    grade: computeGrade({
      scorePercent: overallWeekScore,
      projectedPercent: projectedOverall,
      isFuture: week.isFuture && !hasAnyEntry,
      isInProgress: week.isInProgress,
      hasAnyEntry,
      isWeekly: true,
      isComplete: week.isComplete,
    }),
  };
}

/** Calculate full month analytics strictly following the workbook scoring rules. */
export function calculateMonthPerformance(
  year: number,
  month: number,
  entries: DailyEntriesMap,
  notes: Record<string, string>,
  aiMilestones: MonthlyAIMilestoneMap,
  settings: TrackerSettings,
  todayKey: string
): MonthPerformance {
  const daysInMonth = getDaysInMonth(year, month);
  const monthKey = toMonthKey(year, month);
  const weeksRaw = buildMonthWeeks(year, month, todayKey);
  const weeks = weeksRaw.map((w) => calculateWeekPerformance(w, entries, settings));

  let elapsedDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    if (toDateKey(year, month, d) <= todayKey) {
      elapsedDays++;
    }
  }

  const aiAchieved = isAIAchievedForMonth(year, month, entries, aiMilestones);
  const dayEntryCount = countMonthDayEntries(year, month, entries);
  const hasAnyEntry = dayEntryCount > 0 || aiAchieved;
  const isFuture = elapsedDays === 0;
  const isComplete = elapsedDays === daysInMonth;
  const isCurrentMonth = elapsedDays > 0 && elapsedDays < daysInMonth;
  const isStarted = !isFuture || hasAnyEntry;

  // Which weeks count in the monthly category average?
  // Include any elapsed week (complete or in-progress) OR any future week where the user actually logged data.
  // Never penalize untouched future weeks as missed!
  const eligibleWeeks = weeks.filter(
    (w) => !w.week.isFuture || w.hasAnyEntry
  );

  const categories = {} as Record<CategoryId, CategoryMonthSummary>;

  for (const catId of [CategoryId.MIND, CategoryId.BODY, CategoryId.CAREER]) {
    const cat = CATEGORIES[catId];
    const hasActivity = eligibleWeeks.some((w) => w.categories[catId].hasData);

    const avgScore =
      eligibleWeeks.length > 0
        ? eligibleWeeks.reduce((acc, w) => acc + w.categories[catId].scorePercent, 0) /
          eligibleWeeks.length
        : 0;

    // For display counts, sum completed & full-month adjusted targets across eligible weeks
    let completed = 0;
    let target = 0;
    let projectedScoreNumerator = 0;

    for (const w of eligibleWeeks) {
      completed += w.categories[catId].completed;
      target += w.categories[catId].adjustedTarget;
      // Scale in-progress week score for pace check
      if (w.week.isInProgress && w.week.elapsedDays > 0) {
        const paced = (w.categories[catId].scorePercent * w.week.daysInWeek) / w.week.elapsedDays;
        projectedScoreNumerator += cat.cappedAt100 ? Math.min(100, paced) : paced;
      } else {
        projectedScoreNumerator += w.categories[catId].scorePercent;
      }
    }

    const projectedAvg =
      eligibleWeeks.length > 0 ? projectedScoreNumerator / eligibleWeeks.length : 0;

    const finalScore = round1(cat.cappedAt100 ? Math.min(100, avgScore) : avgScore);

    categories[catId] = {
      categoryId: catId,
      scorePercent: finalScore,
      weightedContribution: round1(finalScore * cat.weight),
      completed,
      target: Math.round(target),
      grade: computeGrade({
        scorePercent: finalScore,
        projectedPercent: projectedAvg,
        isFuture: isFuture && !hasActivity,
        isInProgress: isCurrentMonth,
        hasAnyEntry: hasActivity,
        isComplete,
      }),
      hasActivity,
    };
  }

  // AI category — 10%, monthly milestone, capped at 100%
  const aiScore = aiAchieved ? 100 : 0;
  categories[CategoryId.AI] = {
    categoryId: CategoryId.AI,
    scorePercent: aiScore,
    weightedContribution: round1(aiScore * CATEGORIES[CategoryId.AI].weight),
    completed: aiAchieved ? 1 : 0,
    target: 1,
    grade: aiAchieved
      ? AchievementGrade.TARGET_ACHIEVED
      : isFuture
        ? AchievementGrade.NOT_STARTED
        : isCurrentMonth
          ? AchievementGrade.ON_TRACK
          : AchievementGrade.NEEDS_WORK,
    hasActivity: aiAchieved,
  };

  // Weighted overall monthly score: Mind 20% + Body 20% + Career 50% + AI 10%
  const overallScorePercent = round1(
    categories[CategoryId.MIND].weightedContribution +
      categories[CategoryId.BODY].weightedContribution +
      categories[CategoryId.CAREER].weightedContribution +
      categories[CategoryId.AI].weightedContribution
  );

  // Projected overall pace for incomplete active month
  let projectedOverall = overallScorePercent;
  if (isCurrentMonth && elapsedDays > 0) {
    const ratio = daysInMonth / elapsedDays;
    const projMind = Math.min(100, categories[CategoryId.MIND].scorePercent * Math.min(ratio, 1.5));
    const projBody = categories[CategoryId.BODY].scorePercent * Math.min(ratio, 1.5);
    const projCareer = categories[CategoryId.CAREER].scorePercent * Math.min(ratio, 1.5);
    const projAI = aiAchieved ? 100 : 100; // AI can still be achieved anytime this month
    projectedOverall = projMind * 0.2 + projBody * 0.2 + projCareer * 0.5 + projAI * 0.1;
  }

  const grade = computeGrade({
    scorePercent: overallScorePercent,
    projectedPercent: projectedOverall,
    isFuture: isFuture && !hasAnyEntry,
    isInProgress: isCurrentMonth,
    hasAnyEntry,
    isComplete,
  });

  // Per-habit monthly summaries
  const habitSummaries: HabitMonthSummary[] = WEEKLY_HABITS.map((habit) => {
    const fullTarget = getEffectiveWeeklyTarget(habit, settings);
    const isScored = fullTarget > 0;
    const cat = CATEGORIES[habit.categoryId];

    let completed = 0;
    let totalTarget = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      if (entries[toDateKey(year, month, d)]?.[habit.id]) {
        completed++;
      }
    }

    if (isScored) {
      totalTarget = Math.max(
        1,
        Math.round(
          eligibleWeeks.reduce((sum, w) => sum + (fullTarget * w.week.daysInWeek) / 7, 0)
        )
      );
    } else {
      // Tracked-only (e.g. Grooming default): measure consistency over elapsed days (or full month if future with data)
      const denomDays = elapsedDays > 0 ? elapsedDays : daysInMonth;
      totalTarget = denomDays;
    }

    const rawPercent = totalTarget > 0 ? (completed / totalTarget) * 100 : 0;
    const scorePercent =
      isScored && !cat.cappedAt100 ? rawPercent : Math.min(100, rawPercent);

    return {
      habitId: habit.id,
      name: habit.name,
      shortName: habit.shortName,
      categoryId: habit.categoryId,
      completed,
      target: totalTarget,
      consistencyPercent: round1(Math.min(100, rawPercent)),
      scorePercent: round1(scorePercent),
      isScored,
    };
  });

  // Add AI habit summary
  habitSummaries.push({
    habitId: 'ai_arsenal',
    name: 'Did you try 20 tools & add at least 1 to your long-term AI Arsenal?',
    shortName: 'AI Arsenal',
    categoryId: CategoryId.AI,
    completed: aiAchieved ? 1 : 0,
    target: 1,
    consistencyPercent: aiAchieved ? 100 : 0,
    scorePercent: aiAchieved ? 100 : 0,
    isScored: true,
  });

  // Most & least consistent among weekly habits when there is activity
  const weeklySummaries = habitSummaries.filter((h) => h.habitId !== 'ai_arsenal');
  let mostConsistentHabit: HabitMonthSummary | null = null;
  let leastConsistentHabit: HabitMonthSummary | null = null;

  if (dayEntryCount > 0 && weeklySummaries.length > 0) {
    const sorted = [...weeklySummaries].sort(
      (a, b) => b.consistencyPercent - a.consistencyPercent || b.completed - a.completed
    );
    mostConsistentHabit = sorted[0];
    leastConsistentHabit = sorted[sorted.length - 1];
  }

  // Daily activity series for charts & heatmap
  const dailyActivity = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateKey = toDateKey(year, month, day);
    const weekdayIdx = getWeekdayIndex(year, month, day);
    const dayRecord = entries[dateKey];
    let completed = 0;
    if (dayRecord) {
      for (const h of WEEKLY_HABITS) {
        if (dayRecord[h.id]) completed++;
      }
    }
    return {
      day,
      dateKey,
      weekdayShort: WEEKDAY_3[weekdayIdx],
      completed,
      totalAvailable: WEEKLY_HABITS.length,
      isFuture: dateKey > todayKey,
      isToday: dateKey === todayKey,
      isWeekend: weekdayIdx === 0 || weekdayIdx === 6,
      hasNote: Boolean(notes[dateKey]?.trim()),
    };
  });

  return {
    year,
    month,
    monthKey,
    monthName: MONTH_NAMES[month],
    monthShort: MONTH_SHORT_NAMES[month],
    daysInMonth,
    elapsedDays,
    isFuture,
    isCurrentMonth,
    isComplete,
    hasAnyEntry,
    isStarted,
    weeks,
    categories,
    overallScorePercent,
    grade,
    aiAchieved,
    totalCompleted: dayEntryCount + (aiAchieved ? 1 : 0),
    habitSummaries,
    mostConsistentHabit,
    leastConsistentHabit,
    dailyActivity,
  };
}

/**
 * Compute daily streaks across the entire dataset (a day counts if >= 1 weekly habit is completed).
 * Current streak walks backwards from today (or from the latest logged date if user is logging upcoming year 2027).
 */
export function computeStreaks(
  entries: DailyEntriesMap,
  todayKey: string,
  focusYear: number
): { currentStreakDays: number; longestStreakDays: number } {
  const activeDates = Object.keys(entries)
    .filter((dk) => {
      const rec = entries[dk];
      if (!rec) return false;
      return Object.values(rec).some(Boolean);
    })
    .sort();

  if (activeDates.length === 0) {
    return { currentStreakDays: 0, longestStreakDays: 0 };
  }

  // Longest streak globally
  let longest = 1;
  let running = 1;
  for (let i = 1; i < activeDates.length; i++) {
    if (shiftDateKey(activeDates[i - 1], 1) === activeDates[i]) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  // Current streak: anchor at today if today has an entry, else yesterday if yesterday has an entry,
  // OR if all entries are in the selected future year (e.g. prepping 2027 before Jan 1), anchor at latest entry in focusYear.
  const activeSet = new Set(activeDates);
  let anchor: string | null = null;

  if (activeSet.has(todayKey)) {
    anchor = todayKey;
  } else if (activeSet.has(shiftDateKey(todayKey, -1))) {
    anchor = shiftDateKey(todayKey, -1);
  } else {
    const yearPrefix = `${focusYear}-`;
    const yearDates = activeDates.filter((d) => d.startsWith(yearPrefix));
    if (yearDates.length > 0 && yearDates[yearDates.length - 1] > todayKey) {
      anchor = yearDates[yearDates.length - 1];
    }
  }

  let current = 0;
  if (anchor) {
    let cursor = anchor;
    while (activeSet.has(cursor)) {
      current++;
      cursor = shiftDateKey(cursor, -1);
    }
  }

  return {
    currentStreakDays: current,
    longestStreakDays: longest,
  };
}

/** Calculate full year analytics across all 12 months. */
export function calculateYearPerformance(
  year: number,
  entries: DailyEntriesMap,
  notes: Record<string, string>,
  aiMilestones: MonthlyAIMilestoneMap,
  settings: TrackerSettings,
  todayKey: string
): YearPerformance {
  const months: MonthPerformance[] = Array.from({ length: 12 }, (_, m) =>
    calculateMonthPerformance(year, m, entries, notes, aiMilestones, settings, todayKey)
  );

  // Original Excel formula: average of all 12 monthly scores
  const twelveMonthAverageScore = round1(
    months.reduce((sum, m) => sum + m.overallScorePercent, 0) / 12
  );

  // Active/started months (either month has started <= today or has user entries)
  const activeMonths = months.filter((m) => m.hasAnyEntry || !m.isFuture);
  const ytdActiveAverageScore =
    activeMonths.length > 0
      ? round1(
          activeMonths.reduce((sum, m) => sum + m.overallScorePercent, 0) /
            activeMonths.length
        )
      : 0;

  const categoryAverages = {} as Record<CategoryId, number>;
  const categoryTwelveMonthAverages = {} as Record<CategoryId, number>;

  for (const catId of CATEGORY_ORDER) {
    categoryTwelveMonthAverages[catId] = round1(
      months.reduce((sum, m) => sum + m.categories[catId].scorePercent, 0) / 12
    );
    categoryAverages[catId] =
      activeMonths.length > 0
        ? round1(
            activeMonths.reduce((sum, m) => sum + m.categories[catId].scorePercent, 0) /
              activeMonths.length
          )
        : 0;
  }

  const totalCompletedEntries = months.reduce((sum, m) => sum + m.totalCompleted, 0);
  const aiMonthsAchieved = months.filter((m) => m.aiAchieved).length;

  const monthsWithEntries = months.filter((m) => m.hasAnyEntry);
  const bestMonth =
    monthsWithEntries.length > 0
      ? [...monthsWithEntries].sort(
          (a, b) => b.overallScorePercent - a.overallScorePercent
        )[0]
      : null;

  let bestCategory: { categoryId: CategoryId; scorePercent: number } | null = null;
  if (totalCompletedEntries > 0) {
    const ranked = CATEGORY_ORDER.map((cid) => ({
      categoryId: cid,
      scorePercent: categoryAverages[cid],
    })).sort((a, b) => b.scorePercent - a.scorePercent);
    bestCategory = ranked[0];
  }

  // Overall consistency across logged/active months (capped 0-100%)
  const overallConsistencyPercent =
    activeMonths.length > 0
      ? round1(
          activeMonths.reduce((sum, m) => {
            const habs = m.habitSummaries.filter((h) => h.isScored);
            const avg =
              habs.length > 0
                ? habs.reduce((s, h) => s + h.consistencyPercent, 0) / habs.length
                : 0;
            return sum + avg;
          }, 0) / activeMonths.length
        )
      : 0;

  const { currentStreakDays, longestStreakDays } = computeStreaks(
    entries,
    todayKey,
    year
  );

  const hasAnyYearData = totalCompletedEntries > 0;
  const anyStarted = activeMonths.length > 0;

  const overallGrade = computeGrade({
    scorePercent: ytdActiveAverageScore,
    isFuture: !anyStarted && !hasAnyYearData,
    isInProgress: activeMonths.some((m) => m.isCurrentMonth),
    hasAnyEntry: hasAnyYearData,
    isComplete: months.every((m) => m.isComplete),
  });

  const twelveMonthGrade = computeGrade({
    scorePercent: twelveMonthAverageScore,
    isFuture: !anyStarted && !hasAnyYearData,
    isInProgress: months.some((m) => !m.isComplete),
    hasAnyEntry: hasAnyYearData,
    isComplete: months.every((m) => m.isComplete),
  });

  return {
    year,
    isLeapYear: isLeapYear(year),
    months,
    twelveMonthAverageScore,
    ytdActiveAverageScore,
    activeMonthsCount: activeMonths.length,
    categoryAverages,
    categoryTwelveMonthAverages,
    overallGrade,
    twelveMonthGrade,
    totalCompletedEntries,
    bestMonth,
    bestCategory,
    aiMonthsAchieved,
    overallConsistencyPercent,
    currentStreakDays,
    longestStreakDays,
  };
}
