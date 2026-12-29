import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, LockOpen } from 'lucide-react';
import type { ClassPlanItem, MonthlyRoutine, SpellingBeeWord } from '../types';
import {
  COORDINATOR_LINKS,
  COORDINATOR_SUPERVISION_CHECKLIST,
  EXAM_TRAINING_RESULTS,
  MASLOW_WEEKLY_GRID,
  type WeeklyCellData,
} from '../data/maslowCurriculum';
import { speakUK, stopSpeakingUK } from '../data/wordDictionary';
import { NordicRibbonOverlay } from './FestiveChrome';
import {
  computeWordStats,
  ExamTrainingModal,
  FolderLinkPill,
  PlanningModal,
  ScheduleModal,
  SpellingAnalyticsModal,
  SupervisionChecklistModal,
  type ExamScoreRow,
} from './coordinator/CoordinatorModals';
import {
  fetchNotionSpellingResults,
  loadLeaderboard,
  loadRawLeaderboardRuns,
  sortLeaderboard,
  syncClassStatusToNotion,
  type LeaderboardEntry,
} from './spelling-bee/storage';

interface CoordinatorTabProps {
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  routines?: MonthlyRoutine[];
  maslowWords: SpellingBeeWord[];
  notionBridgeUrl?: string;
  onToggleWordActive?: (wordId: string, nextActive: boolean) => Promise<void>;
  onRefreshPlanning?: () => Promise<boolean>;
  onRefreshRoutines?: () => Promise<boolean>;
  onOpenSchedule?: () => void;
}

type LiveMode = 'teaching' | 'free' | 'off';

interface LiveStatusState {
  mode: LiveMode;
  badge: string;
  timeLabel: string;
  title: string;
  subtitle: string;
  activeCellKey: string | null;
}

const DAY_NAMES: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
};

const CHECKLIST_STORAGE_KEY = 'maslow_coord_checklist_v1';
const PLAN_STATUS_STORAGE_KEY = 'maslow_coord_plan_status_v1';

function loadChecklistState(): Record<string, boolean> {
  const defaults: Record<string, boolean> = {};
  for (const item of COORDINATOR_SUPERVISION_CHECKLIST) {
    defaults[item.id] = Boolean(item.defaultDone);
  }
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Record<string, boolean>) };
  } catch {
    return defaults;
  }
}

