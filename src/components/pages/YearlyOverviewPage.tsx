import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Calendar, Flame, Sparkles, TrendingUp } from 'lucide-react';
import {
  CategoryId,
  ThemeMode,
  YearPerformance,
} from '../../types/tracker';
import { CATEGORIES, CATEGORY_ORDER } from '../../config/habits';
import { CircularProgress } from '../ui/CircularProgress';
import { GradeBadge, getGradeColorHex } from '../ui/GradeBadge';

interface YearlyOverviewPageProps {
  yearPerformance: YearPerformance;
  theme: ThemeMode;
  onInspectMonth: (month: number) => void;
}

export function YearlyOverviewPage({
  yearPerformance,
  theme,
  onInspectMonth,
}: YearlyOverviewPageProps) {
  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
  const tickColor = isDark ? '#94A3B8' : '#475569';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';

  const monthlyData = useMemo(
    () =>
      yearPerformance.months.map((m) => ({
        monthIndex: m.month,
        name: m.monthShort,
        fullName: m.monthName,
        Score: m.overallScorePercent,
        Mind: m.categories[CategoryId.MIND].scorePercent,
        Body: m.categories[CategoryId.BODY].scorePercent,
        Career: m.categories[CategoryId.CAREER].scorePercent,
        AI: m.categories[CategoryId.AI].scorePercent,
        grade: m.grade,
        color: getGradeColorHex(m.grade),
      })),
    [yearPerformance.months]
  );

  const radarData = useMemo(
    () =>
      CATEGORY_ORDER.map((catId) => ({
        category: `${CATEGORIES[catId].name} (${CATEGORIES[catId].weightPercent}%)`,
        activeScore: Math.min(150, yearPerformance.categoryAverages[catId]),
        fullMark: 100,
      })),
    [yearPerformance.categoryAverages]
  );

  const ringColor = getGradeColorHex(yearPerformance.overallGrade);

  return (
    <div className="space-y-8">
      {/* Year in Review Hero */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center gap-8">
          <CircularProgress
            value={yearPerformance.ytdActiveAverageScore}
            size={188}
            strokeWidth={12}
            color={ringColor}
          >
            <span className="font-mono tabular-nums text-4xl font-bold text-slate-900 dark:text-white leading-none">
              {yearPerformance.ytdActiveAverageScore.toFixed(1)}%
            </span>
            <span className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {yearPerformance.year} Active Avg
            </span>
          </CircularProgress>

          <div className="flex-1 min-w-0 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {yearPerformance.year} Year in Review
                </h2>
                <GradeBadge grade={yearPerformance.overallGrade} fullText />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                Workbook 12-month average score is{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.twelveMonthAverageScore.toFixed(1)}%
                </strong>{' '}
                (<GradeBadge grade={yearPerformance.twelveMonthGrade} subtle />
                ). Active average excludes untouched future months so your live trajectory stays honest.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800/80">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Best Month
                </p>
                <p className="mt-1 font-display font-semibold text-base text-slate-900 dark:text-white">
                  {yearPerformance.bestMonth
                    ? `${yearPerformance.bestMonth.monthShort} (${yearPerformance.bestMonth.overallScorePercent.toFixed(1)}%)`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  Top Category
                </p>
                <p className="mt-1 font-display font-semibold text-base text-slate-900 dark:text-white">
                  {yearPerformance.bestCategory
                    ? `${CATEGORIES[yearPerformance.bestCategory.categoryId].name} (${yearPerformance.bestCategory.scorePercent.toFixed(1)}%)`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Consistency
                </p>
                <p className="mt-1 font-mono tabular-nums font-semibold text-base text-slate-900 dark:text-white">
                  {yearPerformance.overallConsistencyPercent.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Total Habits
                </p>
                <p className="mt-1 font-mono tabular-nums font-semibold text-base text-slate-900 dark:text-white">
                  {yearPerformance.totalCompletedEntries}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Annual Category Scorecards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {CATEGORY_ORDER.map((catId) => {
          const cat = CATEGORIES[catId];
          const activeAvg = yearPerformance.categoryAverages[catId];
          const twelveAvg = yearPerformance.categoryTwelveMonthAverages[catId];
          return (
            <div
              key={catId}
              className="rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-5 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${cat.accentTextClass}`}>
                  {cat.name} · {cat.weightPercent}%
                </span>
                <span className="text-slate-400 dark:text-slate-500">
                  {cat.cappedAt100 ? 'Cap 100%' : 'Uncapped'}
                </span>
              </div>
              <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
                {activeAvg.toFixed(1)}%
              </p>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${cat.barBgClass} transition-all duration-500`}
                  style={{ width: `${Math.min(100, Math.max(0, activeAvg))}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                12-mo avg: {twelveAvg.toFixed(1)}%
                {catId === CategoryId.AI
                  ? ` · ${yearPerformance.aiMonthsAchieved}/12 mo`
                  : ''}
              </p>
            </div>
          );
        })}
      </section>

      {/* Charts: 12-Month Comparison + Radar Balance */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Monthly Score Comparison (Jan–Dec {yearPerformance.year})
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Colored by achievement grade
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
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
                  }}
                  formatter={(value: unknown) => [`${Number(value).toFixed(1)}%`, 'Monthly Score']}
                />
                <ReferenceLine y={100} stroke="#10B981" strokeDasharray="4 4" strokeOpacity={0.65} />
                <ReferenceLine y={150} stroke="#8B5CF6" strokeDasharray="3 3" strokeOpacity={0.5} />
                <Bar dataKey="Score" radius={[5, 5, 0, 0]}>
                  {monthlyData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 space-y-4">
          <div className="space-y-0.5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Life Balance Radar
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active average across the four pillars
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke={gridColor} />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: tickColor, fontSize: 11 }}
                />
                <Radar
                  name="Score"
                  dataKey="activeScore"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${Number(value).toFixed(1)}%`, 'Active Avg']}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Complete 12-Month Matrix Table */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            All 12 Monthly Scorecards
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Click any month to open Monthly Analytics
          </span>
        </div>
        <div className="overflow-x-auto tracker-scroll">
          <table className="w-full text-sm border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1628] text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 text-left font-medium">Month</th>
                <th className="py-3 px-4 text-right font-medium">Mind (20%)</th>
                <th className="py-3 px-4 text-right font-medium">Body (20%)</th>
                <th className="py-3 px-4 text-right font-medium">Career (50%)</th>
                <th className="py-3 px-4 text-right font-medium">AI (10%)</th>
                <th className="py-3 px-4 text-right font-medium">Entries</th>
                <th className="py-3 px-4 text-right font-medium">Overall</th>
                <th className="py-3 px-4 text-right font-medium">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {yearPerformance.months.map((m) => (
                <tr
                  key={m.month}
                  onClick={() => onInspectMonth(m.month)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                    {m.monthName}
                    <span className="ml-1.5 text-[11px] font-mono text-slate-400">
                      {m.daysInMonth}d
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.categories[CategoryId.MIND].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.categories[CategoryId.BODY].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.categories[CategoryId.CAREER].scorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.aiAchieved ? '100.0%' : '0.0%'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {m.totalCompleted}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {m.overallScorePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex justify-end">
                      <GradeBadge grade={m.grade} subtle />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0E1628] font-semibold">
                <td className="py-3 px-4 text-slate-900 dark:text-white">
                  12-Month Average
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.categoryTwelveMonthAverages[CategoryId.MIND].toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.categoryTwelveMonthAverages[CategoryId.BODY].toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.categoryTwelveMonthAverages[CategoryId.CAREER].toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.categoryTwelveMonthAverages[CategoryId.AI].toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                  {yearPerformance.totalCompletedEntries}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                  {yearPerformance.twelveMonthAverageScore.toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex justify-end">
                    <GradeBadge grade={yearPerformance.twelveMonthGrade} subtle />
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
