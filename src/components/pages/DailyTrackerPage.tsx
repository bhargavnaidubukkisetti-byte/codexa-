import { Fragment, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Grid3X3,
  ListChecks,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CategoryId,
  DailyEntriesMap,
  DailyNotesMap,
  MonthPerformance,
  MonthlyAINotesMap,
  TrackerSettings,
} from '../../types/tracker';
import {
  CATEGORIES,
  HABITS_BY_CATEGORY,
  WEEKLY_HABITS,
  getEffectiveWeeklyTarget,
} from '../../config/habits';
import {
  AVAILABLE_YEARS,
  MONTH_NAMES,
  WEEKDAY_SHORT,
  formatDisplayDate,
  getWeekdayIndex,
  isLeapYear,
  shiftDateKey,
  toDateKey,
  toMonthKey,
} from '../../utils/dateUtils';
import { GradeBadge } from '../ui/GradeBadge';

interface DailyTrackerPageProps {
  year: number;
  month: number;
  monthPerformance: MonthPerformance;
  entries: DailyEntriesMap;
  notes: DailyNotesMap;
  aiNotes: MonthlyAINotesMap;
  settings: TrackerSettings;
  todayKey: string;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onToggleAIMilestone: (year: number, month: number) => void;
  onSetAINote: (year: number, month: number, note: string) => void;
  onSetDailyNote: (dateKey: string, note: string) => void;
}

