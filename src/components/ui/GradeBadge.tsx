import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  MinusCircle,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { AchievementGrade } from '../../types/tracker';

interface GradeMeta {
  shortLabel: string;
  textClass: string;
  bgClass: string;
  icon: typeof Award;
}

export const GRADE_META: Record<AchievementGrade, GradeMeta> = {
  [AchievementGrade.SUPERHUMAN]: {
    shortLabel: 'Superhuman',
    textClass: 'text-violet-700 dark:text-violet-300',
    bgClass: 'bg-violet-500/10',
    icon: Flame,
  },
  [AchievementGrade.OVERACHIEVER]: {
    shortLabel: 'Overachiever',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    bgClass: 'bg-indigo-500/10',
    icon: Award,
  },
  [AchievementGrade.TARGET_ACHIEVED]: {
    shortLabel: 'Target Achieved',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    bgClass: 'bg-emerald-500/10',
    icon: CheckCircle2,
  },
  [AchievementGrade.STRONG]: {
    shortLabel: 'Strong',
    textClass: 'text-sky-700 dark:text-sky-300',
    bgClass: 'bg-sky-500/10',
    icon: TrendingUp,
  },
  [AchievementGrade.ON_TRACK]: {
    shortLabel: 'On Track',
    textClass: 'text-cyan-700 dark:text-cyan-300',
    bgClass: 'bg-cyan-500/10',
    icon: Clock,
  },
  [AchievementGrade.NEEDS_WORK]: {
    shortLabel: 'Needs Work',
    textClass: 'text-amber-700 dark:text-amber-300',
    bgClass: 'bg-amber-500/10',
    icon: AlertTriangle,
  },
  [AchievementGrade.MISSED_WEEK]: {
    shortLabel: 'Missed Week',
    textClass: 'text-rose-700 dark:text-rose-300',
    bgClass: 'bg-rose-500/10',
    icon: XCircle,
  },
  [AchievementGrade.NOT_STARTED]: {
    shortLabel: 'Not Started',
    textClass: 'text-slate-600 dark:text-slate-400',
    bgClass: 'bg-slate-500/10',
    icon: MinusCircle,
  },
};

export function getGradeColorHex(grade: AchievementGrade): string {
  switch (grade) {
    case AchievementGrade.SUPERHUMAN:
      return '#8B5CF6';
    case AchievementGrade.OVERACHIEVER:
      return '#6366F1';
    case AchievementGrade.TARGET_ACHIEVED:
      return '#10B981';
    case AchievementGrade.STRONG:
      return '#0EA5E9';
    case AchievementGrade.ON_TRACK:
      return '#06B6D4';
    case AchievementGrade.NEEDS_WORK:
      return '#F59E0B';
    case AchievementGrade.MISSED_WEEK:
      return '#F43F5E';
    default:
      return '#64748B';
  }
}

interface GradeBadgeProps {
  grade: AchievementGrade;
  fullText?: boolean;
  subtle?: boolean;
  className?: string;
}

/**
 * Clean typographic achievement grade indicator pairing an icon with text
 * (never conveys status by color alone; avoids loud pill boxes).
 */
export function GradeBadge({
  grade,
  fullText = false,
  subtle = false,
  className = '',
}: GradeBadgeProps) {
  const meta = GRADE_META[grade];
  const Icon = meta.icon;
  const label = fullText ? grade : meta.shortLabel;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.textClass} ${
        subtle ? '' : `${meta.bgClass} px-2 py-0.5 rounded-md`
      } ${className}`}
      title={grade}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
