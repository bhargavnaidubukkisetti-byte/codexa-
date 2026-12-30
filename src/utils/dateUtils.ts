export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;
export const WEEKDAY_3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** Reliable leap-year check (Gregorian rules). */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Exact number of days in a month (0-indexed month: 0=Jan..11=Dec). */
export function getDaysInMonth(year: number, month: number): number {
  if (month === 1) {
    return isLeapYear(year) ? 29 : 28;
  }
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** Local timezone-safe ISO date key 'YYYY-MM-DD'. */
export function toDateKey(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/** Format a local Date object to 'YYYY-MM-DD'. */
export function dateToKey(date: Date): string {
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Get today's date key in local time. */
export function getTodayKey(): string {
  return dateToKey(new Date());
}

/** Format month key 'YYYY-MM' (0-indexed month). */
export function toMonthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

/** Parse 'YYYY-MM-DD' into local Date object safely (no UTC shift bugs). */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Weekday index (0=Sun..6=Sat) for a specific year/month(0..11)/day. */
export function getWeekdayIndex(year: number, month: number, day: number): number {
  return new Date(year, month, day).getDay();
}

/** Format human-readable date like "Wednesday, Dec 30, 2026". */
export function formatDisplayDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${WEEKDAY_NAMES[d.getDay()]}, ${MONTH_SHORT_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** Format short display date like "Jan 1". */
export function formatShortDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return `${MONTH_SHORT_NAMES[d.getMonth()]} ${d.getDate()}`;
}

/** Add/subtract days from a date key safely. */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return dateToKey(d);
}

/** Time-of-day dynamic greeting. */
export function getGreeting(userName?: string): string {
  const hour = new Date().getHours();
  const base =
    hour < 5
      ? 'Quiet hours'
      : hour < 12
        ? 'Good morning'
        : hour < 17
          ? 'Good afternoon'
          : 'Good evening';
  const trimmed = userName?.trim();
  return trimmed ? `${base}, ${trimmed}` : base;
}

/** Available years for tracker navigation (includes leap year 2028). */
export const AVAILABLE_YEARS = [2026, 2027, 2028, 2029, 2030] as const;

export const DEFAULT_TRACKER_YEAR = 2027;
