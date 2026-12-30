import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import {
  CategoryId,
  ThemeMode,
  YearPerformance,
} from '../../types/tracker';
import { CATEGORIES, CATEGORY_ORDER } from '../../config/habits';
import {
  MONTH_SHORT_NAMES,
  getWeekdayIndex,
} from '../../utils/dateUtils';
import { GradeBadge } from '../ui/GradeBadge';

interface MonthlyAnalyticsPageProps {
  yearPerformance: YearPerformance;
  selectedMonth: number;
  theme: ThemeMode;
  onSelectMonth: (month: number) => void;
  onOpenTracker: (year: number, month: number) => void;
}

export function MonthlyAnalyticsPage({
  yearPerformance,
  selectedMonth,
  theme,
  onSelectMonth,
  onOpenTracker,
}: MonthlyAnalyticsPageProps) {
  const [compareMonth, setCompareMonth] = useState<number | 'none'>('none');
  const monthPerf = yearPerformance.months[selectedMonth];
  const compPerf =
    compareMonth === 'none' ? null : yearPerformance.months[compareMonth];

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(168,208,230,0.14)' : 'rgba(55,71,133,0.12)';
  const tickColor = isDark ? '#A8D0E6' : '#374785';
  const tooltipBg = isDark ? '#1A2347' : '#FFFFFF';
  const tooltipBorder = isDark ? '#374785' : '#C9DCE9';

  const weeklyChartData = useMemo(
    () =>
      monthPerf.weeks.map((wp) => ({
        name: wp.week.label,
        Mind: wp.categories[CategoryId.MIND].scorePercent,
        Body: wp.categories[CategoryId.BODY].scorePercent,
        Career: wp.categories[CategoryId.CAREER].scorePercent,
        Overall: wp.overallScorePercent,
      })),
    [monthPerf.weeks]
  );

  const dailyChartData = useMemo(
    () =>
      monthPerf.dailyActivity.map((d) => ({
        day: String(d.day),
        completed: d.completed,
        isWeekend: d.isWeekend,
        dateKey: d.dateKey,
        weekday: d.weekdayShort,
      })),
    [monthPerf.dailyActivity]
  );

  const firstDayIdx = getWeekdayIndex(yearPerformance.year, selectedMonth, 1);
  const mondayOffset = (firstDayIdx + 6) % 7;

  const deltaBadge = (current: number, previous: number) => {
    const diff = Math.round((current - previous) * 10) / 10;
    if (diff > 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums text-[#1E6B5C] dark:text-[#86E0CE]">
          <ArrowUpRight className="w-3.5 h-3.5" />+{diff.toFixed(1)}%
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums text-[#C84242] dark:text-[#F76C6C]">
          <ArrowDownRight className="w-3.5 h-3.5" />
          {diff.toFixed(1)}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums text-[#4B5E8B] dark:text-[#A8D0E6]">
        <Minus className="w-3 h-3" />0.0%
      </span>
    );
  };

  return (
    <div className="space-y-7">
      {/* Jan–Dec Selector Strip */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#24305E] dark:text-white">
              {monthPerf.monthName} {monthPerf.year}
            </h2>
            <p className="text-sm text-[#374785] dark:text-[#A8D0E6]">
              {monthPerf.daysInMonth} calendar days · {monthPerf.totalCompleted} completed entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="compare-month-select"
              className="text-xs font-medium text-[#374785] dark:text-[#A8D0E6]"
            >
              Compare with:
            </label>
            <select
              id="compare-month-select"
              value={compareMonth}
              onChange={(e) =>
                setCompareMonth(
                  e.target.value === 'none' ? 'none' : Number(e.target.value)
                )
              }
              className="h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] focus:outline-none focus:ring-2 focus:ring-[#F76C6C] cursor-pointer"
            >
              <option value="none">No comparison</option>
              {yearPerformance.months.map((m) =>
                m.month !== selectedMonth ? (
                  <option key={m.month} value={m.month}>
                    {m.monthName} ({m.overallScorePercent.toFixed(1)}%)
                  </option>
                ) : null
              )}
            </select>
            <button
              type="button"
              onClick={() => onOpenTracker(yearPerformance.year, selectedMonth)}
              className="h-9 px-3.5 rounded-lg text-xs font-semibold bg-[#F76C6C] hover:bg-[#E55A5A] text-[#1A2347] transition-colors whitespace-nowrap shrink-0"
            >
              Edit in Tracker
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto tracker-scroll pb-1">
          {MONTH_SHORT_NAMES.map((label, idx) => {
            const active = idx === selectedMonth;
            const mHasData = yearPerformance.months[idx].hasAnyEntry;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectMonth(idx)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#F76C6C] text-[#1A2347]'
                    : mHasData
                      ? 'bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F8E9A1] hover:border-[#F76C6C]'
                      : 'text-[#374785] dark:text-[#A8D0E6] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Monthly KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-5 sm:col-span-2 xl:col-span-1 flex flex-col justify-between gap-2">
          <p className="text-xs font-medium text-[#374785] dark:text-[#A8D0E6]">
            Monthly Overall
          </p>
          <div className="space-y-1">
            <p className="font-mono tabular-nums text-3xl font-bold text-[#24305E] dark:text-white">
              {monthPerf.overallScorePercent.toFixed(1)}%
            </p>
            {compPerf && deltaBadge(monthPerf.overallScorePercent, compPerf.overallScorePercent)}
          </div>
          <GradeBadge grade={monthPerf.grade} subtle />
        </div>

        {CATEGORY_ORDER.map((catId) => {
          const cat = CATEGORIES[catId];
          const sum = monthPerf.categories[catId];
          const compSum = compPerf?.categories[catId];
          return (
            <div
              key={catId}
              className="rounded-xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${cat.accentTextClass}`}>
                  {cat.name}
                </span>
                <span className="text-[#4B5E8B] dark:text-[#A8D0E6] font-mono tabular-nums">
                  {cat.weightPercent}%
                </span>
              </div>
              <div className="space-y-1">
                <p className="font-mono tabular-nums text-2xl font-bold text-[#24305E] dark:text-white">
                  {sum.scorePercent.toFixed(1)}%
                </p>
                {compSum && deltaBadge(sum.scorePercent, compSum.scorePercent)}
              </div>
              <p className="text-[11px] font-mono tabular-nums text-[#4B5E8B] dark:text-[#A8D0E6]">
                Weighted: +{sum.weightedContribution.toFixed(1)} pts
              </p>
            </div>
          );
        })}
      </section>

      {/* Comparison Callout Banner */}
      {compPerf && (
        <section className="rounded-xl border border-[#A8D0E6] dark:border-[#374785] bg-[#A8D0E6]/18 dark:bg-[#24305E] px-5 py-3.5 text-sm text-[#24305E] dark:text-[#F4F7FB] flex flex-wrap items-center justify-between gap-3">
          <span>
            Comparing <strong>{monthPerf.monthName}</strong> vs{' '}
            <strong>{compPerf.monthName}</strong>: Total entries{' '}
            <span className="font-mono tabular-nums font-semibold">
              {monthPerf.totalCompleted}
            </span>{' '}
            vs{' '}
            <span className="font-mono tabular-nums font-semibold">
              {compPerf.totalCompleted}
            </span>
          </span>
          <span className="text-xs text-[#374785] dark:text-[#A8D0E6]">
            Overall delta:{' '}
            {deltaBadge(monthPerf.overallScorePercent, compPerf.overallScorePercent)}
          </span>
        </section>
      )}

      {/* Charts Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#24305E] dark:text-white">
              Weekly Category Performance
            </h3>
            <span className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6]">
              100% target line shown
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyChartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: isDark ? '#F4F7FB' : '#24305E',
                  }}
                  formatter={(value: unknown) => [`${Number(value).toFixed(1)}%`, '']}
                />
                <ReferenceLine y={100} stroke="#F8E9A1" strokeDasharray="4 4" strokeOpacity={0.8} />
                <Bar dataKey="Mind" fill={isDark ? '#A8D0E6' : '#5A9FC2'} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Body" fill="#F76C6C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Career" fill={isDark ? '#6E85D0' : '#374785'} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Calendar Heatmap using exact 5-swatch scale */}
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#24305E] dark:text-white">
              Activity Heatmap
            </h3>
            <span className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6]">
              Weekly habits / day
            </span>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#4B5E8B] dark:text-[#A8D0E6]">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: mondayOffset }).map((_, idx) => (
                <div key={`pad-${idx}`} className="aspect-square" />
              ))}
              {monthPerf.dailyActivity.map((cell) => {
                const ratio =
                  cell.totalAvailable > 0
                    ? cell.completed / cell.totalAvailable
                    : 0;
                const intensityClass =
                  cell.completed === 0
                    ? 'bg-[#EAF2F7] dark:bg-[#1D264D] text-[#4B5E8B] dark:text-[#6B7FA8]'
                    : ratio < 0.35
                      ? 'bg-[#374785]/25 dark:bg-[#374785] text-[#24305E] dark:text-[#E6EEF6]'
                      : ratio < 0.65
                        ? 'bg-[#A8D0E6] text-[#24305E]'
                        : ratio < 0.9
                          ? 'bg-[#F8E9A1] text-[#24305E]'
                          : 'bg-[#F76C6C] text-[#1A2347]';

                return (
                  <div
                    key={cell.dateKey}
                    title={`${cell.dateKey} (${cell.weekdayShort}): ${cell.completed}/${cell.totalAvailable} habits`}
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-transform hover:scale-105 ${intensityClass} ${
                      cell.isToday
                        ? 'ring-2 ring-[#F76C6C] ring-offset-1 ring-offset-white dark:ring-offset-[#24305E]'
                        : ''
                    }`}
                  >
                    {cell.day}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#4B5E8B] dark:text-[#A8D0E6] pt-2 border-t border-[#E3EDF4] dark:border-[#374785]">
            <span>Less</span>
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-3.5 rounded bg-[#EAF2F7] dark:bg-[#1D264D]" />
              <span className="w-3.5 h-3.5 rounded bg-[#374785]/25 dark:bg-[#374785]" />
              <span className="w-3.5 h-3.5 rounded bg-[#A8D0E6]" />
              <span className="w-3.5 h-3.5 rounded bg-[#F8E9A1]" />
              <span className="w-3.5 h-3.5 rounded bg-[#F76C6C]" />
            </div>
            <span>All 9</span>
          </div>
        </div>
      </section>

      {/* Daily Activity Bar Chart */}
      <section className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-[#24305E] dark:text-white">
            Daily Activity — {monthPerf.monthName}
          </h3>
          <span className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6]">
            Habits completed per day (weekends shown in sky blue)
          </span>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dailyChartData}
              margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: tickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, 9]}
                tick={{ fill: tickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: isDark ? '#F4F7FB' : '#24305E',
                }}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload
                    ? `${payload[0].payload.dateKey} (${payload[0].payload.weekday})`
                    : ''
                }
                formatter={(value: unknown) => [`${value} / 9 habits`, 'Completed']}
              />
              <Bar dataKey="completed" radius={[4, 4, 0, 0]}>
                {dailyChartData.map((entry) => (
                  <Cell
                    key={entry.day}
                    fill={entry.isWeekend ? '#A8D0E6' : '#F76C6C'}
                    fillOpacity={entry.isWeekend ? 0.8 : 0.95}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Most / Least Consistent + Habit Breakdown Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-5 space-y-2">
            <p className="text-xs font-semibold text-[#2C6B8E] dark:text-[#A8D0E6]">
              Most Consistent Habit
            </p>
            {monthPerf.mostConsistentHabit ? (
              <>
                <p className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
                  {monthPerf.mostConsistentHabit.shortName}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#4B5E8B] dark:text-[#D1E3F0]">
                  {monthPerf.mostConsistentHabit.completed} /{' '}
                  {monthPerf.mostConsistentHabit.target} logs ·{' '}
                  {monthPerf.mostConsistentHabit.consistencyPercent.toFixed(0)}% consistency
                </p>
              </>
            ) : (
              <p className="text-sm text-[#4B5E8B] dark:text-[#A8D0E6]">
                Log habits in {monthPerf.monthShort} to surface your leader.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-5 space-y-2">
            <p className="text-xs font-semibold text-[#C84242] dark:text-[#F76C6C]">
              Needs Most Attention
            </p>
            {monthPerf.leastConsistentHabit ? (
              <>
                <p className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
                  {monthPerf.leastConsistentHabit.shortName}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#4B5E8B] dark:text-[#D1E3F0]">
                  {monthPerf.leastConsistentHabit.completed} /{' '}
                  {monthPerf.leastConsistentHabit.target} logs ·{' '}
                  {monthPerf.leastConsistentHabit.consistencyPercent.toFixed(0)}% consistency
                </p>
              </>
            ) : (
              <p className="text-sm text-[#4B5E8B] dark:text-[#A8D0E6]">
                Log habits in {monthPerf.monthShort} to spot focus areas.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#C9DCE9] dark:border-[#374785]">
            <h3 className="font-display text-base font-semibold text-[#24305E] dark:text-white">
              Habit Completion Statistics
            </h3>
          </div>
          <div className="overflow-x-auto tracker-scroll">
            <table className="w-full text-sm border-collapse min-w-[520px]">
              <thead>
                <tr className="text-xs text-[#374785] dark:text-[#A8D0E6] border-b border-[#C9DCE9] dark:border-[#374785] bg-[#EAF2F7]/70 dark:bg-[#1F2A54]">
                  <th className="py-2.5 px-4 text-left font-medium">Habit</th>
                  <th className="py-2.5 px-4 text-left font-medium">Category</th>
                  <th className="py-2.5 px-4 text-right font-medium">Completed</th>
                  <th className="py-2.5 px-4 text-right font-medium">Score</th>
                  <th className="py-2.5 px-4 w-36 text-left font-medium">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EDF4] dark:divide-[#374785]/70">
                {monthPerf.habitSummaries.map((hs) => {
                  const cat = CATEGORIES[hs.categoryId];
                  return (
                    <tr key={hs.habitId}>
                      <td className="py-3 px-4 font-medium text-[#24305E] dark:text-[#F4F7FB]">
                        {hs.shortName}
                        {!hs.isScored && (
                          <span className="ml-1.5 text-[11px] font-normal text-[#4B5E8B] dark:text-[#A8D0E6]">
                            (tracked)
                          </span>
                        )}
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold ${cat.accentTextClass}`}>
                        {cat.name}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#374785] dark:text-[#D1E3F0]">
                        {hs.completed} / {hs.target}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-[#24305E] dark:text-[#F8E9A1]">
                        {hs.scorePercent.toFixed(0)}%
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-2 rounded-full bg-[#E3EDF4] dark:bg-[#1A2347] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${cat.barBgClass}`}
                            style={{
                              width: `${Math.min(100, Math.max(0, hs.consistencyPercent))}%`,
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
