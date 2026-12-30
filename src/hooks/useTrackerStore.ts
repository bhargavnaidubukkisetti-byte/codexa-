import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  NavRoute,
  ThemeMode,
  TrackerSettings,
  TrackerState,
} from '../types/tracker';
import {
  createEmptyTrackerState,
  generateDemoData,
} from '../config/habits';
import {
  DEFAULT_TRACKER_YEAR,
  getTodayKey,
  parseDateKey,
  toMonthKey,
} from '../utils/dateUtils';
import {
  calculateYearPerformance,
} from '../utils/scoring';
import { localStorageAdapter } from '../utils/storage';

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

export function useTrackerStore() {
  const [state, setState] = useState<TrackerState>(() =>
    localStorageAdapter.load()
  );
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');

  const todayKey = useMemo(() => getTodayKey(), []);
  const todayDate = useMemo(() => parseDateKey(todayKey), [todayKey]);

  // Default to 2027 as specified ("Current year: 2027"), and open January (or current month if real year is 2027)
  const [selectedYear, setSelectedYear] = useState<number>(DEFAULT_TRACKER_YEAR);
  const [selectedMonth, setSelectedMonth] = useState<number>(() =>
    todayDate.getFullYear() === DEFAULT_TRACKER_YEAR ? todayDate.getMonth() : 0
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
    },
    []
  );

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist to localStorage on every state update
  useEffect(() => {
    localStorageAdapter.save(state);
  }, [state]);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const yearPerformance = useMemo(
    () =>
      calculateYearPerformance(
        selectedYear,
        state.entries,
        state.notes,
        state.aiMilestones,
        state.settings,
        todayKey
      ),
    [
      selectedYear,
      state.entries,
      state.notes,
      state.aiMilestones,
      state.settings,
      todayKey,
    ]
  );

  const monthPerformance = yearPerformance.months[selectedMonth];

  const toggleHabit = useCallback((dateKey: string, habitId: string) => {
    setState((prev) => {
      const dayRecord = { ...(prev.entries[dateKey] || {}) };
      const nextEntries = { ...prev.entries };

      if (dayRecord[habitId]) {
        delete dayRecord[habitId];
        if (Object.keys(dayRecord).length === 0) {
          delete nextEntries[dateKey];
        } else {
          nextEntries[dateKey] = dayRecord;
        }
      } else {
        dayRecord[habitId] = true;
        nextEntries[dateKey] = dayRecord;
      }

      return {
        ...prev,
        entries: nextEntries,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const toggleAIMilestone = useCallback((year: number, month: number) => {
    const mKey = toMonthKey(year, month);
    setState((prev) => {
      const nextMilestones = { ...prev.aiMilestones };
      const willEnable = !nextMilestones[mKey];
      if (willEnable) {
        nextMilestones[mKey] = true;
      } else {
        delete nextMilestones[mKey];
      }
      return {
        ...prev,
        aiMilestones: nextMilestones,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setAINote = useCallback((year: number, month: number, note: string) => {
    const mKey = toMonthKey(year, month);
    setState((prev) => {
      const nextNotes = { ...prev.aiNotes };
      if (note.trim()) {
        nextNotes[mKey] = note;
      } else {
        delete nextNotes[mKey];
      }
      return {
        ...prev,
        aiNotes: nextNotes,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setDailyNote = useCallback((dateKey: string, note: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (note.trim()) {
        nextNotes[dateKey] = note;
      } else {
        delete nextNotes[dateKey];
      }
      return {
        ...prev,
        notes: nextNotes,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<TrackerSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const nextTheme: ThemeMode =
        prev.settings.theme === 'dark' ? 'light' : 'dark';
      return {
        ...prev,
        settings: {
          ...prev.settings,
          theme: nextTheme,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const loadDemoData = useCallback(() => {
    setState((prev) => generateDemoData(prev.settings.theme));
    setSelectedYear(DEFAULT_TRACKER_YEAR);
    setSelectedMonth(5); // Jump to June 2027 (strong demo month with 6 months populated)
    showToast('Loaded clearly labelled 2027 demo preview data.', 'success');
  }, [showToast]);

  const resetAllData = useCallback(() => {
    setState((prev) =>
      createEmptyTrackerState({
        theme: prev.settings.theme,
        userName: prev.settings.userName,
        groomingWeeklyTarget: prev.settings.groomingWeeklyTarget,
        matiksUrl: prev.settings.matiksUrl,
        isDemoData: false,
      })
    );
    showToast('All tracking data cleared. Ready for a fresh start.', 'info');
  }, [showToast]);

  const importState = useCallback(
    (incoming: TrackerState) => {
      setState({
        ...incoming,
        updatedAt: new Date().toISOString(),
      });
      showToast('Backup restored successfully.', 'success');
    },
    [showToast]
  );

  const navigateToMonth = useCallback((year: number, month: number, route: NavRoute = 'tracker') => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setActiveRoute(route);
  }, []);

  const hasAnyData = useMemo(
    () =>
      Object.keys(state.entries).length > 0 ||
      Object.keys(state.aiMilestones).length > 0,
    [state.entries, state.aiMilestones]
  );

  return {
    state,
    activeRoute,
    setActiveRoute,
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    todayKey,
    yearPerformance,
    monthPerformance,
    hasAnyData,
    toast,
    dismissToast: () => setToast(null),
    showToast,
    toggleHabit,
    toggleAIMilestone,
    setAINote,
    setDailyNote,
    updateSettings,
    toggleTheme,
    loadDemoData,
    resetAllData,
    importState,
    navigateToMonth,
  };
}
