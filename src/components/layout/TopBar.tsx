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
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-white/90 dark:bg-[#1A2347]/90 backdrop-blur-md border-b border-[#C9DCE9] dark:border-[#374785]">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#374785] dark:text-[#A8D0E6] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#374785] dark:text-[#A8D0E6] whitespace-nowrap shrink-0">
            2027 Tracker
          </span>
          <span className="hidden sm:inline text-[#A8D0E6] dark:text-[#374785]" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-base text-[#24305E] dark:text-[#F4F7FB] truncate">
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
          className="hidden sm:block h-9 px-3 rounded-lg text-xs font-mono tabular-nums font-medium bg-[#EAF2F7] dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] focus:outline-none focus:ring-2 focus:ring-[#F76C6C] cursor-pointer"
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
          className="flex items-center justify-center w-9 h-9 rounded-lg border border-[#C9DCE9] dark:border-[#374785] text-[#374785] dark:text-[#F8E9A1] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 transition-colors shrink-0"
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
            className="h-9 px-3.5 rounded-lg text-xs font-semibold bg-[#F76C6C] hover:bg-[#E55A5A] text-[#1A2347] transition-colors whitespace-nowrap shrink-0"
          >
            Log Habits
          </button>
        )}
      </div>
    </header>
  );
}
