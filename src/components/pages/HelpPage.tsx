import { AchievementGrade, CategoryId } from '../../types/tracker';
import { CATEGORIES, CATEGORY_ORDER, HABITS_BY_CATEGORY } from '../../config/habits';
import { GradeBadge } from '../ui/GradeBadge';

const GRADE_GUIDE: {
  grade: AchievementGrade;
  rule: string;
  description: string;
}[] = [
  {
    grade: AchievementGrade.SUPERHUMAN,
    rule: '150% or more',
    description: 'Exceptional execution driven by extra-achievement credit in Body and Career.',
  },
  {
    grade: AchievementGrade.OVERACHIEVER,
    rule: '101% – 149%',
    description: 'Consistently exceeding your weekly targets beyond baseline expectations.',
  },
  {
    grade: AchievementGrade.TARGET_ACHIEVED,
    rule: 'Exactly 100%',
    description: 'Every weighted target met cleanly for the period.',
  },
  {
    grade: AchievementGrade.STRONG,
    rule: '75% – 99%',
    description: 'Solid, dependable consistency close to full target.',
  },
  {
    grade: AchievementGrade.ON_TRACK,
    rule: '< 75% (pacing ≥ 75%)',
    description: 'In-progress week or month where your pace so far projects meeting target.',
  },
  {
    grade: AchievementGrade.NEEDS_WORK,
    rule: '< 75% (behind pace)',
    description: 'Execution has slipped below target pace; prioritize high-weight Career and core habits.',
  },
  {
    grade: AchievementGrade.MISSED_WEEK,
    rule: '0 entries (complete week)',
    description: 'A completed weekly block with no recorded habit completions.',
  },
  {
    grade: AchievementGrade.NOT_STARTED,
    rule: 'Upcoming / untouched',
    description: 'Future dates are excluded from active scoring so they never penalize you.',
  },
];

export function HelpPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          How to Use &amp; Scoring Methodology
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
          This system mirrors the 2027 Year of Execution weighted scoring framework: Mind (20%), Body (20%), Career (50%), and AI (10%), with partial-week scaling, category caps, and honest future-date handling.
        </p>
      </section>

      {/* Transparent Workbook Note */}
      <section className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 px-5 py-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        <strong>Note on Excel source file:</strong> The workbook file{' '}
        <span className="font-mono text-xs">2027 tracker - Tharun Speaks.xlsx</span>{' '}
        was not attached in this workspace environment. All category weights, habit names, weekly targets, capping rules, partial-week adjustments, and achievement grades match the specifications provided in your prompt. Grooming defaults to <em>Tracked Only</em> so Body scoring strictly preserves Fitness (3), Sleep (5), and Food (5) — you can set a weekly Grooming target (1–7 days) in Settings at any time.
      </section>

      {/* Category Weights & Habit Targets */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Category Weights &amp; Targets
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1628] text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-5 text-left font-medium">Category</th>
                <th className="py-2.5 px-4 text-left font-medium">Weight</th>
                <th className="py-2.5 px-4 text-left font-medium">Cap Rule</th>
                <th className="py-2.5 px-5 text-left font-medium">Habits &amp; Targets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {CATEGORY_ORDER.map((catId) => {
                const cat = CATEGORIES[catId];
                const habits = HABITS_BY_CATEGORY[catId];
                return (
                  <tr key={catId} className="align-top">
                    <td className={`py-4 px-5 font-semibold ${cat.accentTextClass}`}>
                      {cat.name}
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {cat.weightPercent}%
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {cat.cappedAt100 ? 'Capped at 100%' : 'Uncapped (extra credit)'}
                    </td>
                    <td className="py-4 px-5 space-y-1">
                      {habits.map((h) => (
                        <div key={h.id} className="text-xs text-slate-700 dark:text-slate-300">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {h.shortName}
                          </span>
                          {' — '}
                          {catId === CategoryId.AI
                            ? '1 milestone / month'
                            : h.defaultWeeklyTarget > 0
                              ? `${h.defaultWeeklyTarget} days / week`
                              : 'Tracked only (adjustable 1–7 in Settings)'}
                        </div>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scoring Formulas */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Key Scoring Formulas
        </h3>
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            <strong className="text-slate-900 dark:text-white">1. Weekly Blocks &amp; Partial Weeks:</strong>{' '}
            Each month is divided into 7-day scoring blocks (Days 1–7, 8–14, 15–21, 22–28, and 29–end). For shorter final weeks (1, 2, or 3 days), targets scale proportionally:{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">
              adjustedTarget = weeklyTarget × (daysInWeek / 7)
            </code>
            . Leap years (e.g., 2028) automatically include February 29.
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">2. Category Scoring:</strong>{' '}
            Mind and AI are capped at <span className="font-mono tabular-nums">100%</span>. Body and Career allow extra-achievement scoring above 100% (for example, completing 5 Fitness workouts against a 3-day target earns <span className="font-mono tabular-nums">166.7%</span> for Fitness).
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">3. Monthly Overall Score:</strong>{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">
              (Mind × 0.20) + (Body × 0.20) + (Career × 0.50) + (AI × 0.10)
            </code>
            . Untouched future weeks are never counted as missed habits.
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">4. Yearly Score:</strong>{' '}
            Both the <em>12-Month Workbook Average</em> (average of all 12 monthly scores) and the <em>Active Score</em> (average across started/logged months) are shown so your mid-year trajectory stays crystal clear.
          </p>
        </div>
      </section>

      {/* Achievement Grades */}
      <section className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800/90 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Achievement Grading Thresholds
          </h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {GRADE_GUIDE.map((item) => (
            <div
              key={item.grade}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6"
            >
              <div className="w-44 shrink-0">
                <GradeBadge grade={item.grade} />
              </div>
              <div className="w-36 shrink-0 font-mono tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300">
                {item.rule}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 flex-1">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
