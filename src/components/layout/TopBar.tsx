import { Menu, Moon, Sun } from 'lucide-react';
import { NavRoute, ThemeMode } from '../../types/tracker';
import { AVAILABLE_YEARS } from '../../utils/dateUtils';

const ROUTE_TITLES: Record<NavRoute, string> = {
  dashboard: 'Dashboard',
  tracker: 'Daily Habit Tracker',
  monthly: 'Monthly Analytics',
  yearly: 'Yearly Overview',
  settings: 'Settings',
  help: 'Help & Scoring Rules',
};

interface TopBarProps {
  activeRoute: NavRoute;
  theme: ThemeMode;
  selectedYear: number;
  onYearChange: (year: number) => void;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onQuickLogClick: () => void;
}

export function TopBar({
  activeRoute,
  theme,
  selectedYear,
  onYearChange,
  onToggleTheme,
  onOpenMobileMenu,
  onQuickLogClick,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            2027 Tracker
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 truncate">
            {ROUTE_TITLES[activeRoute]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <label className="sr-only" htmlFor="header-year-select">
          Select year
        </label>
        <select
          id="header-year-select"
          value={selectedYear}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="hidden sm:block h-9 px-3 rounded-lg text-xs font-mono tabular-nums font-medium bg-slate-100 dark:bg-[#131C31] border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          {AVAILABLE_YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        {activeRoute !== 'tracker' && (
          <button
            type="button"
            onClick={onQuickLogClick}
            className="h-9 px-3.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors whitespace-nowrap shrink-0"
          >
            Log Habits
          </button>
        )}
      </div>
    </header>
  );
}
