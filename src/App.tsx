/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useTrackerStore } from './hooks/useTrackerStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardPage } from './components/pages/DashboardPage';
import { DailyTrackerPage } from './components/pages/DailyTrackerPage';
import { MonthlyAnalyticsPage } from './components/pages/MonthlyAnalyticsPage';
import { YearlyOverviewPage } from './components/pages/YearlyOverviewPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { HelpPage } from './components/pages/HelpPage';

export default function App() {
  const store = useTrackerStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F2F7FA] text-[#24305E] dark:bg-[#1A2347] dark:text-[#F4F7FB]">
      <Sidebar
        activeRoute={store.activeRoute}
        onSelectRoute={store.setActiveRoute}
        selectedYear={store.selectedYear}
        ytdScore={store.yearPerformance.ytdActiveAverageScore}
        isDemoData={store.state.settings.isDemoData}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeRoute={store.activeRoute}
          theme={store.state.settings.theme}
          selectedYear={store.selectedYear}
          onYearChange={store.setSelectedYear}
          onToggleTheme={store.toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickLogClick={() => store.setActiveRoute('tracker')}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1440px] w-full mx-auto">
          {store.activeRoute === 'dashboard' && (
            <DashboardPage
              yearPerformance={store.yearPerformance}
              monthPerformance={store.monthPerformance}
              entries={store.state.entries}
              todayKey={store.todayKey}
              settings={store.state.settings}
              hasAnyData={store.hasAnyData}
              onNavigate={store.setActiveRoute}
              onNavigateToMonth={store.navigateToMonth}
              onToggleHabit={store.toggleHabit}
              onLoadDemo={store.loadDemoData}
              onResetData={store.resetAllData}
            />
          )}

          {store.activeRoute === 'tracker' && (
            <DailyTrackerPage
              year={store.selectedYear}
              month={store.selectedMonth}
              monthPerformance={store.monthPerformance}
              entries={store.state.entries}
              notes={store.state.notes}
              aiNotes={store.state.aiNotes}
              settings={store.state.settings}
              todayKey={store.todayKey}
              onYearChange={store.setSelectedYear}
              onMonthChange={store.setSelectedMonth}
              onToggleHabit={store.toggleHabit}
              onToggleAIMilestone={store.toggleAIMilestone}
              onSetAINote={store.setAINote}
              onSetDailyNote={store.setDailyNote}
            />
          )}

          {store.activeRoute === 'monthly' && (
            <MonthlyAnalyticsPage
              yearPerformance={store.yearPerformance}
              selectedMonth={store.selectedMonth}
              theme={store.state.settings.theme}
              onSelectMonth={store.setSelectedMonth}
              onOpenTracker={(y, m) => store.navigateToMonth(y, m, 'tracker')}
            />
          )}

          {store.activeRoute === 'yearly' && (
            <YearlyOverviewPage
              yearPerformance={store.yearPerformance}
              theme={store.state.settings.theme}
              onInspectMonth={(m) => {
                store.setSelectedMonth(m);
                store.setActiveRoute('monthly');
              }}
            />
          )}

          {store.activeRoute === 'settings' && (
            <SettingsPage
              state={store.state}
              selectedYear={store.selectedYear}
              hasAnyData={store.hasAnyData}
              onUpdateSettings={store.updateSettings}
              onLoadDemo={store.loadDemoData}
              onResetData={store.resetAllData}
              onImportState={store.importState}
              onToast={store.showToast}
            />
          )}

          {store.activeRoute === 'help' && <HelpPage />}
        </main>
      </div>

      {/* Transient toast notification */}
      {store.toast && (
        <div
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm bg-white dark:bg-[#24305E] border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB]"
          role="status"
          aria-live="polite"
        >
          {store.toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#1E8A75] dark:text-[#F8E9A1] shrink-0" />
          ) : store.toast.tone === 'error' ? (
            <XCircle className="w-4 h-4 text-[#C84242] dark:text-[#F76C6C] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#374785] dark:text-[#A8D0E6] shrink-0" />
          )}
          <span className="flex-1">{store.toast.message}</span>
          <button
            type="button"
            onClick={store.dismissToast}
            className="p-1 text-[#374785] dark:text-[#A8D0E6] hover:opacity-75"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
