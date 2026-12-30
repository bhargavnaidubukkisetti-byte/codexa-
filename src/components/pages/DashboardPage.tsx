import {
  ArrowRight,
  Calendar,
  Check,
  Flame,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CategoryId,
  DailyEntriesMap,
  MonthPerformance,
  NavRoute,
  TrackerSettings,
  YearPerformance,
} from '../../types/tracker';
import {
  CATEGORIES,
  CATEGORY_ORDER,
  WEEKLY_HABITS,
  getDailyQuote,
} from '../../config/habits';
import { formatDisplayDate, getGreeting } from '../../utils/dateUtils';
import { CircularProgress } from '../ui/CircularProgress';
import { GradeBadge, getGradeColorHex } from '../ui/GradeBadge';

interface DashboardPageProps {
  yearPerformance: YearPerformance;
  monthPerformance: MonthPerformance;
  entries: DailyEntriesMap;
  todayKey: string;
  settings: TrackerSettings;
  hasAnyData: boolean;
  onNavigate: (route: NavRoute) => void;
  onNavigateToMonth: (year: number, month: number, route?: NavRoute) => void;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onLoadDemo: () => void;
  onResetData: () => void;
}

export function DashboardPage({
  yearPerformance,
  monthPerformance,
  entries,
  todayKey,
  settings,
  hasAnyData,
  onNavigate,
  onNavigateToMonth,
  onToggleHabit,
  onLoadDemo,
  onResetData,
}: DashboardPageProps) {
  const greeting = getGreeting(settings.userName);
  const quote = getDailyQuote(todayKey);
  const displayDate = formatDisplayDate(todayKey);

  const todayEntries = entries[todayKey] || {};
  const todayTotal = WEEKLY_HABITS.length;
  const todayCompleted = WEEKLY_HABITS.filter((h) => todayEntries[h.id]).length;
  const todayPercent = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  const activeWeek =
    monthPerformance.weeks.find((w) => w.week.isInProgress) ||
    monthPerformance.weeks.find((w) => w.hasAnyEntry) ||
    monthPerformance.weeks[0];

  const primaryScore = yearPerformance.ytdActiveAverageScore;
  const primaryGrade = yearPerformance.overallGrade;
  const ringColor = getGradeColorHex(primaryGrade);

  return (
    <div className="space-y-8">
      {/* Demo preview banner */}
      {settings.isDemoData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#D6B948]/50 bg-[#F8E9A1]/35 dark:border-[#F8E9A1]/30 dark:bg-[#F8E9A1]/12 text-[#24305E] dark:text-[#F8E9A1] text-sm">
          <div>
            <span className="font-semibold">Demo preview active:</span>{' '}
            <span>Showing sample 2027 execution data (Jan–Jun). Switch to a clean tracker anytime.</span>
          </div>
          <button
            type="button"
            onClick={onResetData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F8E9A1] hover:bg-[#F0DD82] text-[#24305E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start Clean Tracker</span>
          </button>
        </div>
      )}

      {/* A. Welcome Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#374785] dark:text-[#A8D0E6]">
            <span>{displayDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Year {yearPerformance.year}</span>
            {yearPerformance.isLeapYear && (
              <>
                <span aria-hidden="true">·</span>
                <span>Leap year (366 days)</span>
              </>
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#24305E] dark:text-white text-balance">
            2027 — The Year of Execution
          </h2>
          <p className="text-sm sm:text-base text-[#374785] dark:text-[#D1E3F0]">
            {greeting}. <span className="text-[#4B5E8B] dark:text-[#A8D0E6]">{quote}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!hasAnyData && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="h-10 px-4 rounded-lg text-sm font-medium border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#E6EEF6] hover:bg-[#EAF2F7] dark:hover:bg-[#24305E] transition-colors whitespace-nowrap shrink-0"
            >
              Load Demo Preview
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="h-10 px-4 rounded-lg text-sm font-semibold bg-[#F76C6C] hover:bg-[#E55A5A] text-[#1A2347] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Daily Tracker</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* B + C. Yearly Performance Anchor & Today's Progress */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* B. Overall Yearly Performance */}
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col md:flex-row md:items-center gap-7">
            <CircularProgress value={primaryScore} size={172} strokeWidth={11} color={ringColor}>
              <span className="font-mono tabular-nums text-3xl font-bold text-[#24305E] dark:text-white leading-none">
                {primaryScore.toFixed(1)}%
              </span>
              <span className="mt-1.5 text-[11px] font-medium text-[#374785] dark:text-[#A8D0E6]">
                Active Score
              </span>
            </CircularProgress>

            <div className="flex-1 min-w-0 space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-xl font-semibold text-[#24305E] dark:text-white">
                    Overall {yearPerformance.year} Performance
                  </h3>
                  <GradeBadge grade={primaryGrade} />
                </div>
                <p className="text-sm text-[#374785] dark:text-[#C4D7E8] leading-relaxed">
                  Weighted across Mind (20%), Body (20%), Career (50%), and AI (10%).
                  12-month workbook average:{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#24305E] dark:text-[#F8E9A1]">
                    {yearPerformance.twelveMonthAverageScore.toFixed(1)}%
                  </span>
                  {yearPerformance.activeMonthsCount > 0 && (
                    <span>
                      {' '}
                      across {yearPerformance.activeMonthsCount} active{' '}
                      {yearPerformance.activeMonthsCount === 1 ? 'month' : 'months'}.
                    </span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-1">
                {CATEGORY_ORDER.map((catId) => {
                  const cat = CATEGORIES[catId];
                  const score = yearPerformance.categoryAverages[catId];
                  return (
                    <div key={catId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#24305E] dark:text-[#F4F7FB]">
                          {cat.name}{' '}
                          <span className="text-[#4B5E8B] dark:text-[#A8D0E6] font-normal">
                            · {cat.weightPercent}%
                          </span>
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#24305E] dark:text-white">
                          {score.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E3EDF4] dark:bg-[#1A2347] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${cat.barBgClass} transition-all duration-500`}
                          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E3EDF4] dark:border-[#374785] flex flex-wrap items-center justify-between gap-3 text-xs text-[#374785] dark:text-[#A8D0E6]">
            <span>
              Consistency:{' '}
              <strong className="font-mono tabular-nums text-[#24305E] dark:text-white">
                {yearPerformance.overallConsistencyPercent.toFixed(0)}%
              </strong>
              {' · '}
              AI Arsenal:{' '}
              <strong className="font-mono tabular-nums text-[#24305E] dark:text-[#F8E9A1]">
                {yearPerformance.aiMonthsAchieved}/12
              </strong>{' '}
              months
            </span>
            <button
              type="button"
              onClick={() => onNavigate('yearly')}
              className="inline-flex items-center gap-1 text-[#C84242] dark:text-[#F76C6C] hover:underline font-semibold whitespace-nowrap shrink-0"
            >
              <span>View Year in Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* C. Today's Progress Quick Check-in */}
        <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
                  Today’s Progress
                </h3>
                <p className="text-xs text-[#374785] dark:text-[#A8D0E6] mt-0.5">
                  {todayKey} · {todayCompleted} of {todayTotal} weekly habits
                </p>
              </div>
              <span className="font-mono tabular-nums text-xl font-bold text-[#C84242] dark:text-[#F76C6C]">
                {todayPercent}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-[#E3EDF4] dark:bg-[#1A2347] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F76C6C] transition-all duration-300"
                style={{ width: `${todayPercent}%` }}
              />
            </div>

            <div className="divide-y divide-[#E3EDF4] dark:divide-[#374785]/70 max-h-56 overflow-y-auto tracker-scroll pr-1">
              {WEEKLY_HABITS.map((habit) => {
                const checked = Boolean(todayEntries[habit.id]);
                const cat = CATEGORIES[habit.categoryId];
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabit(todayKey, habit.id)}
                    className="w-full py-2 flex items-center justify-between gap-3 text-left group hover:bg-[#EAF2F7]/70 dark:hover:bg-[#374785]/40 rounded-md px-1 -mx-1 transition-colors"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          checked
                            ? 'text-[#6B7FA8] dark:text-[#8BA3C7] line-through'
                            : 'text-[#24305E] dark:text-[#F4F7FB]'
                        }`}
                      >
                        {habit.shortName}
                      </p>
                      <p className="text-[11px] text-[#4B5E8B] dark:text-[#A8D0E6]">
                        {cat.name}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#F76C6C] text-[#1A2347]'
                          : 'border border-[#A8D0E6] dark:border-[#586A99] group-hover:border-[#F76C6C]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="w-full h-9 rounded-lg text-xs font-semibold border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 transition-colors"
          >
            Open Full Monthly Grid
          </button>
        </div>
      </section>

      {/* D. Category Performance Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
            {monthPerformance.monthName} {monthPerformance.year} Categories
          </h3>
          <button
            type="button"
            onClick={() => onNavigateToMonth(monthPerformance.year, monthPerformance.month, 'monthly')}
            className="text-xs font-semibold text-[#C84242] dark:text-[#F76C6C] hover:underline whitespace-nowrap shrink-0"
          >
            View Monthly Analytics
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {CATEGORY_ORDER.map((catId) => {
            const cat = CATEGORIES[catId];
            const summary = monthPerformance.categories[catId];
            return (
              <div
                key={catId}
                className="rounded-xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[#374785] dark:text-[#A8D0E6]">
                        {cat.name} · {cat.weightPercent}% weight
                      </p>
                      <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#24305E] dark:text-white">
                        {summary.scorePercent.toFixed(1)}%
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[#4B5E8B] dark:text-[#98B4CE] whitespace-nowrap shrink-0">
                      {cat.cappedAt100 ? 'Cap 100%' : 'Bonus OK'}
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[#E3EDF4] dark:bg-[#1A2347] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cat.barBgClass} transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(0, summary.scorePercent))}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3EDF4] dark:border-[#374785]/80">
                  <span className="text-xs font-mono tabular-nums text-[#374785] dark:text-[#D1E3F0]">
                    {summary.completed} / {summary.target}
                    {catId === CategoryId.AI ? ' mo' : ' logs'}
                  </span>
                  <GradeBadge grade={summary.grade} subtle />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* E. Additional Insights Row */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <InsightTile
          label="Current Streak"
          value={`${yearPerformance.currentStreakDays}d`}
          sub={`Longest: ${yearPerformance.longestStreakDays}d`}
          icon={Flame}
        />
        <InsightTile
          label="Best Month"
          value={yearPerformance.bestMonth ? yearPerformance.bestMonth.monthShort : '—'}
          sub={
            yearPerformance.bestMonth
              ? `${yearPerformance.bestMonth.overallScorePercent.toFixed(1)}% score`
              : 'No data yet'
          }
          icon={TrendingUp}
        />
        <InsightTile
          label="Total Entries"
          value={String(yearPerformance.totalCompletedEntries)}
          sub={`Logged in ${yearPerformance.year}`}
          icon={Check}
        />
        <InsightTile
          label={`${activeWeek ? activeWeek.week.label : 'Weekly'} Progress`}
          value={activeWeek ? `${activeWeek.overallScorePercent.toFixed(1)}%` : '0.0%'}
          sub={
            activeWeek
              ? `Days ${activeWeek.week.startDay}–${activeWeek.week.endDay}`
              : 'Not started'
          }
          icon={Calendar}
        />
        <InsightTile
          label={`${monthPerformance.monthShort} Score`}
          value={`${monthPerformance.overallScorePercent.toFixed(1)}%`}
          sub={monthPerformance.monthName}
          icon={Sparkles}
          className="col-span-2 lg:col-span-1"
        />
      </section>

      {/* Honest Empty State Callout */}
      {!hasAnyData && (
        <section className="rounded-2xl border border-dashed border-[#A8D0E6] dark:border-[#374785] bg-white/70 dark:bg-[#24305E]/70 p-8 text-center space-y-4">
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
              Your 2027 Tracker Is Ready
            </h3>
            <p className="text-sm text-[#374785] dark:text-[#C4D7E8] leading-relaxed">
              No tracking data is fabricated. Start checking off habits directly in the Daily Tracker, or load the optional demo preview to explore all charts and scoring rules right away.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="h-10 px-5 rounded-lg text-sm font-semibold bg-[#F76C6C] hover:bg-[#E55A5A] text-[#1A2347] transition-colors"
            >
              Log First Entry
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="h-10 px-5 rounded-lg text-sm font-medium border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 transition-colors"
            >
              Load 2027 Demo Data
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

interface InsightTileProps {
  label: string;
  value: string;
  sub: string;
  icon: typeof Flame;
  className?: string;
}

function InsightTile({ label, value, sub, icon: Icon, className = '' }: InsightTileProps) {
  return (
    <div
      className={`rounded-xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] px-4 py-4 flex flex-col justify-between gap-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-[#374785] dark:text-[#A8D0E6]">
        <span className="truncate">{label}</span>
        <Icon className="w-3.5 h-3.5 shrink-0 text-[#F76C6C] dark:text-[#F8E9A1]" aria-hidden="true" />
      </div>
      <div>
        <p className="font-mono tabular-nums text-xl font-bold text-[#24305E] dark:text-white leading-tight">
          {value}
        </p>
        <p className="text-[11px] text-[#4B5E8B] dark:text-[#B9CEE2] mt-0.5 truncate">
          {sub}
        </p>
      </div>
    </div>
  );
}
