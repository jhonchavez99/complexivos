import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  FolderOpen,
  Lock,
  LockOpen,
  Music,
  Target,
} from 'lucide-react';
import type { ClassPlanItem, GradeId, MonthlyRoutine, SpellingBeeWord } from '../types';
import {
  COORDINATOR_LINKS,
  COORDINATOR_SUPERVISION_CHECKLIST,
} from '../data/maslowCurriculum';
import { courseBelongsToGrade, formatCourseLabel } from '../utils/format';
import { WhiteBowIcon } from './FestiveChrome';
import { WeeklyScheduleTable } from './WeeklyScheduleTable';
import {
  fetchNotionSpellingResults,
  loadLeaderboard,
  sortLeaderboard,
  syncClassStatusToNotion,
  type LeaderboardEntry,
} from './spelling-bee/storage';

interface CoordinatorTabProps {
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  maslowWords: SpellingBeeWord[];
  notionBridgeUrl?: string;
  onOpenSpellingTrainer: () => void;
  onOpenSchedule: () => void;
}

type MonthKey = 'oct' | 'nov' | 'dec';
type GradeFilter = 'all' | GradeId;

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

function FolderLinkPill({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-background border border-light-outline-variant text-[11px] font-bold text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
    >
      <FolderOpen className="w-3 h-3 text-light-primary shrink-0" />
      <span>{label}</span>
      <ExternalLink className="w-2.5 h-2.5 opacity-75 shrink-0" />
    </a>
  );
}

