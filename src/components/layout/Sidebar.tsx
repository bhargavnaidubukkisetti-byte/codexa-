import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck2,
  LayoutDashboard,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { NavRoute } from '../../types/tracker';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: typeof LayoutDashboard;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tracker', label: 'Daily Tracker', icon: CalendarCheck2 },
  { id: 'monthly', label: 'Monthly Analytics', icon: BarChart3 },
  { id: 'yearly', label: 'Yearly Overview', icon: Award },
];

const SECONDARY_NAV: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help & Rules', icon: BookOpen },
];

interface SidebarProps {
  activeRoute: NavRoute;
  onSelectRoute: (route: NavRoute) => void;
  selectedYear: number;
  ytdScore: number;
  isDemoData: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeRoute,
  onSelectRoute,
  selectedYear,
  ytdScore,
  isDemoData,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (route: NavRoute) => {
    onSelectRoute(route);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#1F2A54] border-r border-[#C9DCE9] dark:border-[#374785]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-[#C9DCE9] dark:border-[#374785] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F76C6C] rounded-md"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F76C6C] text-[#1A2347] shrink-0">
            <Target className="w-4 h-4 stroke-[2.25]" />
          </span>
          <span className="font-display font-bold text-base tracking-tight text-[#24305E] dark:text-[#F4F7FB] whitespace-nowrap shrink-0">
            Execution {selectedYear}
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-[#374785] dark:text-[#A8D0E6] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
        <div className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#374785]/12 text-[#24305E] dark:bg-[#374785] dark:text-[#F8E9A1]'
                    : 'text-[#374785] dark:text-[#B9CEE2] hover:text-[#24305E] dark:hover:text-white hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#C9DCE9] dark:border-[#374785] space-y-1">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#374785]/12 text-[#24305E] dark:bg-[#374785] dark:text-[#F8E9A1]'
                    : 'text-[#374785] dark:text-[#B9CEE2] hover:text-[#24305E] dark:hover:text-white hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quiet Footer Summary (Real computed data only) */}
      <div className="px-5 py-4 border-t border-[#C9DCE9] dark:border-[#374785] shrink-0 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#374785] dark:text-[#A8D0E6]">
            {selectedYear} Active Score
          </span>
          <span className="font-mono tabular-nums font-semibold text-[#24305E] dark:text-[#F8E9A1]">
            {ytdScore.toFixed(1)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#DCE8F0] dark:bg-[#374785] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#F76C6C] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, ytdScore))}%` }}
          />
        </div>
        <p className="text-xs text-[#4B5E8B] dark:text-[#98B4CE] leading-snug">
          {isDemoData ? 'Demo preview loaded · Local storage' : 'Saved locally in browser'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[82vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