export function DailyTrackerPage({
  year,
  month,
  monthPerformance,
  entries,
  notes,
  aiNotes,
  settings,
  todayKey,
  onYearChange,
  onMonthChange,
  onToggleHabit,
  onToggleAIMilestone,
  onSetAINote,
  onSetDailyNote,
}: DailyTrackerPageProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'day'>('grid');
  const [activeDateKey, setActiveDateKey] = useState<string>(() => {
    const monthPrefix = toMonthKey(year, month);
    return todayKey.startsWith(monthPrefix) ? todayKey : toDateKey(year, month, 1);
  });
  const [notePanelDate, setNotePanelDate] = useState<string | null>(null);

  // Keep activeDateKey synced when switching month or year so entries never go to the wrong date
  useEffect(() => {
    const monthPrefix = toMonthKey(year, month);
    if (!activeDateKey.startsWith(monthPrefix)) {
      setActiveDateKey(
        todayKey.startsWith(monthPrefix) ? todayKey : toDateKey(year, month, 1)
      );
    }
  }, [year, month, todayKey, activeDateKey]);

  const monthKey = toMonthKey(year, month);
  const currentAINote = aiNotes[monthKey] || '';
  const weeklyCategories: CategoryId[] = [
    CategoryId.MIND,
    CategoryId.BODY,
    CategoryId.CAREER,
  ];

  const handlePrevMonth = () => {
    if (month === 0) {
      if (year > AVAILABLE_YEARS[0]) {
        onYearChange(year - 1);
        onMonthChange(11);
      }
    } else {
      onMonthChange(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      if (year < AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1]) {
        onYearChange(year + 1);
        onMonthChange(0);
      }
    } else {
      onMonthChange(month + 1);
    }
  };

  const handleJumpToday = () => {
    const [ty, tm] = todayKey.split('-').map(Number);
    if ((AVAILABLE_YEARS as readonly number[]).includes(ty)) {
      onYearChange(ty);
      onMonthChange(tm - 1);
    }
    setActiveDateKey(todayKey);
  };

  const shiftFocusedDay = (delta: number) => {
    const next = shiftDateKey(activeDateKey, delta);
    const [ny, nm] = next.split('-').map(Number);
    if ((AVAILABLE_YEARS as readonly number[]).includes(ny)) {
      setActiveDateKey(next);
      if (ny !== year) onYearChange(ny);
      if (nm - 1 !== month) onMonthChange(nm - 1);
    }
  };

  const daysArray = Array.from(
    { length: monthPerformance.daysInMonth },
    (_, i) => i + 1
  );

  return (
    <div className="space-y-6">
      {/* Toolbar: Month & Year selectors + View switch */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111A2E] overflow-hidden">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              value={month}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="h-9 px-2.5 bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
              aria-label="Select month"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option
                  key={name}
                  value={idx}
                  className="bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100"
                >
                  {name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <select
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="h-9 px-3 rounded-lg text-sm font-mono tabular-nums font-medium bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            aria-label="Select year"
          >
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleJumpToday}
            className="h-9 px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Jump to Today
          </button>

          <span className="text-xs text-slate-500 dark:text-slate-400">
            {monthPerformance.daysInMonth} days
            {month === 1 && isLeapYear(year) ? ' · Leap Feb' : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {monthPerformance.overallScorePercent.toFixed(1)}%
            </span>
            <GradeBadge grade={monthPerformance.grade} />
          </div>

          <div
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Tracker view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Month Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Day Focus</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid View */}
      {viewMode === 'grid' ? (
        <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
          <div className="overflow-x-auto tracker-scroll">
            <table className="w-full border-collapse text-left min-w-[960px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="sticky left-0 z-20 w-56 min-w-[220px] bg-slate-50 dark:bg-[#0E1628] px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800">
                    Habit / Weekly Target
                  </th>
                  {daysArray.map((day) => {
                    const dk = toDateKey(year, month, day);
                    const wd = getWeekdayIndex(year, month, day);
                    const isWeekend = wd === 0 || wd === 6;
                    const isToday = dk === todayKey;
                    const isFuture = dk > todayKey;
                    const hasNote = Boolean(notes[dk]?.trim());
                    const isWeekBoundary = day < monthPerformance.daysInMonth && day % 7 === 0;

                    return (
                      <th
                        key={day}
                        className={`p-0 text-center font-normal ${
                          isWeekBoundary ? 'border-r-2 border-slate-300/70 dark:border-slate-700' : 'border-r border-slate-100 dark:border-slate-800/50'
                        } ${
                          isToday
                            ? 'bg-indigo-600/15 dark:bg-indigo-500/20'
                            : isWeekend
                              ? 'bg-slate-50/90 dark:bg-slate-900/40'
                              : 'bg-white dark:bg-[#111A2E]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setNotePanelDate(dk)}
                          title={`Click to add/edit note for ${formatDisplayDate(dk)}`}
                          className={`w-8 py-2 flex flex-col items-center justify-center gap-0.5 transition-colors hover:bg-indigo-500/10 ${
                            isFuture && !isToday ? 'opacity-65' : ''
                          }`}
                        >
                          <span
                            className={`text-[10px] font-medium ${
                              isToday
                                ? 'text-indigo-600 dark:text-indigo-300'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {WEEKDAY_SHORT[wd]}
                          </span>
                          <span
                            className={`text-xs font-mono tabular-nums font-semibold leading-none ${
                              isToday
                                ? 'text-indigo-700 dark:text-indigo-200'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {day}
                          </span>
                          <span className="h-1.5 flex items-center justify-center">
                            {hasNote && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-amber-500"
                                aria-label="Has daily note"
                              />
                            )}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                  <th className="sticky right-0 z-10 w-24 min-w-[92px] bg-slate-50 dark:bg-[#0E1628] px-3 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 border-l border-slate-200 dark:border-slate-800">
                    Month
                  </th>
                </tr>
              </thead>
              <tbody>
                {weeklyCategories.map((catId) => {
                  const cat = CATEGORIES[catId];
                  const habits = HABITS_BY_CATEGORY[catId];
                  const catSummary = monthPerformance.categories[catId];

                  return (
                    <Fragment key={catId}>
                      {/* Category Group Header */}
                      <tr className="bg-slate-50/80 dark:bg-[#0E1628]/80 border-y border-slate-200 dark:border-slate-800">
                        <td
                          colSpan={daysArray.length + 2}
                          className="sticky left-0 px-4 py-2"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-xs">
                              <span className={`font-semibold uppercase tracking-wide ${cat.accentTextClass}`}>
                                {cat.name}
                              </span>
                              <span className="text-slate-400 dark:text-slate-500">·</span>
                              <span className="text-slate-600 dark:text-slate-400">
                                {cat.weightPercent}% weight
                              </span>
                              <span className="text-slate-400 dark:text-slate-500">·</span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {cat.cappedAt100 ? 'Capped at 100%' : 'Extra-achievement enabled'}
                              </span>
                            </div>
                            <span className="text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                              {catSummary.scorePercent.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Habit Rows */}
                      {habits.map((habit) => {
                        const weeklyTarget = getEffectiveWeeklyTarget(habit, settings);
                        const summary = monthPerformance.habitSummaries.find(
                          (s) => s.habitId === habit.id
                        );
                        return (
                          <tr
                            key={habit.id}
                            className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/60 dark:hover:bg-slate-800/20 transition-colors"
                          >
                            <td className="sticky left-0 z-10 bg-white dark:bg-[#111A2E] px-4 py-2.5 border-r border-slate-200 dark:border-slate-800">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                      {habit.shortName}
                                    </span>
                                    {habit.externalLinkKey === 'matiksUrl' && settings.matiksUrl && (
                                      <a
                                        href={settings.matiksUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sky-600 dark:text-sky-400 hover:underline shrink-0"
                                        title="Open Matiks in new tab"
                                        aria-label="Open Matiks link"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {weeklyTarget > 0
                                      ? `${weeklyTarget} days / week`
                                      : 'Tracked only (adjustable)'}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {daysArray.map((day) => {
                              const dk = toDateKey(year, month, day);
                              const wd = getWeekdayIndex(year, month, day);
                              const isWeekend = wd === 0 || wd === 6;
                              const isToday = dk === todayKey;
                              const isChecked = Boolean(entries[dk]?.[habit.id]);
                              const isWeekBoundary =
                                day < monthPerformance.daysInMonth && day % 7 === 0;

                              return (
                                <td
                                  key={day}
                                  className={`p-0 text-center ${
                                    isWeekBoundary
                                      ? 'border-r-2 border-slate-300/70 dark:border-slate-700'
                                      : 'border-r border-slate-100 dark:border-slate-800/40'
                                  } ${
                                    isToday
                                      ? 'bg-indigo-500/8'
                                      : isWeekend
                                        ? 'bg-slate-50/70 dark:bg-slate-900/30'
                                        : ''
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => onToggleHabit(dk, habit.id)}
                                    aria-label={`${habit.shortName} on ${dk}: ${
                                      isChecked ? 'Completed. Click to unmark.' : 'Not completed. Click to mark complete.'
                                    }`}
                                    aria-pressed={isChecked}
                                    className="w-8 h-10 flex items-center justify-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                                  >
                                    <span
                                      className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-150 ${
                                        isChecked
                                          ? `${cat.barBgClass} text-white scale-100`
                                          : 'border border-slate-300/80 dark:border-slate-700 group-hover:border-slate-400 dark:group-hover:border-slate-500 group-hover:bg-slate-100 dark:group-hover:bg-slate-800/60'
                                      }`}
                                    >
                                      {isChecked && (
                                        <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                                      )}
                                    </span>
                                  </button>
                                </td>
                              );
                            })}

                            <td className="sticky right-0 z-10 bg-white dark:bg-[#111A2E] px-3 py-2.5 text-right border-l border-slate-200 dark:border-slate-800">
                              <div className="font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {summary ? `${summary.completed}/${summary.target}` : '0/0'}
                              </div>
                              <div className="font-mono tabular-nums text-[10px] text-slate-500 dark:text-slate-400">
                                {summary
                                  ? summary.isScored
                                    ? `${summary.scorePercent.toFixed(0)}%`
                                    : 'Log'
                                  : '0%'}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Click any day number header to add or read a daily note. Bold dividers separate 7-day scoring weeks.</span>
            <span className="font-mono tabular-nums">
              {monthPerformance.totalCompleted} total entries in {monthPerformance.monthShort}
            </span>
          </div>
        </section>
      ) : (
        /* Day Focus Checklist View (ideal for phone / focused evening review) */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => shiftFocusedDay(-1)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center min-w-0">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white truncate">
                  {formatDisplayDate(activeDateKey)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {activeDateKey}
                  {activeDateKey === todayKey ? ' · Today' : ''}
                  {activeDateKey > todayKey ? ' · Upcoming' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => shiftFocusedDay(1)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              {weeklyCategories.map((catId) => {
                const cat = CATEGORIES[catId];
                const habits = HABITS_BY_CATEGORY[catId];
                return (
                  <div key={catId} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={cat.accentTextClass}>
                        {cat.name} · {cat.weightPercent}%
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 font-normal">
                        {cat.cappedAt100 ? 'Cap 100%' : 'Extra credit'}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-b border-slate-100 dark:border-slate-800/80">
                      {habits.map((habit) => {
                        const checked = Boolean(entries[activeDateKey]?.[habit.id]);
                        const target = getEffectiveWeeklyTarget(habit, settings);
                        return (
                          <button
                            key={habit.id}
                            type="button"
                            onClick={() => onToggleHabit(activeDateKey, habit.id)}
                            className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/30 px-2 -mx-2 rounded-lg transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                {habit.shortName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {target > 0 ? `Target: ${target} days / week` : 'Tracked habit'}
                              </p>
                            </div>
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                checked
                                  ? `${cat.barBgClass} text-white`
                                  : 'border border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {checked && <Check className="w-4 h-4 stroke-[2.5]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Daily Note
              </h3>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {activeDateKey}
              </span>
            </div>
            <textarea
              rows={7}
              value={notes[activeDateKey] || ''}
              onChange={(e) => onSetDailyNote(activeDateKey, e.target.value)}
              placeholder="Reflections, wins, blockers, or context for this date..."
              className="w-full rounded-xl p-3.5 text-sm bg-slate-50 dark:bg-[#0D1426] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Notes save automatically to this exact date ({WEEKLY_HABITS.filter((h) => entries[activeDateKey]?.[h.id]).length}/{WEEKLY_HABITS.length} habits checked).
            </p>
          </div>
        </section>
      )}

      {/* AI Monthly Arsenal Milestone Card */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI · 10% weight · Monthly milestone (capped at 100%)</span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Did you try 20 tools &amp; add at least 1 to your long-term AI Arsenal?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completing this once in {monthPerformance.monthName} {year} earns the full 10% AI contribution for the month.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleAIMilestone(year, month)}
            aria-pressed={monthPerformance.aiAchieved}
            className={`h-11 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              monthPerformance.aiAchieved
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {monthPerformance.aiAchieved
                ? `Completed for ${monthPerformance.monthShort}`
                : `Mark ${monthPerformance.monthShort} Complete`}
            </span>
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <label
            htmlFor="ai-monthly-note"
            className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
          >
            Tools explored &amp; arsenal addition note (optional)
          </label>
          <input
            id="ai-monthly-note"
            type="text"
            value={currentAINote}
            onChange={(e) => onSetAINote(year, month, e.target.value)}
            placeholder="e.g., Tried 22 workflows; kept Raycast AI Quicklinks permanently."
            className="w-full h-10 px-3.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0D1426] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </section>

      {/* Weekly Scoring Breakdown Table (shows partial-week target scaling clearly) */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Weekly Scoring Breakdown
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Partial weeks scale targets proportionally
          </span>
        </div>
        <div className="overflow-x-auto tracker-scroll">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-[#0E1628]">
                <th className="py-2.5 px-4 text-left font-medium">Week</th>
                <th className="py-2.5 px-4 text-left font-medium">Dates</th>
                <th className="py-2.5 px-4 text-right font-medium">Mind (20%)</th>
                <th className="py-2.5 px-4 text-right font-medium">Body (20%)</th>
                <th className="py-2.5 px-4 text-right font-medium">Career (50%)</th>
                <th className="py-2.5 px-4 text-right font-medium">Week Score</th>
                <th className="py-2.5 px-4 text-right font-medium">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {monthPerformance.weeks.map((wp) => (
                <tr key={wp.week.weekNumber} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/20">
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {wp.week.label}
                    {wp.week.isPartial && (
                      <span className="ml-1.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        ({wp.week.daysInWeek}d scaled)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
                    {monthPerformance.monthShort} {wp.week.startDay}–{wp.week.endDay}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {wp.categories[CategoryId.MIND].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {wp.categories[CategoryId.BODY].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {wp.categories[CategoryId.CAREER].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {wp.overallScorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex justify-end">
                      <GradeBadge grade={wp.grade} subtle />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Date Note Modal when clicking any date column header */}
      {notePanelDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setNotePanelDate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {formatDisplayDate(notePanelDate)}
                  </h3>
                  <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {notePanelDate}
                    {notePanelDate === todayKey ? ' · Today' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotePanelDate(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close note editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={5}
              autoFocus
              value={notes[notePanelDate] || ''}
              onChange={(e) => onSetDailyNote(notePanelDate, e.target.value)}
              placeholder="Write a note, win, or reflection for this date..."
              className="w-full rounded-xl p-3.5 text-sm bg-slate-50 dark:bg-[#0D1426] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveDateKey(notePanelDate);
                  setViewMode('day');
                  setNotePanelDate(null);
                }}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open in Day Focus
              </button>
              <button
                type="button"
                onClick={() => setNotePanelDate(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