export function CoordinatorTab({
  classPlans,
  routine,
  maslowWords,
  notionBridgeUrl,
  onOpenSpellingTrainer,
  onOpenSchedule,
}: CoordinatorTabProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [activeMonth, setActiveMonth] = useState<MonthKey>('dec');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [songApproved, setSongApproved] = useState(false);
  const [twisterApproved, setTwisterApproved] = useState(false);

  const [checklist, setChecklist] = useState<Record<string, boolean>>(loadChecklistState);
  const [statusOverrides, setStatusOverrides] =
    useState<Record<string, string>>(loadPlanStatusOverrides);
  const [spellingProgress, setSpellingProgress] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );

  useEffect(() => {
    if (!unlocked) return;
    setSpellingProgress(loadLeaderboard());
    if (notionBridgeUrl) {
      fetchNotionSpellingResults(notionBridgeUrl).then((remote) => {
        if (remote && remote.entries.length > 0) {
          setSpellingProgress((local) => sortLeaderboard([...local, ...remote.entries]));
        }
      });
    }
  }, [unlocked, notionBridgeUrl]);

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

  const monthRecords = useMemo(
    () => ({
      oct: {
        label: 'October',
        songTitle: 'Autumn Leaves',
        songFocus: '7th Grade — Vocabulary & rhythm',
        songStatus: 'Completed',
        songUrl: null as string | null,
        twisterQuote: '"Crisp copper crowns crackled quietly in the cool breeze."',
        twisterFocus: '7th Grade — /kr/ and /kw/ clusters',
        twisterStatus: 'Completed',
      },
      nov: {
        label: 'November',
        songTitle: 'Count On Me',
        songFocus: '7th Grade — Phrasal verbs & vowel clarity',
        songStatus: 'Completed',
        songUrl: null as string | null,
        twisterQuote: '"Three thoughtful thinkers thanked their teacher Thursday."',
        twisterFocus: '7th Grade — /θ/ vs /t/',
        twisterStatus: 'Completed',
      },
      dec: {
        label: routine?.mes || 'December',
        songTitle: routine?.cancion
          ? `${routine.cancion}${routine.artista ? ` — ${routine.artista}` : ''}`
          : 'Snowman — Sia',
        songFocus: '7th Grade — Interactive vocabulary & contractions',
        songStatus: 'Active',
        songUrl: routine?.youtubeUrl || null,
        twisterQuote: routine?.tongueTwister
          ? `"${routine.tongueTwister}"`
          : '"She sells seashells by the seashore."',
        twisterFocus: '7th Grade — /s/ and /ʃ/ sounds',
        twisterStatus: 'Active',
      },
    }),
    [routine]
  );

  const currentMonth = monthRecords[activeMonth];

  const filteredPlans = useMemo(() => {
    if (gradeFilter === 'all') return classPlans;
    return classPlans.filter((p) => courseBelongsToGrade(p.curso, gradeFilter));
  }, [classPlans, gradeFilter]);

  const monthlyItems = COORDINATOR_SUPERVISION_CHECKLIST.filter((c) => c.period === 'monthly');
  const termItems = COORDINATOR_SUPERVISION_CHECKLIST.filter((c) => c.period === 'term');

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

  const getStatusBadge = (estado: string) => {
    const lower = estado.toLowerCase();
    if (lower.includes('completado') || lower.includes('completed')) {
      return {
        label: 'Completed',
        className: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (lower.includes('progreso') || lower.includes('progress')) {
      return {
        label: 'In Progress',
        className: 'bg-light-primary-container text-light-on-primary-container',
      };
    }
    return {
      label: 'Not Started',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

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
              <span
                className="nordic-ribbon pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                <span className="absolute top-0 bottom-0 right-6 w-2 bg-light-surface-container-lowest" />
                <span className="absolute top-1/2 -translate-y-1/2 right-0 w-10 h-1.5 bg-light-surface-container-lowest" />
              </span>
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
      {/* Header */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src="./images/stitch/coordinator-2.png"
            alt="Coordinator Review"
            className="comic-bw w-20 h-20 object-contain shrink-0"
          />
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Review
            </h1>
            <p className="text-xs font-bold text-light-on-surface-variant mt-0.5">
              English Department · Click any section title to open its designated Drive or Notion folder.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant"
            role="group"
            aria-label="Select month"
          >
            {(
              [
                ['oct', 'Oct'],
                ['nov', 'Nov'],
                ['dec', 'Dec'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMonth(key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-sm font-bold transition-colors ${
                  activeMonth === key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setUnlocked(false)}
            aria-label="Lock"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 1. Monthly & Term Supervision Checklists (with Folder Hyperlinks) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <a
              href={COORDINATOR_LINKS.monthlyPlanningFolder}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Monthly Planning folder in Google Drive"
              className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Monthly Review Checklist</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold tabular-nums shrink-0">
              {monthlyItems.filter((i) => checklist[i.id]).length} / {monthlyItems.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <FolderLinkPill href={COORDINATOR_LINKS.monthlyPlanningFolder} label="Monthly Folder" />
            <FolderLinkPill href={COORDINATOR_LINKS.notionSupervisionDb} label="Notion Audit" />
          </div>

          <div className="space-y-2">
            {monthlyItems.map((item) => {
              const checked = Boolean(checklist[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheckItem(item.id)}
                  className="w-full p-3 rounded-md bg-light-background border border-light-outline-variant hover:border-light-primary text-left flex items-start gap-2.5 transition-colors"
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold ${
                        checked ? 'text-light-secondary' : 'text-light-on-surface'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-light-on-surface-variant">{item.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </article>

        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <a
              href={COORDINATOR_LINKS.pudsFolder}
              target="_blank"
              rel="noopener noreferrer"
              title="Open PUDs folder in Google Drive"
              className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Term Supervision Checklist</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold tabular-nums shrink-0">
              {termItems.filter((i) => checklist[i.id]).length} / {termItems.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <FolderLinkPill href={COORDINATOR_LINKS.pudsFolder} label="PUDs Folder" />
            <FolderLinkPill href={COORDINATOR_LINKS.topicsFolder} label="Topics (Temarios)" />
            <FolderLinkPill href={COORDINATOR_LINKS.fifthSixthExamsFolder} label="Exams Folder" />
          </div>

          <div className="space-y-2">
            {termItems.map((item) => {
              const checked = Boolean(checklist[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheckItem(item.id)}
                  className="w-full p-3 rounded-md bg-light-background border border-light-outline-variant hover:border-light-primary text-left flex items-start gap-2.5 transition-colors"
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold ${
                        checked ? 'text-light-secondary' : 'text-light-on-surface'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-light-on-surface-variant">{item.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </article>
      </section>

      {/* 2. 7th Grade Song & Tongue Twister (with Drive Folder Hyperlinks) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <a
                  href={COORDINATOR_LINKS.songsFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open SONGS folder in Google Drive"
                  className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
                >
                  <span>Song of the Month</span>
                  <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
                </a>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold shrink-0">
                {currentMonth.label}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-xl font-bold text-light-on-surface">
                {currentMonth.songTitle}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
                {currentMonth.songFocus}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {currentMonth.songUrl && (
                  <a
                    href={currentMonth.songUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-light-primary hover:underline"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <a
                  href={COORDINATOR_LINKS.songsFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-light-secondary hover:underline"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Songs Folder</span>
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="font-label text-sm font-bold text-light-secondary">
              {currentMonth.songStatus}
            </span>
            <button
              type="button"
              onClick={() => setSongApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-label text-sm font-bold transition-colors ${
                songApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{songApproved ? 'Approved' : 'Approve'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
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
                  <span>Tongue Twister</span>
                  <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
                </a>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold shrink-0">
                {currentMonth.label}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-lg font-bold text-light-on-surface leading-snug">
                {currentMonth.twisterQuote}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
                {currentMonth.twisterFocus}
              </p>
              <div className="pt-1">
                <a
                  href={COORDINATOR_LINKS.tongueTwisterFolder}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-light-secondary hover:underline"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Tongue Twister Folder</span>
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="font-label text-sm font-bold text-light-on-surface-variant">
              {currentMonth.twisterStatus}
            </span>
            <button
              type="button"
              onClick={() => setTwisterApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-label text-sm font-bold transition-colors ${
                twisterApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{twisterApproved ? 'Approved' : 'Approve'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>
      </section>

      {/* 3. Planning & Weekly Tracking (with Direct Drive & Notion Links) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <a
              href={COORDINATOR_LINKS.notionClassPlanningDb}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Class Planning & Progress in Notion"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Planning &amp; Weekly Tracking</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="text-xs font-bold text-light-on-surface-variant">
              Click any status pill to update progress, or open a subject folder below:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <FolderLinkPill href={COORDINATOR_LINKS.seventhEnglishFolder} label="7th English" />
              <FolderLinkPill href={COORDINATOR_LINKS.fifthSixthPlansFolder} label="5th–6th Plans" />
              <FolderLinkPill href={COORDINATOR_LINKS.scienceFolder} label="Science 26–27" />
              <FolderLinkPill href={COORDINATOR_LINKS.socialFolder} label="Social 26–27" />
              <FolderLinkPill href={COORDINATOR_LINKS.gradesFolder} label="Grades" />
            </div>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant self-start sm:self-auto"
            role="group"
            aria-label="Filter planning by grade"
          >
            {(
              [
                ['all', 'All'],
                ['5th', '5th'],
                ['6th', '6th'],
                ['7th', '7th'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGradeFilter(key)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                  gradeFilter === key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                <th className="py-3 pr-4">Course</th>
                <th className="py-3 pr-4">Subject</th>
                <th className="py-3 pr-4">Unit</th>
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-sm">
              {filteredPlans.map((row) => {
                const effectiveStatus = statusOverrides[row.id] || row.estado;
                const badge = getStatusBadge(effectiveStatus);
                return (
                  <tr key={row.id}>
                    <td className="py-3.5 pr-4 font-bold text-light-on-surface whitespace-nowrap">
                      {formatCourseLabel(row.curso)}
                    </td>
                    <td className="py-3.5 pr-4 text-light-on-surface whitespace-nowrap">
                      {row.materia}
                    </td>
                    <td className="py-3.5 pr-4 text-light-on-surface-variant">{row.tema}</td>
                    <td className="py-3.5 pr-4 text-light-on-surface-variant whitespace-nowrap">
                      {row.libro || '—'}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => cyclePlanStatus(row)}
                        title="Click to cycle status"
                        className={`inline-flex px-3 py-1 rounded-full font-label text-xs font-bold transition-opacity hover:opacity-80 ${badge.className}`}
                      >
                        {badge.label}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Spelling Bee Progress & Official 76-Word List (with Drive & Notion Links) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <a
              href={COORDINATOR_LINKS.spellingFolder}
              target="_blank"
              rel="noopener noreferrer"
              title="Open SPELLING folder in Google Drive"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Spelling Bee — Maslow (7th Grade)</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="font-body text-sm text-light-on-surface-variant">
              {maslowWords.length} active words · {spellingProgress.length} recorded student runs
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <FolderLinkPill href={COORDINATOR_LINKS.spellingFolder} label="Spelling Folder" />
              <FolderLinkPill href={COORDINATOR_LINKS.notionStudentsDb} label="Students DB (Notion)" />
              <FolderLinkPill href={COORDINATOR_LINKS.notionSpellingResultsDb} label="Results DB (Notion)" />
              <FolderLinkPill href={COORDINATOR_LINKS.notionSpellingWordsDb} label="Word List (Notion)" />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSpellingTrainer}
            className="group gift-btn relative inline-flex items-center justify-center gap-2 px-6 pr-10 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold transition-colors hover:opacity-95 shrink-0"
          >
            <span>Open Spelling Trainer</span>
            <WhiteBowIcon className="absolute right-3 w-5 h-5" />
          </button>
        </div>

        {/* Recorded Student Spelling Bee Progress */}
        {spellingProgress.length > 0 && (
          <div className="space-y-2.5">
            <a
              href={COORDINATOR_LINKS.notionSpellingResultsDb}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-light-on-surface-variant hover:text-light-primary hover:underline"
            >
              <span>Recent Spelling Bee Runs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {spellingProgress.slice(0, 8).map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-headline text-sm font-bold text-light-on-surface truncate">
                      {entry.name}{' '}
                      <span className="text-xs text-light-primary font-bold">
                        ({entry.course})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-bold text-light-on-surface-variant mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Target className="w-3 h-3 text-light-secondary" />
                        {entry.accuracy}%
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-light-tertiary" />
                        {entry.avgTime.toFixed(1)}s
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold shrink-0">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{entry.streak}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {maslowWords.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
            {maslowWords.map((w) => (
              <div
                key={w.id}
                className="px-3.5 py-2.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-1.5"
              >
                <span className="font-label text-sm font-bold text-light-on-surface truncate">
                  {w.palabra}
                </span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-secondary shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Weekly Class Timetable Grid (with Horarios Drive Link + Live Schedule View Button) */}
      <section className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <a
              href={COORDINATOR_LINKS.scheduleFolder}
              target="_blank"
              rel="noopener noreferrer"
              title="Open HORARIOS folder in Google Drive"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <Calendar className="w-5 h-5 text-light-primary shrink-0" />
              <span>Weekly Class Schedule (Mon – Fri)</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="text-xs font-bold text-light-on-surface-variant">
              Unidad Educativa Maslow · 5th A, 6th A/B &amp; 7th A/B (07:30 – 13:30)
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSchedule}
            className="btn-action text-xs sm:text-sm shrink-0"
          >
            <Clock className="w-4 h-4 text-light-primary" />
            <span>Open Live Schedule</span>
          </button>
        </div>

        <WeeklyScheduleTable showSubjectFilters compact />
      </section>
    </div>
  );
}