function loadPlanStatusOverrides(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PLAN_STATUS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function detectLiveScheduleStatus(): LiveStatusState {
  const now = new Date();
  const day = now.getDay(); // 1=Mon .. 5=Fri
  const mins = now.getHours() * 60 + now.getMinutes();

  if (day >= 1 && day <= 5) {
    for (const row of MASLOW_WEEKLY_GRID) {
      if (mins >= row.startMin && mins < row.endMin) {
        if (row.kind === 'break') {
          return {
            mode: 'free',
            badge: 'Free Period',
            timeLabel: `${DAY_NAMES[day]} · ${row.time}`,
            title: row.label,
            subtitle:
              row.label === 'Recess'
                ? 'Scheduled school recess between classes.'
                : 'Short active break between class periods.',
            activeCellKey: null,
          };
        }

        const cell = row.cells.find((c) => c.day === day);
        if (cell) {
          const timeLabel = `${DAY_NAMES[day]} · ${row.time}`;
          const cellKey = `${cell.day}-${row.block}`;
          if (cell.subject === 'free') {
            const isNoClasses = cell.label.toLowerCase().includes('no classes');
            return {
              mode: isNoClasses ? 'off' : 'free',
              badge: isNoClasses ? 'Out of Service' : 'Free Period',
              timeLabel,
              title: isNoClasses ? 'No Classes' : cell.label,
              subtitle: 'Detected automatically from the live clock.',
              activeCellKey: cellKey,
            };
          }
          return {
            mode: 'teaching',
            badge: 'Teaching',
            timeLabel,
            title: cell.label,
            subtitle: 'Live class detected automatically from the current time.',
            activeCellKey: cellKey,
          };
        }
      }
    }
  }

  return {
    mode: 'off',
    badge: 'Out of Service',
    timeLabel: 'School Hours: 07:30 – 13:30',
    title: 'Out of Service',
    subtitle: 'Open the full schedule popup to inspect or simulate any class period.',
    activeCellKey: null,
  };
}

export function CoordinatorTab({
  classPlans,
  routine,
  routines,
  maslowWords,
  notionBridgeUrl,
  onToggleWordActive,
  onRefreshPlanning,
  onRefreshRoutines,
}: CoordinatorTabProps) {
  // Passcode Gate
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState(false);

  // Live Status Card state
  const [liveStatus, setLiveStatus] = useState<LiveStatusState>(() => detectLiveScheduleStatus());

  // 4 Stitch Popups
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [planningModalOpen, setPlanningModalOpen] = useState(false);
  const [studentsModalOpen, setStudentsModalOpen] = useState(false);
  const [analyticsInitialTab, setAnalyticsInitialTab] = useState<'students' | 'words'>('students');
  const [checklistModalOpen, setChecklistModalOpen] = useState(false);
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [togglingWordId, setTogglingWordId] = useState<string | null>(null);

  // Tongue Twister playback state
  const [twisterPlaying, setTwisterPlaying] = useState(false);

  // Checklist & Planning Overrides
  const [checklist, setChecklist] = useState<Record<string, boolean>>(loadChecklistState);
  const [statusOverrides, setStatusOverrides] =
    useState<Record<string, string>>(loadPlanStatusOverrides);

  // Live Spelling Bee Results from Notion
  const [spellingProgress, setSpellingProgress] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );
  const [rawSpellingRuns, setRawSpellingRuns] = useState<LeaderboardEntry[]>(() =>
    loadRawLeaderboardRuns()
  );

  // Monthly Routine Archive (December – July)
  const archive = useMemo<MonthlyRoutine[]>(() => {
    if (Array.isArray(routines) && routines.length > 0) return routines;
    return routine ? [routine] : [];
  }, [routines, routine]);

  const defaultMonthKey = useMemo(() => {
    const active =
      archive.find((r) => r.isCurrent) ||
      archive.find((r) => Boolean(r.cancion?.trim() || r.tongueTwister?.trim())) ||
      archive[0];
    return active?.id || active?.mes || '';
  }, [archive]);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(defaultMonthKey);
  const [userPickedMonth, setUserPickedMonth] = useState(false);

  useEffect(() => {
    if (!userPickedMonth && defaultMonthKey) {
      setSelectedMonthKey(defaultMonthKey);
    }
  }, [defaultMonthKey, userPickedMonth]);

  const selectedRoutine = useMemo<MonthlyRoutine | null>(() => {
    if (archive.length === 0) return null;
    return (
      archive.find((r) => (r.id || r.mes) === selectedMonthKey) ||
      archive.find((r) => r.isCurrent) ||
      archive[0]
    );
  }, [archive, selectedMonthKey]);

  useEffect(() => {
    if (!unlocked) return;
    setSpellingProgress(loadLeaderboard());
    setRawSpellingRuns(loadRawLeaderboardRuns());
    if (notionBridgeUrl) {
      fetchNotionSpellingResults(notionBridgeUrl).then((remote) => {
        if (remote) {
          setSpellingProgress(sortLeaderboard(remote.entries));
          setRawSpellingRuns(remote.rawEntries);
        }
      });
    }
    onRefreshPlanning?.();
    onRefreshRoutines?.();
  }, [unlocked, notionBridgeUrl, onRefreshPlanning, onRefreshRoutines]);

  // Keyboard shortcuts when unlocked: [P] toggles Academic Planning popup, [Escape] closes popups
  useEffect(() => {
    if (!unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase() || '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'p' || e.key === 'P') {
        setPlanningModalOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setScheduleModalOpen(false);
        setPlanningModalOpen(false);
        setStudentsModalOpen(false);
        setChecklistModalOpen(false);
        setExamModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlocked]);

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      stopSpeakingUK();
    };
  }, []);

  const handleSimulateCell = useCallback(
    (cell: WeeklyCellData, block: number, time: string) => {
      const timeLabel = `${DAY_NAMES[cell.day]} · ${time}`;
      const cellKey = `${cell.day}-${block}`;
      if (cell.subject === 'free') {
        const isNoClasses = cell.label.toLowerCase().includes('no classes');
        setLiveStatus({
          mode: isNoClasses ? 'off' : 'free',
          badge: isNoClasses ? 'Out of Service' : 'Free Period',
          timeLabel,
          title: isNoClasses ? 'No Classes' : cell.label,
          subtitle: 'Simulated view — click "Live Time" to return to the real-time clock.',
          activeCellKey: cellKey,
        });
      } else {
        setLiveStatus({
          mode: 'teaching',
          badge: 'Teaching',
          timeLabel,
          title: cell.label,
          subtitle: 'Simulated view — click "Live Time" to return to the real-time clock.',
          activeCellKey: cellKey,
        });
      }
      setScheduleModalOpen(false);
    },
    []
  );

  const toggleCheckItem = (id: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const cyclePlanStatus = async (row: ClassPlanItem) => {
    const current = (statusOverrides[row.id] || row.estado || '').toLowerCase();
    let nextStatus: 'Completado' | 'En progreso' | 'Sin empezar' = 'En progreso';
    if (current.includes('progreso') || current.includes('progress')) {
      nextStatus = 'Completado';
    } else if (current.includes('completado') || current.includes('completed')) {
      nextStatus = 'Sin empezar';
    }

    setStatusOverrides((prev) => {
      const updated = { ...prev, [row.id]: nextStatus };
      try {
        localStorage.setItem(PLAN_STATUS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    await syncClassStatusToNotion(notionBridgeUrl, row.id, nextStatus);
  };

  const handleSubmitPasscode = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === '12345678') {
      setLoginError(false);
      setUnlocked(true);
      setPasscode('');
    } else {
      setLoginError(true);
    }
  };

  const hasTwister = Boolean(selectedRoutine?.tongueTwister?.trim());
  const twisterQuote = hasTwister ? selectedRoutine!.tongueTwister : '';
  const hasSong = Boolean(selectedRoutine?.cancion?.trim());
  const monthNotionUrl = selectedRoutine?.notionUrl || COORDINATOR_LINKS.notionMonthlyRoutinesDb;

  const handleSelectMonth = (key: string) => {
    stopSpeakingUK();
    setTwisterPlaying(false);
    setUserPickedMonth(true);
    setSelectedMonthKey(key);
  };

  const handleToggleTwisterAudio = () => {
    if (!hasTwister) return;
    if (twisterPlaying) {
      stopSpeakingUK();
      setTwisterPlaying(false);
      return;
    }
    setTwisterPlaying(true);
    speakUK(twisterQuote.replace(/\n+/g, '. '), 0.9, () => {
      setTwisterPlaying(false);
    });
  };

  const wordStats = useMemo(
    () => computeWordStats(spellingProgress, maslowWords),
    [spellingProgress, maslowWords]
  );

  const handleToggleWord = async (wordId: string, nextActive: boolean) => {
    if (!onToggleWordActive) return;
    setTogglingWordId(wordId);
    try {
      await onToggleWordActive(wordId, nextActive);
    } finally {
      setTogglingWordId(null);
    }
  };

  const activeWordCount = useMemo(
    () => wordStats.filter((w) => w.active).length,
    [wordStats]
  );

  const mostFailedWords = useMemo(() => {
    const failed = wordStats.filter((w) => w.fails > 0);
    return (failed.length > 0 ? failed : wordStats).slice(0, 4);
  }, [wordStats]);

  const masteredWords = useMemo(() => {
    const zero = wordStats.filter((w) => w.fails === 0 && w.active);
    return zero.slice(0, 4);
  }, [wordStats]);

  const examRows: ExamScoreRow[] = useMemo(
    () =>
      EXAM_TRAINING_RESULTS.map((r) => ({
        ...r,
        overall: Math.round((r.listening + r.readingWriting + r.speaking) / 3),
      })).sort((a, b) => b.overall - a.overall),
    []
  );

  const examAverages = useMemo(() => {
    const avg = (key: 'listening' | 'readingWriting' | 'speaking') =>
      examRows.length
        ? Math.round(examRows.reduce((acc, r) => acc + r[key], 0) / examRows.length)
        : null;
    return {
      listening: avg('listening'),
      readingWriting: avg('readingWriting'),
      speaking: avg('speaking'),
    };
  }, [examRows]);

  const completedChecklistCount = COORDINATOR_SUPERVISION_CHECKLIST.filter(
    (c) => checklist[c.id]
  ).length;

  const liveImg =
    liveStatus.mode === 'teaching'
      ? { src: './images/stitch/schedule-7.png', alt: 'Teaching in progress' }
      : liveStatus.mode === 'free'
      ? { src: './images/stitch/schedule-8.png', alt: 'Free period' }
      : { src: './images/stitch/schedule-9.png', alt: 'Out of service' };

  const liveBadgeCls =
    liveStatus.mode === 'teaching'
      ? 'bg-light-primary-container text-light-on-primary-container'
      : liveStatus.mode === 'free'
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-surface-container text-light-on-surface-variant';

  // Passcode Gate — ZERO hints
  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 fade-in">
        <section className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col items-center text-center gap-6">
          <img
            src="./images/stitch/coordinator-1.png"
            alt="Coordinator Pass"
            className="comic-bw w-36 h-36 object-contain"
          />

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
            Coordinator Holiday Pass
          </h1>

          <form
            onSubmit={handleSubmitPasscode}
            className="w-full max-w-sm flex flex-col gap-4"
            noValidate
          >
            <label className="w-full">
              <span className="sr-only">Passcode</span>
              <input
                type="password"
                inputMode="numeric"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (loginError) setLoginError(false);
                }}
                placeholder="Passcode"
                autoComplete="off"
                className="w-full px-6 py-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-headline text-xl font-bold text-center tracking-wider focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-container transition-colors"
              />
            </label>

            {loginError && (
              <p className="font-label text-sm font-bold text-light-error" role="alert">
                Incorrect passcode.
              </p>
            )}

            <button
              type="submit"
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-base font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <NordicRibbonOverlay />
              <LockOpen className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Unlock</span>
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Stitch Top Title Row + Planning [P] + Checklists + Lock */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src="./images/stitch/schedule-1.png"
            alt="Coordinator Dashboard"
            className="comic-bw w-20 h-20 object-contain shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Review 2026–2027
            </h1>
            <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
              Unidad Educativa Maslow · Live Coordinator Dashboard.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={planningModalOpen}
            onClick={() => setPlanningModalOpen(true)}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-4 pr-8 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
              menu_book
            </span>
            <span className="relative z-10">Planning</span>
            <kbd className="relative z-10 px-1.5 py-0.5 rounded-sm bg-light-background border border-light-outline-variant text-light-on-surface-variant font-label text-[11px] font-bold group-hover:bg-white/20 group-hover:text-light-on-primary group-hover:border-white/40">
              P
            </kbd>
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={checklistModalOpen}
            onClick={() => setChecklistModalOpen(true)}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-4 pr-8 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
              fact_check
            </span>
            <span className="relative z-10">
              Checklists ({completedChecklistCount}/{COORDINATOR_SUPERVISION_CHECKLIST.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setUnlocked(false)}
            aria-label="Lock Coordinator Review"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* EXACT STITCH 12-COLUMN BENTO GRID */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* ROW 1 (12 cols): Live Status + "View Full Schedule" Popup Trigger */}
        <article className="md:col-span-12 bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <img
              src={liveImg.src}
              alt={liveImg.alt}
              className="comic-bw w-28 h-28 object-contain rounded-md shrink-0"
            />
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs font-bold ${liveBadgeCls}`}
                >
                  {liveStatus.mode === 'teaching' && (
                    <span
                      className="live-dot w-2 h-2 rounded-full bg-light-primary shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{liveStatus.badge}</span>
                </span>
                <span className="font-label text-sm font-bold text-light-on-surface-variant tabular-nums">
                  {liveStatus.timeLabel}
                </span>
              </div>

              <a
                href={COORDINATOR_LINKS.scheduleFolder}
                target="_blank"
                rel="noopener noreferrer"
                title="Open Horarios folder in Google Drive"
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
              >
                <span>{liveStatus.title}</span>
                <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
              </a>

              <p className="font-body text-sm text-light-on-surface-variant">
                {liveStatus.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={scheduleModalOpen}
              onClick={() => setScheduleModalOpen(true)}
              className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 pr-10 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <NordicRibbonOverlay compact />
              <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                calendar_month
              </span>
              <span className="relative z-10">View Full Schedule</span>
            </button>

            <button
              type="button"
              onClick={() => setLiveStatus(detectLiveScheduleStatus())}
              className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <NordicRibbonOverlay compact />
              <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                schedule
              </span>
              <span className="relative z-10">Live Time</span>
            </button>
          </div>
        </article>

        {/* ROW 2 ARCHIVE BAR (12 cols): Monthly Song & Tongue Twister Selector (Dec–Jul) */}
        {archive.length > 0 && (
          <div className="md:col-span-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-5 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                calendar_month
              </span>
              <span className="font-label text-sm font-bold text-light-on-surface">
                Monthly Routine Archive
              </span>
              <FolderLinkPill href={COORDINATOR_LINKS.notionMonthlyRoutinesDb} label="Monthly DB (Notion)" />
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant"
              role="tablist"
              aria-label="Select monthly routine"
            >
              {archive.map((item) => {
                const key = item.id || item.mes;
                const isSelected = key === (selectedRoutine?.id || selectedRoutine?.mes);
                const label = item.mes.length > 4 ? item.mes.slice(0, 3) : item.mes;
                const hasContent = Boolean(item.cancion?.trim() || item.tongueTwister?.trim());
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectMonth(key)}
                    className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : hasContent
                        ? 'text-light-on-surface hover:bg-light-surface-container'
                        : 'text-light-on-surface-variant/75 hover:text-light-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ROW 2 LEFT (6 cols): Tongue Twister of the Month + Audio Playback */}
        <article className="md:col-span-6 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    record_voice_over
                  </span>
                </div>
                <a
                  href={COORDINATOR_LINKS.tongueTwisterFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open TONGUE TWISTER folder in Google Drive"
                  className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
                >
                  <span>Tongue Twister of the Month</span>
                  <ExternalLink className="w-3.5 h-3.5 text-light-primary shrink-0" />
                </a>
              </div>
              <img
                src="./images/stitch/schedule-3.png"
                alt="Tongue Twister"
                className="comic-bw w-14 h-14 object-contain shrink-0"
              />
            </div>

            {hasTwister ? (
              <blockquote className="p-4 rounded-md bg-light-background border border-light-outline-variant font-body text-sm sm:text-base font-bold text-light-on-surface leading-relaxed whitespace-pre-line">
                {twisterQuote}
              </blockquote>
            ) : (
              <div className="p-4 rounded-md bg-light-background border border-dashed border-light-outline-variant font-body text-sm text-light-on-surface-variant">
                No tongue twister posted in Notion for {selectedRoutine?.mes || 'this month'} yet.
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="font-label text-xs font-bold text-light-secondary">
              {selectedRoutine?.mes || 'December'} · 7th Grade Fluency
            </span>
            {hasTwister ? (
              <button
                type="button"
                onClick={handleToggleTwisterAudio}
                className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
              >
                <NordicRibbonOverlay compact />
                <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                  {twisterPlaying ? 'stop_circle' : 'volume_up'}
                </span>
                <span className="relative z-10">{twisterPlaying ? 'Stop' : 'Play'}</span>
              </button>
            ) : (
              <a
                href={monthNotionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:border-light-primary hover:text-light-primary transition-colors"
              >
                <span>Edit in Notion</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </article>

        {/* ROW 2 RIGHT (6 cols): Song of the Month */}
        <article className="md:col-span-6 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    music_note
                  </span>
                </div>
                <a
                  href={COORDINATOR_LINKS.songsFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open SONGS folder in Google Drive"
                  className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
                >
                  <span>Song of the Month</span>
                  <ExternalLink className="w-3.5 h-3.5 text-light-primary shrink-0" />
                </a>
              </div>
              <img
                src="./images/stitch/schedule-4.png"
                alt="Song of the Month"
                className="comic-bw w-14 h-14 object-contain shrink-0"
              />
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-2xl font-bold text-light-on-surface">
                {hasSong
                  ? `${selectedRoutine!.cancion}${selectedRoutine?.artista ? ` — ${selectedRoutine.artista}` : ''}`
                  : `No song posted for ${selectedRoutine?.mes || 'this month'} yet`}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
                {selectedRoutine?.focus ||
                  'Monthly pronunciation, rhythm, and interactive vocabulary practice for 7th Grade.'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant">
            {selectedRoutine?.youtubeUrl ? (
              <a
                href={selectedRoutine.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-6 pr-10 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
              >
                <NordicRibbonOverlay compact />
                <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                  play_circle
                </span>
                <span className="relative z-10">Go to Song</span>
              </a>
            ) : (
              <a
                href={monthNotionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-6 pr-10 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
              >
                <NordicRibbonOverlay compact />
                <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                  edit_note
                </span>
                <span className="relative z-10">Edit Month in Notion</span>
              </a>
            )}
          </div>
        </article>

        {/* ROW 3 LEFT (6 cols): Compact Spelling Bee Report */}
        <section className="md:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <img
                src="./images/stitch/schedule-5.png"
                alt="Spelling Bee Report"
                className="comic-bw w-12 h-12 object-contain shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <a
                  href={COORDINATOR_LINKS.spellingFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open SPELLING folder in Google Drive"
                  className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
                >
                  <span>Spelling Bee · 7th Grade</span>
                  <ExternalLink className="w-3.5 h-3.5 text-light-primary shrink-0" />
                </a>
                <p className="font-body text-sm text-light-on-surface-variant tabular-nums">
                  {activeWordCount} words · {spellingProgress.length} students · Top 5
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <FolderLinkPill href={COORDINATOR_LINKS.notionSpellingResultsDb} label="Results" />
                  <FolderLinkPill href={COORDINATOR_LINKS.notionSpellingWordsDb} label="Words" />
                  <FolderLinkPill href={COORDINATOR_LINKS.notionStudentsDb} label="Students" />
                </div>
              </div>
            </div>

            {spellingProgress.length === 0 ? (
              <div className="p-5 rounded-md bg-light-background border border-light-outline-variant text-center text-sm text-light-on-surface-variant">
                No practice runs recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-2">Student</th>
                      <th className="py-2 pr-2">Words</th>
                      <th className="py-2 pr-2">Acc.</th>
                      <th className="py-2 pr-2">Streak</th>
                      <th className="py-2 text-right">Speed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                    {spellingProgress.slice(0, 5).map((entry, idx) => (
                      <tr key={entry.id}>
                        <td className="py-2 pr-2 font-label font-bold text-light-primary tabular-nums">{idx + 1}</td>
                        <td className="py-2 pr-2 font-label text-xs font-bold text-light-on-surface">
                          {entry.name}{' '}
                          <span className="text-light-on-surface-variant font-normal">({entry.course})</span>
                        </td>
                        <td className="py-2 pr-2 text-light-on-surface-variant tabular-nums">
                          {entry.correctCount}/{entry.totalWords || maslowWords.length}
                        </td>
                        <td className="py-2 pr-2 text-light-secondary font-label text-xs font-bold tabular-nums">
                          {entry.accuracy}%
                        </td>
                        <td className="py-2 pr-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold tabular-nums">
                            {entry.streak}
                          </span>
                        </td>
                        <td className="py-2 text-right text-light-on-surface tabular-nums">
                          {entry.avgTime.toFixed(1)}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Compact Words Summary */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-primary">Most Missed</span>
                {mostFailedWords.slice(0, 2).map((w) => (
                  <div
                    key={`fail-${w.num}-${w.word}`}
                    className="px-2.5 py-1.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-1"
                  >
                    <span className="font-body text-sm text-light-on-surface tabular-nums truncate">
                      #{w.num} {w.word}
                    </span>
                    <span className="font-label text-xs font-bold text-light-primary tabular-nums">{w.fails}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-secondary">0 Misses</span>
                {masteredWords.slice(0, 2).map((w) => (
                  <div
                    key={`ok-${w.num}-${w.word}`}
                    className="px-2.5 py-1.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-1"
                  >
                    <span className="font-body text-sm text-light-on-surface tabular-nums truncate">
                      #{w.num} {w.word}
                    </span>
                    <span className="font-label text-xs font-bold text-light-secondary tabular-nums">0</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={studentsModalOpen && analyticsInitialTab === 'students'}
              onClick={() => {
                setAnalyticsInitialTab('students');
                setStudentsModalOpen(true);
              }}
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-4 pr-8 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <NordicRibbonOverlay compact />
              <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                bar_chart
              </span>
              <span className="relative z-10">Students &amp; Charts</span>
            </button>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={studentsModalOpen && analyticsInitialTab === 'words'}
              onClick={() => {
                setAnalyticsInitialTab('words');
                setStudentsModalOpen(true);
              }}
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-4 pr-8 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <NordicRibbonOverlay compact />
              <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                tune
              </span>
              <span className="relative z-10">Manage Words ({activeWordCount})</span>
            </button>
          </div>
        </section>

        {/* ROW 3 RIGHT (6 cols): Compact Exam Training · A2 Flyers Report */}
        <section className="md:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3 min-w-0">
                <img
                  src="./images/stitch/class-resources-7.png"
                  alt="Exam Training"
                  className="comic-bw w-12 h-12 object-contain shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <a
                    href={COORDINATOR_LINKS.notionExamPrepDb}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open Exam Prep log in Notion"
                    className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
                  >
                    <span>Exam Training · A2 Flyers</span>
                    <ExternalLink className="w-3.5 h-3.5 text-light-primary shrink-0" />
                  </a>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Top 5 overall · 7th A &amp; 7th B
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <FolderLinkPill href={COORDINATOR_LINKS.notionExamPrepDb} label="Exam Prep Log" />
                    <FolderLinkPill href={COORDINATOR_LINKS.examsFolder} label="Exams" />
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold shrink-0">
                A2 Flyers
              </span>
            </div>

            {examRows.length === 0 ? (
              <div className="p-5 rounded-md bg-light-background border border-light-outline-variant text-center text-sm text-light-on-surface-variant">
                No mock exam scores yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-2">Student</th>
                      <th className="py-2 pr-2">Course</th>
                      <th className="py-2 text-right">Overall</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                    {examRows.slice(0, 5).map((s, idx) => (
                      <tr
                        key={`${s.name}-${s.course}`}
                        onClick={() => setExamModalOpen(true)}
                        className="cursor-pointer hover:bg-light-background transition-colors"
                      >
                        <td className="py-2 pr-2 font-label font-bold text-light-primary tabular-nums">{idx + 1}</td>
                        <td className="py-2 pr-2 font-label text-xs font-bold text-light-on-surface">{s.name}</td>
                        <td className="py-2 pr-2 text-light-on-surface-variant">{s.course}</td>
                        <td className="py-2 text-right font-label font-bold text-light-secondary tabular-nums">
                          {s.overall}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Compact A2 Flyers Skill Averages */}
            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-light-outline-variant">
              {(
                [
                  ['Listening', examAverages.listening],
                  ['R & W', examAverages.readingWriting],
                  ['Speaking', examAverages.speaking],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="px-2.5 py-2 rounded-md bg-light-background border border-light-outline-variant flex flex-col items-center text-center"
                >
                  <span className="font-label text-xs font-bold text-light-on-surface-variant">{label}</span>
                  <span className="font-label text-sm font-bold text-light-primary tabular-nums">
                    {value === null ? '—' : `${value}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={examModalOpen}
            onClick={() => setExamModalOpen(true)}
            className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-5 pr-10 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
              analytics
            </span>
            <span className="relative z-10">A2 Flyers Details &amp; Charts</span>
          </button>
        </section>
      </div>

      {/* POPUP 1: Full Weekly Schedule Modal */}
      <ScheduleModal
        open={scheduleModalOpen}
        activeCellKey={liveStatus.activeCellKey}
        onSelectCell={handleSimulateCell}
        onClose={() => setScheduleModalOpen(false)}
      />

      {/* POPUP 2: Academic Planning Modal (shortcut [P]) */}
      <PlanningModal
        open={planningModalOpen}
        classPlans={classPlans}
        statusOverrides={statusOverrides}
        onCyclePlanStatus={cyclePlanStatus}
        onRefreshPlanning={onRefreshPlanning}
        onClose={() => setPlanningModalOpen(false)}
      />

      {/* POPUP 3: Spelling Bee Students & Words Analytics Modal */}
      <SpellingAnalyticsModal
        open={studentsModalOpen}
        initialTab={analyticsInitialTab}
        entries={spellingProgress}
        rawEntries={rawSpellingRuns}
        maslowWords={maslowWords}
        wordStats={wordStats}
        totalWordCount={activeWordCount}
        togglingWordId={togglingWordId}
        onToggleWordActive={handleToggleWord}
        onClose={() => setStudentsModalOpen(false)}
      />

      {/* POPUP 4: Supervision Checklists Modal */}
      <SupervisionChecklistModal
        open={checklistModalOpen}
        checklist={checklist}
        onToggleCheck={toggleCheckItem}
        onClose={() => setChecklistModalOpen(false)}
      />

      {/* POPUP 5: Exam Training · A2 Flyers Modal */}
      <ExamTrainingModal
        open={examModalOpen}
        rows={examRows}
        onClose={() => setExamModalOpen(false)}
      />
    </div>
  );
}
