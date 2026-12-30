import { ChangeEvent, useRef, useState } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { TrackerSettings, TrackerState } from '../../types/tracker';
import {
  exportStateAsJSON,
  exportYearAsCSV,
  parseImportedJSON,
} from '../../utils/storage';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface SettingsPageProps {
  state: TrackerState;
  selectedYear: number;
  hasAnyData: boolean;
  onUpdateSettings: (patch: Partial<TrackerSettings>) => void;
  onLoadDemo: () => void;
  onResetData: () => void;
  onImportState: (state: TrackerState) => void;
  onToast: (message: string, tone: 'info' | 'success' | 'error') => void;
}

export function SettingsPage({
  state,
  selectedYear,
  hasAnyData,
  onUpdateSettings,
  onLoadDemo,
  onResetData,
  onImportState,
  onToast,
}: SettingsPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmDemoOpen, setConfirmDemoOpen] = useState(false);
  const { settings } = state;

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseImportedJSON(text);
      if (result.error || !result.state) {
        onToast(result.error || 'Import failed.', 'error');
        return;
      }
      onImportState(result.state);
    } catch {
      onToast('Could not read the selected file.', 'error');
    }
  };

  const entryDaysCount = Object.keys(state.entries).length;
  const noteDaysCount = Object.keys(state.notes).length;
  const aiMonthsCount = Object.values(state.aiMilestones).filter(Boolean).length;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Appearance & Personalization */}
      <section className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
            Appearance &amp; Personalization
          </h2>
          <p className="text-sm text-[#374785] dark:text-[#A8D0E6] mt-0.5">
            Choose your workspace theme and personalize your dashboard greeting.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-t border-[#E3EDF4] dark:border-[#374785]">
          <div>
            <p className="text-sm font-medium text-[#24305E] dark:text-[#F4F7FB]">
              Color Theme
            </p>
            <p className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6]">
              Deep navy (#24305E) is the default; switch to airy sky light mode anytime.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EAF2F7] dark:bg-[#1D264D] border border-[#C9DCE9] dark:border-[#374785] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                settings.theme === 'dark'
                  ? 'bg-[#374785] text-[#F8E9A1] shadow-sm'
                  : 'text-[#374785] dark:text-[#A8D0E6] hover:text-[#24305E] dark:hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                settings.theme === 'light'
                  ? 'bg-white text-[#24305E] shadow-sm'
                  : 'text-[#374785] dark:text-[#A8D0E6] hover:text-[#24305E] dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-[#E3EDF4] dark:border-[#374785]">
          <label
            htmlFor="settings-name"
            className="block text-sm font-medium text-[#24305E] dark:text-[#F4F7FB]"
          >
            Display Name (optional)
          </label>
          <input
            id="settings-name"
            type="text"
            maxLength={60}
            value={settings.userName}
            onChange={(e) => onUpdateSettings({ userName: e.target.value })}
            placeholder="Used in the daily greeting on the dashboard"
            className="w-full max-w-sm h-10 px-3.5 rounded-lg text-sm bg-[#F2F7FA] dark:bg-[#1D264D] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] placeholder:text-[#6B7FA8] focus:outline-none focus:ring-2 focus:ring-[#F76C6C]"
          />
        </div>
      </section>

      {/* Scoring & Habit Configuration */}
      <section className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
            Habit &amp; Scoring Preferences
          </h2>
          <p className="text-sm text-[#374785] dark:text-[#A8D0E6] mt-0.5">
            Fine-tune optional habit settings while keeping the core 20/20/50/10 weighting intact.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-t border-[#E3EDF4] dark:border-[#374785]">
          <div className="max-w-md">
            <p className="text-sm font-medium text-[#24305E] dark:text-[#F4F7FB]">
              Grooming Weekly Target (Body)
            </p>
            <p className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6] mt-0.5 leading-relaxed">
              Defaults to Tracked Only so Body scoring preserves the explicit Fitness (3), Sleep (5), and Food (5) targets. Choose 1–7 days/week if you want Grooming included in the Body score average.
            </p>
          </div>
          <select
            value={settings.groomingWeeklyTarget}
            onChange={(e) =>
              onUpdateSettings({ groomingWeeklyTarget: Number(e.target.value) })
            }
            aria-label="Grooming weekly target"
            className="h-9 px-3 rounded-lg text-xs font-medium bg-[#F2F7FA] dark:bg-[#1D264D] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] focus:outline-none focus:ring-2 focus:ring-[#F76C6C] cursor-pointer shrink-0"
          >
            <option value={0}>Tracked only (default)</option>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? 'day' : 'days'} / week
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-[#E3EDF4] dark:border-[#374785]">
          <label
            htmlFor="settings-matiks-url"
            className="block text-sm font-medium text-[#24305E] dark:text-[#F4F7FB]"
          >
            Attention — Matiks Link
          </label>
          <input
            id="settings-matiks-url"
            type="url"
            value={settings.matiksUrl}
            onChange={(e) => onUpdateSettings({ matiksUrl: e.target.value })}
            placeholder="https://matiks.in"
            className="w-full max-w-md h-10 px-3.5 rounded-lg text-sm bg-[#F2F7FA] dark:bg-[#1D264D] border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] placeholder:text-[#6B7FA8] focus:outline-none focus:ring-2 focus:ring-[#F76C6C]"
          />
          <p className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6]">
            Quick launch link shown beside “Attention - Matiks” in the Daily Tracker.
          </p>
        </div>
      </section>

      {/* Data Backup, Export & Import */}
      <section className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
            Data Backup &amp; Export
          </h2>
          <p className="text-sm text-[#374785] dark:text-[#A8D0E6] mt-0.5">
            Download full JSON backups, export {selectedYear} entries to CSV for Excel, or restore from a saved file.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              exportStateAsJSON(state, selectedYear);
              onToast('JSON backup downloaded.', 'success');
            }}
            className="h-10 px-4 rounded-lg text-xs font-semibold border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-lg text-xs font-semibold border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportYearAsCSV(state, selectedYear);
              onToast(`${selectedYear} CSV exported.`, 'success');
            }}
            className="h-10 px-4 rounded-lg text-xs font-semibold border border-[#C9DCE9] dark:border-[#374785] text-[#24305E] dark:text-[#F4F7FB] hover:bg-[#EAF2F7] dark:hover:bg-[#374785]/60 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export {selectedYear} CSV</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImportFile}
        />

        <div className="pt-4 border-t border-[#E3EDF4] dark:border-[#374785] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (hasAnyData && !settings.isDemoData) {
                setConfirmDemoOpen(true);
              } else {
                onLoadDemo();
              }
            }}
            className="h-9 px-4 rounded-lg text-xs font-semibold border border-[#D6B948] dark:border-[#F8E9A1]/60 text-[#735B09] dark:text-[#F8E9A1] hover:bg-[#F8E9A1]/30 dark:hover:bg-[#F8E9A1]/15 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Load 2027 Demo Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="h-9 px-4 rounded-lg text-xs font-semibold bg-[#F76C6C]/15 text-[#B93838] dark:text-[#F76C6C] hover:bg-[#F76C6C] hover:text-[#1A2347] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset All Data</span>
          </button>
        </div>
      </section>

      {/* Storage & Application Information */}
      <section className="rounded-2xl bg-white dark:bg-[#24305E] border border-[#C9DCE9] dark:border-[#374785] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 text-[#F76C6C] dark:text-[#A8D0E6]" />
          <h2 className="font-display text-lg font-semibold text-[#24305E] dark:text-white">
            Storage &amp; Application Info
          </h2>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2 border-t border-[#E3EDF4] dark:border-[#374785]">
          <div>
            <dt className="text-[#4B5E8B] dark:text-[#A8D0E6]">Active Storage</dt>
            <dd className="mt-1 font-medium text-[#24305E] dark:text-white">
              Browser Local Storage
            </dd>
          </div>
          <div>
            <dt className="text-[#4B5E8B] dark:text-[#A8D0E6]">Cloud Sync</dt>
            <dd className="mt-1 font-medium text-[#24305E] dark:text-white">
              Not connected (local only)
            </dd>
          </div>
          <div>
            <dt className="text-[#4B5E8B] dark:text-[#A8D0E6]">Records Stored</dt>
            <dd className="mt-1 font-mono tabular-nums font-medium text-[#24305E] dark:text-white">
              {entryDaysCount} days · {noteDaysCount} notes · {aiMonthsCount} AI mo
            </dd>
          </div>
        </dl>

        <p className="text-xs text-[#4B5E8B] dark:text-[#A8D0E6] leading-relaxed pt-2">
          All persistence is routed through a decoupled storage adapter so Firebase Firestore and Authentication can be connected later without changing scoring or UI logic. Export a JSON backup periodically if you clear browser data.
        </p>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset all tracking data?"
        description="This permanently removes all daily habit records, daily notes, and monthly AI milestones stored in this browser. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Reset All Data"
        destructive
        onConfirm={onResetData}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        open={confirmDemoOpen}
        title="Replace existing data with demo preview?"
        description="Loading the 2027 demo preview will overwrite your current local tracking entries. Consider exporting a JSON backup first."
        confirmLabel="Load Demo Data"
        onConfirm={onLoadDemo}
        onCancel={() => setConfirmDemoOpen(false)}
      />
    </div>
  );
}
