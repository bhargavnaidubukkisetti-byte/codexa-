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
    textClass: 'text-[#735B09] dark:text-[#F8E9A1]',
    bgClass: 'bg-[#F8E9A1]/45 dark:bg-[#F8E9A1]/15',
    icon: Flame,
  },
  [AchievementGrade.OVERACHIEVER]: {
    shortLabel: 'Overachiever',
    textClass: 'text-[#B93838] dark:text-[#F76C6C]',
    bgClass: 'bg-[#F76C6C]/15',
    icon: Award,
  },
  [AchievementGrade.TARGET_ACHIEVED]: {
    shortLabel: 'Target Achieved',
    textClass: 'text-[#1E6B5C] dark:text-[#86E0CE]',
    bgClass: 'bg-[#5EC4AF]/20 dark:bg-[#5EC4AF]/15',
    icon: CheckCircle2,
  },
  [AchievementGrade.STRONG]: {
    shortLabel: 'Strong',
    textClass: 'text-[#245A7A] dark:text-[#A8D0E6]',
    bgClass: 'bg-[#A8D0E6]/35 dark:bg-[#A8D0E6]/15',
    icon: TrendingUp,
  },
  [AchievementGrade.ON_TRACK]: {
    shortLabel: 'On Track',
    textClass: 'text-[#374785] dark:text-[#B4C5F5]',
    bgClass: 'bg-[#374785]/12 dark:bg-[#5F77C4]/20',
    icon: Clock,
  },
  [AchievementGrade.NEEDS_WORK]: {
    shortLabel: 'Needs Work',
    textClass: 'text-[#8C5A08] dark:text-[#F8E9A1]',
    bgClass: 'bg-[#F8E9A1]/35 dark:bg-[#F8E9A1]/12',
    icon: AlertTriangle,
  },
  [AchievementGrade.MISSED_WEEK]: {
    shortLabel: 'Missed Week',
    textClass: 'text-[#B02E2E] dark:text-[#F76C6C]',
    bgClass: 'bg-[#F76C6C]/15',
    icon: XCircle,
  },
  [AchievementGrade.NOT_STARTED]: {
    shortLabel: 'Not Started',
    textClass: 'text-[#4B5E8B] dark:text-[#9AB0D3]',
    bgClass: 'bg-[#374785]/10 dark:bg-[#374785]/30',
    icon: MinusCircle,
  },
};

export function getGradeColorHex(grade: AchievementGrade): string {
  switch (grade) {
    case AchievementGrade.SUPERHUMAN:
      return '#F8E9A1';
    case AchievementGrade.OVERACHIEVER:
      return '#F76C6C';
    case AchievementGrade.TARGET_ACHIEVED:
      return '#5EC4AF';
    case AchievementGrade.STRONG:
      return '#A8D0E6';
    case AchievementGrade.ON_TRACK:
      return '#6E85D0';
    case AchievementGrade.NEEDS_WORK:
      return '#E5C562';
    case AchievementGrade.MISSED_WEEK:
      return '#E85555';
    default:
      return '#586A99';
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
