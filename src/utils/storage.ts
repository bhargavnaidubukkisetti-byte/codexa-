import { TrackerSettings, TrackerState } from '../types/tracker';
import {
  DEFAULT_SETTINGS,
  HABITS,
  STORAGE_VERSION,
  createEmptyTrackerState,
} from '../config/habits';
import { getDaysInMonth, toDateKey, toMonthKey } from './dateUtils';

export const STORAGE_KEY = 'year_of_execution_2027_v1';

/**
 * Storage adapter interface kept cleanly decoupled so a future Firebase
 * Firestore + Auth cloud sync provider can replace localStorage seamlessly.
 */
export interface TrackerStorageAdapter {
  load(): TrackerState;
  save(state: TrackerState): void;
  clear(): void;
}

function sanitizeState(raw: unknown): TrackerState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyTrackerState();
  }
  const obj = raw as Partial<TrackerState>;
  const entries =
    obj.entries && typeof obj.entries === 'object' ? obj.entries : {};
  const notes =
    obj.notes && typeof obj.notes === 'object' ? obj.notes : {};
  const aiMilestones =
    obj.aiMilestones && typeof obj.aiMilestones === 'object'
      ? obj.aiMilestones
      : {};
  const aiNotes =
    obj.aiNotes && typeof obj.aiNotes === 'object' ? obj.aiNotes : {};

  const incomingSettings: Partial<TrackerSettings> =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Partial<TrackerSettings>)
      : {};

  return {
    version: STORAGE_VERSION,
    entries,
    notes,
    aiMilestones,
    aiNotes,
    settings: {
      theme:
        incomingSettings.theme === 'light' || incomingSettings.theme === 'dark'
          ? incomingSettings.theme
          : DEFAULT_SETTINGS.theme,
      groomingWeeklyTarget:
        typeof incomingSettings.groomingWeeklyTarget === 'number' &&
        incomingSettings.groomingWeeklyTarget >= 0 &&
        incomingSettings.groomingWeeklyTarget <= 7
          ? Math.round(incomingSettings.groomingWeeklyTarget)
          : DEFAULT_SETTINGS.groomingWeeklyTarget,
      matiksUrl:
        typeof incomingSettings.matiksUrl === 'string' &&
        /^https?:\/\//i.test(incomingSettings.matiksUrl.trim())
          ? incomingSettings.matiksUrl.trim()
          : DEFAULT_SETTINGS.matiksUrl,
      userName:
        typeof incomingSettings.userName === 'string'
          ? incomingSettings.userName.slice(0, 60)
          : '',
      isDemoData: Boolean(incomingSettings.isDemoData),
    },
    updatedAt:
      typeof obj.updatedAt === 'string'
        ? obj.updatedAt
        : new Date().toISOString(),
  };
}

export const localStorageAdapter: TrackerStorageAdapter = {
  load(): TrackerState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createEmptyTrackerState();
      }
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch {
      return createEmptyTrackerState();
    }
  },

  save(state: TrackerState): void {
    try {
      const payload: TrackerState = {
        ...state,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota exceeded or unavailable; ignore gracefully in adapter.
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  },
};

/** Trigger a browser download safely without window.open. */
function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Export complete backup as formatted JSON. */
export function exportStateAsJSON(state: TrackerState, year: number): void {
  const payload = JSON.stringify(
    {
      application: '2027 — The Year of Execution',
      exportedAt: new Date().toISOString(),
      ...state,
    },
    null,
    2
  );
  triggerDownload(
    `2027-execution-backup-${year}.json`,
    payload,
    'application/json;charset=utf-8'
  );
}

/** Validate and parse an imported JSON backup string. */
export function parseImportedJSON(jsonText: string): {
  state?: TrackerState;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Invalid backup file: expected a JSON object.' };
    }
    if (!('entries' in parsed) && !('aiMilestones' in parsed)) {
      return {
        error: 'This JSON file does not contain tracker habit entries.',
      };
    }
    return { state: sanitizeState(parsed) };
  } catch {
    return { error: 'Could not read backup file. Please select a valid JSON file.' };
  }
}

/** Escape a CSV cell value safely. */
function csvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Export a clean daily tracking CSV for a selected year (compatible with Excel). */
export function exportYearAsCSV(state: TrackerState, year: number): void {
  const headers = [
    'Date',
    'Month',
    ...HABITS.map((h) => h.shortName),
    'AI Monthly Milestone',
    'Daily Note',
  ];

  const rows: string[] = [headers.map(csvCell).join(',')];

  for (let m = 0; m < 12; m++) {
    const days = getDaysInMonth(year, m);
    const mKey = toMonthKey(year, m);
    const monthMilestone = state.aiMilestones[mKey] ? 1 : 0;

    for (let d = 1; d <= days; d++) {
      const dk = toDateKey(year, m, d);
      const dayEntries = state.entries[dk] || {};
      const values = HABITS.map((h) => (dayEntries[h.id] ? 1 : 0));
      const note = state.notes[dk] || '';
      rows.push(
        [dk, mKey, ...values, monthMilestone, note].map(csvCell).join(',')
      );
    }
  }

  triggerDownload(
    `2027-execution-tracker-${year}.csv`,
    rows.join('\r\n'),
    'text/csv;charset=utf-8'
  );
}
