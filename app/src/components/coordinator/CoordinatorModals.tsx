import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Circle, ExternalLink, FolderOpen, RefreshCw, X } from 'lucide-react';
import {
  GRADE_LABELS,
  type ClassPlanItem,
  type GradeId,
  type SpellingBeeWord,
} from '../../types';
import {
  COORDINATOR_LINKS,
  COORDINATOR_SUPERVISION_CHECKLIST,
  MASLOW_ENGLISH_7TH_UNITS,
  MASLOW_SCIENCE_UNITS,
  MASLOW_SOCIAL_UNITS,
  type WeeklyCellData,
} from '../../data/maslowCurriculum';
import { courseBelongsToGrade, formatCourseLabel } from '../../utils/format';
import { WeeklyScheduleTable } from '../WeeklyScheduleTable';
import {
  filterLeaderboardByDateRange,
  formatShortRunDate,
  matchesDateWindow,
  SPELLING_MONTH_PRESETS,
  type LeaderboardEntry,
} from '../spelling-bee/storage';

export interface WordAnalyticsItem {
  id: string;
  num: number;
  word: string;
  category?: string;
  active: boolean;
  fails: number;
  attempts: number;
  accuracy: number;
}

const CHART_COLORS = [
  '#B8312F',
  '#2C5E3B',
  '#F4C430',
  '#D96B27',
  '#4A6FA5',
  '#7A4E2D',
  '#C94A4A',
  '#3D7A52',
];

/**
 * Computes real per-word miss & accuracy stats from Notion Spelling Bee runs (`wordDetails`).
 * Matches patterns like "1. cushions: X (6.5s), 2. engineer: OK (2.9s)".
 */
export function computeWordStats(
  entries: LeaderboardEntry[],
  maslowWords: SpellingBeeWord[]
): WordAnalyticsItem[] {
  const byWord = new Map<
    string,
    { id: string; num: number; word: string; category?: string; active: boolean; ok: number; fail: number }
  >();

  maslowWords.forEach((w, idx) => {
    const key = w.palabra.trim().toLowerCase();
    // Keep the first (active) entry if a duplicate exists in Notion
    if (!byWord.has(key) || (w.active !== false && byWord.get(key)?.active === false)) {
      byWord.set(key, {
        id: w.id,
        num: w.num ?? idx + 1,
        word: w.palabra,
        category: w.categoria,
        active: w.active !== false,
        ok: 0,
        fail: 0,
      });
    }
  });

  const detailRegex = /\d+\.\s*([^:,]+?):\s*(OK|X)\b/gi;
  for (const entry of entries) {
    if (!entry.wordDetails) continue;
    let m: RegExpExecArray | null;
    detailRegex.lastIndex = 0;
    while ((m = detailRegex.exec(entry.wordDetails)) !== null) {
      const rawWord = m[1].trim();
      const status = m[2].toUpperCase();
      const key = rawWord.toLowerCase();
      const existing = byWord.get(key);
      if (!existing) continue;
      if (status === 'OK') existing.ok += 1;
      else existing.fail += 1;
    }
  }

  return Array.from(byWord.values())
    .map((item) => {
      const attempts = item.ok + item.fail;
      return {
        id: item.id,
        num: item.num,
        word: item.word,
        category: item.category,
        active: item.active,
        fails: item.fail,
        attempts,
        accuracy: attempts > 0 ? Math.round((item.ok / attempts) * 100) : 100,
      };
    })
    .sort((a, b) => a.num - b.num);
}

export function FolderLinkPill({ href, label }: { href: string; label: string }) {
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

/* ============================================================================
 * POPUP 1: Full Weekly Schedule Modal
 * ============================================================================ */
interface ScheduleModalProps {
  open: boolean;
  activeCellKey: string | null;
  onSelectCell: (cell: WeeklyCellData, block: number, time: string) => void;
  onClose: () => void;
}

export function ScheduleModal({
  open,
  activeCellKey,
  onSelectCell,
  onClose,
}: ScheduleModalProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-schedule-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-on-surface/50 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <a
              id="coord-schedule-modal-title"
              href={COORDINATOR_LINKS.scheduleFolder}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Full Weekly Schedule</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="font-body text-sm text-light-on-surface-variant">
              Filter by subject or click any class period to simulate it live.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <WeeklyScheduleTable
          activeCellKey={activeCellKey}
          onSelectCell={onSelectCell}
          showSubjectFilters
        />
      </div>
    </div>,
    document.body
  );
}

/* ============================================================================
 * POPUP 2: Academic Planning Modal (with Term 1–3 Animated Progress Bar)
 * ============================================================================ */
type PlanSubjFilter = 'all' | 'English' | 'Science' | 'Social Studies' | 'Exam Prep';
type TermKey = 1 | 2 | 3;

interface TermStep {
  id: string;
  subj: Exclude<PlanSubjFilter, 'all'> | 'Spelling Bee';
  subjectLabel: string;
  title: string;
  state: 'Completed' | 'In Progress' | 'Pending';
  start: number;
  end: number;
  focus: string;
  evidence: string;
  notionUrl?: string;
}

const TERM_WEEKS = 10;

type RawStep = Omit<TermStep, 'start' | 'end' | 'id'>;

/** Spreads a subject's units sequentially across the 10-week term. */
function spreadWeeks(items: RawStep[], prefix: string): TermStep[] {
  const n = items.length;
  return items.map((item, idx) => {
    const start = Math.floor((idx * TERM_WEEKS) / n) + 1;
    const end = Math.floor(((idx + 1) * TERM_WEEKS) / n);
    return { ...item, id: `${prefix}-${idx}`, start, end: Math.max(start, end) };
  });
}

function stateFor(term: TermKey, idx: number): TermStep['state'] {
  if (term === 1) return 'Completed';
  if (term === 2) return idx === 0 ? 'Completed' : idx === 1 ? 'In Progress' : 'Pending';
  return 'Pending';
}

function buildTermSteps(grade: GradeId, term: TermKey): TermStep[] {
  const courseLabel = grade === '5th' ? '5th A' : `${GRADE_LABELS[grade].replace(' Grade', '')} A / B`;
  const steps: TermStep[] = [];

  // English (7th) & Exam Training
  if (grade === '7th') {
    const termEng = MASLOW_ENGLISH_7TH_UNITS.filter((_, idx) => {
      if (term === 1) return idx <= 1;
      if (term === 2) return idx >= 2 && idx <= 4;
      return idx >= 5;
    });
    steps.push(
      ...spreadWeeks(
        termEng.map((u, idx) => ({
          subj: 'English' as const,
          subjectLabel: `English (${courseLabel})`,
          title: `${u.unit}: ${u.title}`,
          state: stateFor(term, idx),
          focus: u.grammar,
          evidence: u.vocabulary,
        })),
        `eng-${term}`
      )
    );
  }

  // Science
  const sciUnits = MASLOW_SCIENCE_UNITS[grade];
  const termSci =
    grade === '7th'
      ? term === 2
        ? sciUnits
        : []
      : sciUnits.filter((_, idx) => {
          if (term === 1) return idx < 2;
          if (term === 2) return idx >= 2 && idx < 5;
          return idx >= 5;
        });
  if (termSci.length) {
    steps.push(
      ...spreadWeeks(
        termSci.map((u, idx) => ({
          subj: 'Science' as const,
          subjectLabel: `Science (${courseLabel})`,
          title: `U${u.unit}: ${u.title}`,
          state: stateFor(term, idx),
          focus: u.topics,
          evidence: u.project,
        })),
        `sci-${term}`
      )
    );
  }

  // Social Studies
  const socialUnits = MASLOW_SOCIAL_UNITS[grade].filter((u) => u.term === term);
  if (socialUnits.length) {
    steps.push(
      ...spreadWeeks(
        socialUnits.map((u, idx) => ({
          subj: 'Social Studies' as const,
          subjectLabel: `Social Studies (${courseLabel})`,
          title: `U${u.unit}: ${u.title}`,
          state: stateFor(term, idx),
          focus: u.essentialKnowledge,
          evidence: u.evidence,
        })),
        `soc-${term}`
      )
    );
  }

  if (grade === '7th') {
    const examModules: Record<TermKey, RawStep> = {
      1: {
        subj: 'Exam Prep',
        subjectLabel: 'Exam Training (7th A)',
        title: 'A2 Flyers Diagnostic & Vocabulary',
        state: 'Completed',
        focus: 'Exam format, Reading & Writing Parts 1–3, core vocabulary.',
        evidence: 'Diagnostic mock 1.',
      },
      2: {
        subj: 'Exam Prep',
        subjectLabel: 'Exam Training (7th A)',
        title: 'A2 Flyers Listening & Reading',
        state: 'In Progress',
        focus: 'Listening Parts 1–5, Reading Parts 4–6.',
        evidence: 'Weekly timed practice log.',
      },
      3: {
        subj: 'Exam Prep',
        subjectLabel: 'Exam Training (7th A)',
        title: 'Mock Speaking & 3-Picture Writing',
        state: 'Pending',
        focus: 'Speaking Parts 1–4, Writing Part 7 (20+ words).',
        evidence: 'Full timed mock exam.',
      },
    };
    steps.push({ ...examModules[term], id: `exam-${term}`, start: 1, end: TERM_WEEKS });
  }

  return steps;
}

interface PlanningModalProps {
  open: boolean;
  classPlans: ClassPlanItem[];
  statusOverrides: Record<string, string>;
  onCyclePlanStatus: (row: ClassPlanItem) => void;
  onRefreshPlanning?: () => Promise<boolean>;
  onClose: () => void;
}

export function PlanningModal({
  open,
  classPlans,
  statusOverrides,
  onCyclePlanStatus,
  onRefreshPlanning,
  onClose,
}: PlanningModalProps) {
  const [activeGrade, setActiveGrade] = useState<GradeId>('7th');
  const [activeSubj, setActiveSubj] = useState<PlanSubjFilter>('all');
  const [activeTerm, setActiveTerm] = useState<TermKey>(2);
  const [selectedGanttId, setSelectedGanttId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const filteredCurrent = useMemo(() => {
    return classPlans.filter((row) => {
      if (!courseBelongsToGrade(row.curso, activeGrade)) return false;
      if (activeSubj !== 'all' && row.materia !== activeSubj) return false;
      return true;
    });
  }, [classPlans, activeGrade, activeSubj]);

  const termSteps = useMemo(() => {
    // Prefer live Notion rows that include Term / Week fields for the selected grade & term
    const notionForGradeTerm = classPlans.filter((row) => {
      if (!courseBelongsToGrade(row.curso, activeGrade)) return false;
      if (typeof row.term !== 'number') return false;
      return row.term === activeTerm;
    });

    const raw: TermStep[] =
      notionForGradeTerm.length > 0
        ? notionForGradeTerm.map((row) => {
            const eff = (statusOverrides[row.id] || row.estado || '').toLowerCase();
            const state: TermStep['state'] =
              eff.includes('completado') || eff.includes('completed')
                ? 'Completed'
                : eff.includes('progreso') || eff.includes('progress')
                ? 'In Progress'
                : 'Pending';
            const start = Math.max(1, Math.min(TERM_WEEKS, row.startWeek || 1));
            const end = Math.max(start, Math.min(TERM_WEEKS, row.endWeek || start + 2));
            return {
              id: row.id,
              subj: (row.materia as TermStep['subj']) || 'English',
              subjectLabel: `${row.materia} (${formatCourseLabel(row.curso)})`,
              title: row.tema,
              state,
              start,
              end,
              focus: row.focus || row.libro || 'Official Curriculum',
              evidence: row.evidence || row.libro || 'Class evaluation & activities',
              notionUrl: row.notionUrl,
            };
          })
        : buildTermSteps(activeGrade, activeTerm);

    if (activeSubj === 'all') return raw;
    return raw.filter((s) => s.subj === activeSubj);
  }, [classPlans, statusOverrides, activeGrade, activeTerm, activeSubj]);

  const termPercent = useMemo(() => {
    if (termSteps.length === 0) return 0;
    const score = termSteps.reduce((acc, s) => {
      if (s.state === 'Completed') return acc + 100;
      if (s.state === 'In Progress') return acc + 50;
      return acc;
    }, 0);
    return Math.round(score / termSteps.length);
  }, [termSteps]);

  const clampedBirdLeft = Math.max(5, Math.min(95, termPercent));
  const selectedStep = termSteps.find((s) => s.id === selectedGanttId) || null;

  if (!open || typeof document === 'undefined') return null;

  const getBadge = (estado: string) => {
    const lower = estado.toLowerCase();
    if (lower.includes('completado') || lower.includes('completed')) {
      return {
        label: 'Completed',
        cls: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (lower.includes('progreso') || lower.includes('progress')) {
      return {
        label: 'In Progress',
        cls: 'bg-light-primary-container text-light-on-primary-container',
      };
    }
    return {
      label: 'Not Started',
      cls: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-planning-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-on-surface/50 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <a
              id="coord-planning-modal-title"
              href={COORDINATOR_LINKS.notionClassPlanningDb}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Academic Planning</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="font-body text-sm text-light-on-surface-variant">
              Select a grade and subject to review current units or expand term progress.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <FolderLinkPill href={COORDINATOR_LINKS.notionClassPlanningDb} label="Notion DB" />
              <FolderLinkPill href={COORDINATOR_LINKS.seventhEnglishFolder} label="7th English" />
              <FolderLinkPill href={COORDINATOR_LINKS.fifthSixthPlansFolder} label="5th–6th Plans" />
              <FolderLinkPill href={COORDINATOR_LINKS.scienceFolder} label="Science 26–27" />
              <FolderLinkPill href={COORDINATOR_LINKS.socialFolder} label="Social 26–27" />
              <FolderLinkPill href={COORDINATOR_LINKS.pudsFolder} label="PUDs" />
              <FolderLinkPill href={COORDINATOR_LINKS.topicsFolder} label="Topics" />
              <FolderLinkPill href={COORDINATOR_LINKS.gradesFolder} label="Grades" />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onRefreshPlanning && (
              <button
                type="button"
                disabled={syncing}
                onClick={async () => {
                  setSyncing(true);
                  try {
                    await onRefreshPlanning();
                  } finally {
                    setSyncing(false);
                  }
                }}
                aria-label="Sync planning from Notion"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:border-light-primary hover:text-light-primary transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing...' : 'Sync Notion'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close planning"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Grade Selector Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select grade">
            {(['5th', '6th', '7th'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setActiveGrade(g);
                  setSelectedGanttId(null);
                }}
                className={`px-5 py-2 rounded-full border font-label text-sm font-bold transition-colors ${
                  activeGrade === g
                    ? 'bg-light-primary border-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                }`}
              >
                {GRADE_LABELS[g]}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-light-background border border-light-outline-variant self-start"
          role="group"
          aria-label="Filter by subject"
        >
          {(
            [
              ['all', 'All'],
              ['English', 'English'],
              ['Science', 'Science'],
              ['Social Studies', 'Social Studies'],
              ['Exam Prep', 'Exam Training'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveSubj(key);
                setSelectedGanttId(null);
              }}
              className={`px-3.5 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                activeSubj === key
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Current Topic Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredCurrent.length === 0 ? (
            <div className="md:col-span-3 p-4 rounded-md bg-light-background border border-light-outline-variant text-center font-body text-sm text-light-on-surface-variant">
              No classes assigned for this subject in {GRADE_LABELS[activeGrade]}.
            </div>
          ) : (
            filteredCurrent.map((item) => {
              const eff = statusOverrides[item.id] || item.estado;
              const badge = getBadge(eff);
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-md bg-light-background border border-light-outline-variant flex flex-col justify-between gap-2.5"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-xs font-bold text-light-primary">
                        {item.materia} ({formatCourseLabel(item.curso)})
                      </span>
                      <button
                        type="button"
                        onClick={() => onCyclePlanStatus(item)}
                        title="Click to update status"
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] font-bold hover:opacity-80 transition-opacity shrink-0 ${badge.cls}`}
                      >
                        {badge.label}
                      </button>
                    </div>
                    <p className="font-headline text-sm font-bold text-light-on-surface leading-snug">
                      {item.tema}
                    </p>
                  </div>
                  <span className="font-body text-xs text-light-on-surface-variant">
                    {item.libro || 'Official Curriculum'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Term Gantt Planning + Progress Line with Moving Yellow Bird */}
        <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant self-start sm:self-auto"
              role="tablist"
              aria-label="Terms"
            >
              {([1, 2, 3] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setActiveTerm(t);
                    setSelectedGanttId(null);
                  }}
                  className={`px-4 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                    activeTerm === t
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Term {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-label text-xs font-bold text-light-on-surface-variant">Progress:</span>
              <span className="font-label text-sm font-bold text-light-primary tabular-nums">
                {termPercent}% completed
              </span>
            </div>
          </div>

          {/* Animated Progress Line with Little Yellow Bird Runner */}
          <div className="relative pt-11">
            <div
              className="absolute top-0 -translate-x-1/2 transition-all duration-500 ease-out pointer-events-none"
              style={{ left: `${clampedBirdLeft}%` }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 44 42" className="w-10 h-10 drop-shadow-sm" fill="none">
                <path
                  d="M18 8c-2-5 2-7 4-4 1-4 5-4 5 0 2-2 5 0 3 4"
                  stroke="#1E1B18"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="#F4C430"
                />
                <ellipse cx="22" cy="17" rx="9" ry="8" fill="#F4C430" stroke="#1E1B18" strokeWidth="2" />
                <path d="M29 15l8-2-6 5" fill="#F4C430" stroke="#1E1B18" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="24" cy="15" r="1.4" fill="#1E1B18" />
                <path d="M19 19c1.5 1.2 3.5 1.2 5 0" stroke="#1E1B18" strokeWidth="1.6" strokeLinecap="round" />
                <ellipse cx="20" cy="29" rx="6.5" ry="7" fill="#F4C430" stroke="#1E1B18" strokeWidth="2" />
                <path d="M14 27c-3 0-4 3-2 5 2 1 4 0 5-2" fill="#F4C430" stroke="#1E1B18" strokeWidth="1.8" />
                <path d="M18 36v4M22 36v4M15 40h5M20 40h5" stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="w-full h-3.5 rounded-full bg-light-surface-container-high overflow-hidden border border-light-outline-variant">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-500 ease-out"
                style={{ width: `${termPercent}%` }}
              />
            </div>
          </div>

          {/* Gantt Chart (topic name only → click for full info) */}
          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-background p-4">
            {termSteps.length === 0 ? (
              <p className="text-center py-6 font-body text-sm text-light-on-surface-variant">
                No units for this subject in Term {activeTerm}.
              </p>
            ) : (
              <div className="min-w-[600px] flex flex-col gap-1">
                <div className="grid grid-cols-12 items-center gap-2 pb-2 border-b border-light-outline-variant px-2">
                  <div className="col-span-4 font-label text-xs font-bold text-light-on-surface-variant">Topic</div>
                  <div className="col-span-8 grid grid-cols-10">
                    {Array.from({ length: TERM_WEEKS }, (_, i) => (
                      <div
                        key={i}
                        className="text-center font-label text-xs font-bold text-light-on-surface-variant tabular-nums py-1 border-l border-light-outline-variant/60"
                      >
                        W{i + 1}
                      </div>
                    ))}
                  </div>
                </div>
                {termSteps.map((step) => {
                  const leftPct = ((step.start - 1) / TERM_WEEKS) * 100;
                  const widthPct = ((step.end - step.start + 1) / TERM_WEEKS) * 100;
                  const barColor =
                    step.state === 'Completed'
                      ? 'bg-light-secondary'
                      : step.state === 'In Progress'
                      ? 'bg-light-primary'
                      : 'bg-light-outline-variant';
                  const isSelected = selectedGanttId === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setSelectedGanttId(step.id)}
                      title={step.title}
                      className={`w-full text-left grid grid-cols-12 items-center gap-2 py-2 px-2 rounded-md hover:bg-light-surface-container-lowest transition-colors ${
                        isSelected ? 'bg-light-surface-container-lowest ring-1 ring-light-primary' : ''
                      }`}
                    >
                      <span className="col-span-4 font-label text-xs font-bold text-light-on-surface truncate pr-2">
                        {step.title}
                      </span>
                      <div className="col-span-8 relative h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant/70 overflow-hidden">
                        <div
                          className={`absolute top-1 bottom-1 rounded-sm transition-all ${barColor}`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
                <div className="flex flex-wrap items-center gap-4 pt-2 px-2 font-label text-xs font-bold text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-light-secondary" /> Completed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-light-primary" /> In Progress
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-light-outline-variant" /> Pending
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Selected Topic Detail Card */}
          <div className="p-4 rounded-md bg-light-background border border-light-outline-variant flex flex-col gap-1.5">
            {selectedStep ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-xs font-bold text-light-primary">{selectedStep.subjectLabel}</span>
                    <span className="font-label text-xs font-bold text-light-on-surface-variant tabular-nums">
                      Weeks {selectedStep.start} – {selectedStep.end}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-xs font-bold ${
                      selectedStep.state === 'Completed'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : selectedStep.state === 'In Progress'
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {selectedStep.state}
                  </span>
                </div>
                <h3 className="font-headline text-base font-bold text-light-on-surface">{selectedStep.title}</h3>
                <p className="font-body text-sm text-light-on-surface-variant">
                  <strong className="text-light-on-surface">Focus:</strong> {selectedStep.focus}
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  <strong className="text-light-on-surface">
                    {selectedStep.subj === 'English' ? 'Vocabulary:' : 'Evidence:'}
                  </strong>{' '}
                  {selectedStep.evidence}
                </p>
                {selectedStep.notionUrl && (
                  <a
                    href={selectedStep.notionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-xs font-bold text-light-primary hover:underline self-start pt-0.5"
                  >
                    <span>Edit in Notion</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </>
            ) : (
              <span className="font-body text-sm text-light-on-surface-variant">
                Click any topic in the Gantt chart for details.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ============================================================================
 * POPUP 3: Spelling Bee Students & Words Analytics Modal (Bar / Pie SVG Charts)
 * ============================================================================ */
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArcSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

interface SpellingAnalyticsModalProps {
  open: boolean;
  initialTab?: 'students' | 'words';
  entries: LeaderboardEntry[];
  rawEntries?: LeaderboardEntry[];
  maslowWords?: SpellingBeeWord[];
  wordStats: WordAnalyticsItem[];
  totalWordCount: number;
  togglingWordId?: string | null;
  onToggleWordActive?: (wordId: string, nextActive: boolean) => void;
  onClose: () => void;
}

export function SpellingAnalyticsModal({
  open,
  initialTab = 'students',
  entries,
  rawEntries,
  maslowWords,
  wordStats,
  totalWordCount,
  togglingWordId,
  onToggleWordActive,
  onClose,
}: SpellingAnalyticsModalProps) {
  const [tab, setTab] = useState<'students' | 'words'>(initialTab);
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');
  const [courseFilter, setCourseFilter] = useState<'all' | '7th A' | '7th B'>('all');
  const [metric, setMetric] = useState<'accuracy' | 'streak' | 'avgTime' | 'totalWords'>('accuracy');
  const [studentSearch, setStudentSearch] = useState('');
  const [wordFilter, setWordFilter] = useState<'all' | 'most_missed' | 'most_accurate' | 'excluded'>('all');
  const [wordSearch, setWordSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [tooltipText, setTooltipText] = useState(
    'Hover or click any bar or slice to see details.'
  );

  const hasDateFilter = Boolean(fromDate || toDate);

  const activeEntries = useMemo(() => {
    if (!hasDateFilter) return entries;
    const source = rawEntries && rawEntries.length > 0 ? rawEntries : entries;
    return filterLeaderboardByDateRange(source, fromDate, toDate);
  }, [entries, rawEntries, hasDateFilter, fromDate, toDate]);

  const activeWordStats = useMemo(() => {
    if (!hasDateFilter || !maslowWords) return wordStats;
    const source = rawEntries && rawEntries.length > 0 ? rawEntries : entries;
    return computeWordStats(
      source.filter((e) => matchesDateWindow(e.timestamp, fromDate, toDate)),
      maslowWords
    );
  }, [hasDateFilter, maslowWords, wordStats, rawEntries, entries, fromDate, toDate]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return activeEntries
      .filter((s) => {
        if (courseFilter !== 'all' && s.course !== courseFilter) return false;
        if (q && !s.name.toLowerCase().includes(q) && !s.course.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (metric === 'avgTime') return a.avgTime - b.avgTime;
        return b[metric] - a[metric];
      });
  }, [activeEntries, courseFilter, metric, studentSearch]);

  const filteredWords = useMemo(() => {
    const q = wordSearch.trim().toLowerCase();
    return activeWordStats
      .filter((w) => {
        if (wordFilter === 'excluded' && w.active) return false;
        if (wordFilter === 'most_missed' && w.fails === 0) return false;
        if (wordFilter === 'most_accurate' && (w.attempts === 0 || w.fails > 0)) return false;
        if (q && !w.word.toLowerCase().includes(q) && !String(w.num).includes(q)) return false;
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (wordFilter === 'most_missed') return b.fails - a.fails || a.accuracy - b.accuracy || a.num - b.num;
        if (wordFilter === 'most_accurate') return b.accuracy - a.accuracy || b.attempts - a.attempts || a.num - b.num;
        return a.num - b.num;
      });
  }, [activeWordStats, wordFilter, wordSearch]);

  // 2-course comparison model for Pie Chart ONLY (7th A vs 7th B)
  const coursePieModel = useMemo(() => {
    const courses: Array<{ label: '7th A' | '7th B'; color: string }> = [
      { label: '7th A', color: '#B8312F' },
      { label: '7th B', color: '#2C5E3B' },
    ];

    const metricCfg = {
      accuracy: { label: 'Avg Accuracy', unit: '%' },
      streak: { label: 'Avg Streak', unit: '' },
      avgTime: { label: 'Avg Speed', unit: 's' },
      totalWords: { label: 'Total Words', unit: '' },
    }[metric];

    const slices = courses.map(({ label, color }) => {
      const list = activeEntries.filter((e) => e.course === label);
      const count = list.length;
      const avgAcc = count > 0 ? Math.round(list.reduce((a, b) => a + b.accuracy, 0) / count) : 0;
      const avgStreak =
        count > 0 ? Number((list.reduce((a, b) => a + b.streak, 0) / count).toFixed(1)) : 0;
      const avgSpeed =
        count > 0 ? Number((list.reduce((a, b) => a + b.avgTime, 0) / count).toFixed(1)) : 0;
      const totalWords = list.reduce((a, b) => a + b.totalWords, 0);

      const value =
        metric === 'accuracy'
          ? avgAcc
          : metric === 'streak'
          ? avgStreak
          : metric === 'avgTime'
          ? avgSpeed
          : totalWords;

      return {
        key: label,
        label,
        color,
        count,
        value,
        unit: metricCfg.unit,
        detail: `${label} (${count} students) · Avg Accuracy ${avgAcc}% · Avg Streak ${avgStreak} · Avg Speed ${avgSpeed}s`,
      };
    });

    return {
      title: `7th A vs 7th B · ${metricCfg.label}`,
      slices,
    };
  }, [activeEntries, metric]);

  const chartModel = useMemo(() => {
    if (tab === 'students') {
      const cfg = {
        accuracy: { label: 'Accuracy', max: 100, unit: '%' },
        streak: {
          label: 'Streak',
          max: Math.max(16, ...filteredStudents.map((s) => s.streak)),
          unit: '',
        },
        avgTime: {
          label: 'Speed (s)',
          max: Math.max(6, ...filteredStudents.map((s) => s.avgTime)),
          unit: 's',
        },
        totalWords: {
          label: 'Words Practiced',
          max: Math.max(20, ...filteredStudents.map((s) => s.totalWords)),
          unit: '',
        },
      }[metric];

      return {
        title: `Live Chart · ${cfg.label}`,
        maxVal: cfg.max,
        unit: cfg.unit,
        items: filteredStudents.slice(0, 8).map((s) => ({
          key: s.id,
          shortLabel: s.name.split(' ')[0].slice(0, 7),
          value: s[metric],
          detail: `${s.name} (${s.course}) · Accuracy ${s.accuracy}% · Streak ${s.streak} · ${s.avgTime.toFixed(1)}s · ${s.correctCount}/${s.totalWords}`,
        })),
      };
    }

    const useAccuracy = wordFilter === 'most_accurate';
    const maxFails = Math.max(4, ...filteredWords.map((w) => w.fails));
    return {
      title: `Live Chart · ${useAccuracy ? 'Most Accurate (%)' : 'Misses per Word'}`,
      maxVal: useAccuracy ? 100 : maxFails,
      unit: useAccuracy ? '%' : '',
      items: filteredWords.slice(0, 8).map((w) => ({
        key: `${w.num}-${w.word}`,
        shortLabel: w.word.slice(0, 7),
        value: useAccuracy ? w.accuracy : w.fails,
        detail: `#${w.num} · ${w.word} — ${w.fails} miss${w.fails === 1 ? '' : 'es'} (${w.accuracy}% accuracy)`,
      })),
    };
  }, [tab, filteredStudents, metric, filteredWords, wordFilter]);

  if (!open || typeof document === 'undefined') return null;

  const pieTotal = coursePieModel.slices.reduce((acc, s) => acc + Math.max(0.5, s.value), 0);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-students-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-on-surface/50 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="./images/stitch/schedule-6.png"
              alt="Spelling Bee Analytics"
              className="comic-bw w-14 h-14 object-contain shrink-0"
            />
            <div className="flex flex-col gap-1">
              <a
                id="coord-students-modal-title"
                href={COORDINATOR_LINKS.notionSpellingResultsDb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
              >
                <span>Spelling Bee Report — Students &amp; Words</span>
                <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
              </a>
              <p className="font-body text-sm text-light-on-surface-variant">
                Filter by course, streak, accuracy, or speed and explore the interactive chart.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close analytics"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors self-end sm:self-start shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs & Chart Type Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant"
            role="tablist"
            aria-label="Report view"
          >
            <button
              type="button"
              onClick={() => setTab('students')}
              className={`px-4 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                tab === 'students'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Students ({activeEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('words')}
              className={`px-4 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                tab === 'words'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Words ({activeWordStats.length})
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant"
            role="group"
            aria-label="Chart type"
          >
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                chartType === 'bar'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                bar_chart
              </span>
              <span>Bars</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('pie')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                chartType === 'pie'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                pie_chart
              </span>
              <span>Pie</span>
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="flex flex-col gap-2.5 p-3.5 rounded-md bg-light-background border border-light-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter analytics by month">
              <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">
                Dates:
              </span>
              {SPELLING_MONTH_PRESETS.map((preset) => {
                const isActive = preset.from === fromDate && preset.to === toDate;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setFromDate(preset.from);
                      setToDate(preset.to);
                    }}
                    className={`px-2.5 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1 text-xs font-bold text-light-on-surface-variant">
                <span>From</span>
                <input
                  type="date"
                  aria-label="Analytics from date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="px-2 py-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-xs font-bold text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>
              <label className="inline-flex items-center gap-1 text-xs font-bold text-light-on-surface-variant">
                <span>To</span>
                <input
                  type="date"
                  aria-label="Analytics to date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="px-2 py-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-xs font-bold text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>
              {hasDateFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setToDate('');
                  }}
                  className="px-2.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-xs font-bold text-light-primary hover:bg-light-primary-container transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        {tab === 'students' ? (
          <div className="flex flex-col gap-3 p-3.5 rounded-md bg-light-background border border-light-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by course">
                <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">
                  Course:
                </span>
                {(['all', '7th A', '7th B'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCourseFilter(c)}
                    className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      courseFilter === c
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {c === 'all' ? 'All' : c}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Chart metric">
                <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">
                  Metric:
                </span>
                {(
                  [
                    ['accuracy', 'Accuracy'],
                    ['streak', 'Streak'],
                    ['avgTime', 'Speed'],
                    ['totalWords', 'Words'],
                  ] as const
                ).map(([mKey, mLabel]) => (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => setMetric(mKey)}
                    className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      metric === mKey
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {mLabel}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="search"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search student..."
              aria-label="Search student"
              className="saas-input w-full px-3.5 py-2 text-xs font-bold text-light-on-surface placeholder:text-light-on-surface-variant"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-3.5 rounded-md bg-light-background border border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter words">
              <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">
                Filter:
              </span>
              {(
                [
                  ['all', 'All Words'],
                  ['most_missed', 'Most Missed'],
                  ['most_accurate', 'Most Accurate'],
                  ['excluded', 'Excluded'],
                ] as const
              ).map(([fKey, fLabel]) => (
                <button
                  key={fKey}
                  type="button"
                  onClick={() => setWordFilter(fKey)}
                  className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                    wordFilter === fKey
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {fLabel}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={wordSearch}
              onChange={(e) => setWordSearch(e.target.value)}
              placeholder="Search word or number..."
              aria-label="Search practice words"
              className="saas-input w-full px-3.5 py-2 text-xs font-bold text-light-on-surface placeholder:text-light-on-surface-variant"
            />
          </div>
        )}

        {/* Interactive Chart + Filtered List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Hand-Inked SVG Chart Card */}
          <div className="lg:col-span-5 p-4 rounded-md bg-light-background border-2 border-light-on-surface flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-sm font-bold text-light-on-surface">
                {chartType === 'pie' ? coursePieModel.title : chartModel.title}
              </span>
              <span className="font-label text-xs font-bold text-light-primary">Interactive</span>
            </div>

            <div className="w-full flex flex-col items-center justify-center min-h-[210px] gap-3">
              {chartType === 'bar' ? (
                chartModel.items.length === 0 ? (
                  <p className="font-body text-sm text-light-on-surface-variant py-8">
                    No data available for this filter.
                  </p>
                ) : (
                  <svg
                    viewBox="0 0 340 210"
                    className="w-full max-w-[340px] h-auto"
                    role="img"
                    aria-label={chartModel.title}
                  >
                    <line
                      x1={28}
                      y1={20}
                      x2={28}
                      y2={174}
                      stroke="#1E1B18"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1={28}
                      y1={174}
                      x2={332}
                      y2={174}
                      stroke="#1E1B18"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {chartModel.items.map((item, idx) => {
                      const plotW = 300;
                      const plotH = 154;
                      const step = plotW / chartModel.items.length;
                      const barW = Math.max(18, Math.floor(step) - 8);
                      const ratio =
                        chartModel.maxVal > 0 ? Math.max(0.08, item.value / chartModel.maxVal) : 0.1;
                      const h = Math.round(ratio * plotH);
                      const x = Math.round(28 + idx * step + (step - barW) / 2);
                      const y = 20 + plotH - h;
                      const color = CHART_COLORS[idx % CHART_COLORS.length];

                      return (
                        <g
                          key={item.key}
                          className="cursor-pointer"
                          onMouseEnter={() => setTooltipText(item.detail)}
                          onClick={() => setTooltipText(item.detail)}
                        >
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={h}
                            rx={4}
                            fill={color}
                            stroke="#1E1B18"
                            strokeWidth="2"
                          />
                          <text
                            x={x + barW / 2}
                            y={y - 5}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="#1E1B18"
                          >
                            {item.value}
                            {chartModel.unit}
                          </text>
                          <text
                            x={x + barW / 2}
                            y={196}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill="#1E1B18"
                          >
                            {item.shortLabel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )
              ) : (
                <>
                  <svg
                    viewBox="0 0 220 220"
                    className="w-full max-w-[205px] h-auto"
                    role="img"
                    aria-label={coursePieModel.title}
                  >
                    {(() => {
                      let currentAngle = 0;
                      return coursePieModel.slices.map((slice) => {
                        const val = Math.max(0.5, slice.value);
                        const sliceAngle = (val / pieTotal) * 360;
                        const startAngle = currentAngle;
                        const endAngle = currentAngle + sliceAngle;
                        currentAngle = endAngle;

                        if (sliceAngle >= 359.5) {
                          return (
                            <circle
                              key={slice.key}
                              cx={110}
                              cy={110}
                              r={88}
                              fill={slice.color}
                              stroke="#1E1B18"
                              strokeWidth="2"
                              className="cursor-pointer"
                              onMouseEnter={() => setTooltipText(slice.detail)}
                              onClick={() => setTooltipText(slice.detail)}
                            />
                          );
                        }
                        return (
                          <path
                            key={slice.key}
                            d={describeArcSlice(110, 110, 88, startAngle, endAngle)}
                            fill={slice.color}
                            stroke="#1E1B18"
                            strokeWidth="2"
                            className="cursor-pointer"
                            onMouseEnter={() => setTooltipText(slice.detail)}
                            onClick={() => setTooltipText(slice.detail)}
                          />
                        );
                      });
                    })()}
                    <circle cx={110} cy={110} r={36} fill="#FBF8F1" stroke="#1E1B18" strokeWidth="2" />
                    <text
                      x={110}
                      y={108}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#1E1B18"
                    >
                      7A vs 7B
                    </text>
                    <text x={110} y={122} textAnchor="middle" fontSize="9.5" fill="#5D544C">
                      2 courses
                    </text>
                  </svg>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {coursePieModel.slices.map((slice) => (
                      <button
                        key={slice.key}
                        type="button"
                        onClick={() => setTooltipText(slice.detail)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-xs font-bold text-light-on-surface hover:border-light-primary transition-colors tabular-nums"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: slice.color }}
                          aria-hidden="true"
                        />
                        <span>
                          {slice.label}: {slice.value}
                          {slice.unit} ({slice.count})
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-xs sm:text-sm text-light-on-surface text-center tabular-nums">
              {tooltipText}
            </div>
          </div>

          {/* Right Table */}
          <div className="lg:col-span-7 overflow-x-auto max-h-[380px] overflow-y-auto">
            {tab === 'students' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Course</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Accuracy</th>
                    <th className="py-2 pr-3">Streak</th>
                    <th className="py-2 text-right">Speed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                  {filteredStudents.map((s) => {
                    const shortDate = formatShortRunDate(s.timestamp);
                    return (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-bold text-light-on-surface">
                        <div>{s.name}</div>
                        {shortDate && (
                          <div className="text-[11px] font-normal text-light-on-surface-variant">
                            {shortDate}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-light-on-surface-variant whitespace-nowrap">
                        {s.course}
                      </td>
                      <td className="py-2.5 pr-3 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {s.correctCount} / {s.totalWords || totalWordCount}
                      </td>
                      <td className="py-2.5 pr-3 text-light-secondary font-bold tabular-nums">
                        {s.accuracy}%
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold tabular-nums">
                          {s.streak}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-light-on-surface tabular-nums">
                        {s.avgTime.toFixed(1)}s
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Word</th>
                    <th className="py-2 pr-3">Misses</th>
                    <th className="py-2 pr-3">Accuracy</th>
                    <th className="py-2 text-right">Practice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                  {filteredWords.map((w) => {
                    const isSaving = togglingWordId === w.id;
                    return (
                      <tr key={`${w.id}-${w.num}`} className={w.active ? '' : 'opacity-65'}>
                        <td className="py-2.5 pr-3 font-bold text-light-primary tabular-nums">
                          #{w.num}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-light-on-surface">
                          <span className={w.active ? '' : 'line-through'}>{w.word}</span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-xs font-bold tabular-nums ${
                              w.fails > 0
                                ? 'bg-light-primary-container text-light-on-primary-container'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                            }`}
                          >
                            {w.fails} {w.fails === 1 ? 'miss' : 'misses'}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-light-secondary font-bold tabular-nums">
                          {w.accuracy}%
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          {onToggleWordActive && (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => onToggleWordActive(w.id, !w.active)}
                              title={
                                w.active
                                  ? 'Click to remove from Spelling Bee practice'
                                  : 'Click to include in Spelling Bee practice'
                              }
                              className={`px-3 py-1 rounded-full font-label text-xs font-bold border transition-colors disabled:opacity-50 ${
                                w.active
                                  ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary/40 hover:bg-light-primary-container hover:text-light-on-primary-container hover:border-light-primary/40'
                                  : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant hover:bg-light-secondary-container hover:text-light-on-secondary-container'
                              }`}
                            >
                              {isSaving ? 'Saving...' : w.active ? 'In Practice' : 'Excluded'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ============================================================================
 * POPUP 4: Supervision Checklists Modal (Monthly & Term Drive/Notion Links)
 * ============================================================================ */
interface SupervisionModalProps {
  open: boolean;
  checklist: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  onClose: () => void;
}

export function SupervisionChecklistModal({
  open,
  checklist,
  onToggleCheck,
  onClose,
}: SupervisionModalProps) {
  if (!open || typeof document === 'undefined') return null;

  const monthlyItems = COORDINATOR_SUPERVISION_CHECKLIST.filter((c) => c.period === 'monthly');
  const termItems = COORDINATOR_SUPERVISION_CHECKLIST.filter((c) => c.period === 'term');

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-checklist-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-on-surface/50 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <a
              id="coord-checklist-modal-title"
              href={COORDINATOR_LINKS.notionSupervisionDb}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline"
            >
              <span>Supervision Checklists</span>
              <ExternalLink className="w-4 h-4 text-light-primary" />
            </a>
            <p className="text-sm text-light-on-surface-variant">
              Click any section title or pill to open its Drive or Notion folder.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checklists"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <a
                href={COORDINATOR_LINKS.monthlyPlanningFolder}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline"
              >
                <span>Monthly Review Checklist</span>
                <ExternalLink className="w-4 h-4 text-light-primary" />
              </a>
              <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold tabular-nums">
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
                    onClick={() => onToggleCheck(item.id)}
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
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <a
                href={COORDINATOR_LINKS.pudsFolder}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-headline text-lg font-bold text-light-on-surface hover:text-light-primary hover:underline"
              >
                <span>Term Supervision Checklist</span>
                <ExternalLink className="w-4 h-4 text-light-primary" />
              </a>
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold tabular-nums">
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
                    onClick={() => onToggleCheck(item.id)}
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
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}


/* ============================================================================
 * POPUP 5: Exam Training · Cambridge A2 Flyers Modal (Bar + 7th A vs 7th B Pie)
 * ============================================================================ */
export type ExamSkillKey = 'overall' | 'listening' | 'readingWriting' | 'speaking';

export interface ExamScoreRow {
  name: string;
  course: '7th A' | '7th B';
  listening: number;
  readingWriting: number;
  speaking: number;
  overall: number;
}

export const EXAM_SKILL_LABELS: Record<ExamSkillKey, string> = {
  overall: 'Overall',
  listening: 'Listening',
  readingWriting: 'Reading & Writing',
  speaking: 'Speaking',
};

interface ExamTrainingModalProps {
  open: boolean;
  rows: ExamScoreRow[];
  onClose: () => void;
}

export function ExamTrainingModal({ open, rows, onClose }: ExamTrainingModalProps) {
  const [skill, setSkill] = useState<ExamSkillKey>('overall');
  const [course, setCourse] = useState<'all' | '7th A' | '7th B'>('all');
  const [barTip, setBarTip] = useState('Hover or click a bar for skill details.');
  const [pieTip, setPieTip] = useState('Click a slice to compare course averages.');

  const filtered = useMemo(
    () =>
      rows
        .filter((r) => course === 'all' || r.course === course)
        .slice()
        .sort((a, b) => b[skill] - a[skill]),
    [rows, course, skill]
  );

  if (!open || typeof document === 'undefined') return null;

  const skillLabel = EXAM_SKILL_LABELS[skill];

  const pill = (active: boolean) =>
    `px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
      active
        ? 'bg-light-primary text-light-on-primary'
        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
    }`;

  // Bar chart
  const width = 380;
  const height = 210;
  const padLeft = 28;
  const padBottom = 36;
  const padTop = 20;
  const plotW = width - padLeft - 12;
  const plotH = height - padTop - padBottom;
  const barSlice = filtered.slice(0, 8);
  const step = barSlice.length ? plotW / barSlice.length : plotW;
  const barW = Math.max(20, Math.floor(step) - 8);

  // Pie (always both courses)
  const avgOf = (c: '7th A' | '7th B') => {
    const g = rows.filter((r) => r.course === c);
    return g.length ? Math.round(g.reduce((a, r) => a + r[skill], 0) / g.length) : 0;
  };
  const avgA = avgOf('7th A');
  const avgB = avgOf('7th B');
  const countA = rows.filter((r) => r.course === '7th A').length;
  const countB = rows.filter((r) => r.course === '7th B').length;
  const totalAvg = avgA + avgB;
  const angleA = totalAvg > 0 ? (avgA / totalAvg) * 360 : 180;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coord-exam-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-light-on-surface/50 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl flex flex-col gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="./images/stitch/class-resources-7.png"
              alt="Exam Training"
              className="comic-bw w-14 h-14 object-contain shrink-0"
            />
            <div className="flex flex-col gap-1">
              <a
                id="coord-exam-modal-title"
                href={COORDINATOR_LINKS.notionExamPrepDb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
              >
                <span>Exam Training — Cambridge A2 Flyers</span>
                <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
              </a>
              <p className="font-body text-sm text-light-on-surface-variant">
                Filter by skill and compare 7th A vs 7th B.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <FolderLinkPill href={COORDINATOR_LINKS.notionExamPrepDb} label="Exam Prep Log" />
                <FolderLinkPill href={COORDINATOR_LINKS.examsFolder} label="Exams" />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Exam Training"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors self-end sm:self-start shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-md bg-light-background border border-light-outline-variant">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Skill">
            <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">Skill:</span>
            {(Object.keys(EXAM_SKILL_LABELS) as ExamSkillKey[]).map((k) => (
              <button key={k} type="button" onClick={() => setSkill(k)} className={pill(skill === k)}>
                {EXAM_SKILL_LABELS[k]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Course">
            <span className="font-label text-xs font-bold text-light-on-surface-variant mr-1">Course:</span>
            {(['all', '7th A', '7th B'] as const).map((c) => (
              <button key={c} type="button" onClick={() => setCourse(c)} className={pill(course === c)}>
                {c === 'all' ? 'All' : c}
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-8 rounded-md bg-light-background border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <span className="font-headline text-lg font-bold text-light-on-surface">No mock exam scores yet</span>
            <span className="font-body text-sm text-light-on-surface-variant">
              Charts appear after the first A2 Flyers mock exam is recorded.
            </span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 p-4 rounded-md bg-light-background border-2 border-light-on-surface flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-sm font-bold text-light-on-surface">
                    Top Students · {skillLabel}
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary">A2 Flyers</span>
                </div>
                <div className="w-full flex items-center justify-center">
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[380px] h-auto" role="img" aria-label="A2 Flyers bar chart">
                    <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
                    <line x1={padLeft} y1={padTop + plotH} x2={width - 8} y2={padTop + plotH} stroke="#1E1B18" strokeWidth="2" strokeLinecap="round" />
                    {barSlice.map((s, idx) => {
                      const val = s[skill];
                      const h = Math.round(Math.max(0.1, val / 100) * plotH);
                      const x = Math.round(padLeft + idx * step + (step - barW) / 2);
                      const y = padTop + plotH - h;
                      const color = s.course === '7th A' ? '#B8312F' : '#2C5E3B';
                      const detail = `${s.name} (${s.course}) · ${skillLabel}: ${val}% (L ${s.listening}% · R&W ${s.readingWriting}% · Spk ${s.speaking}%)`;
                      return (
                        <g
                          key={`${s.name}-${idx}`}
                          className="cursor-pointer"
                          onMouseEnter={() => setBarTip(detail)}
                          onClick={() => setBarTip(detail)}
                        >
                          <rect x={x} y={y} width={barW} height={h} rx="4" fill={color} stroke="#1E1B18" strokeWidth="2" />
                          <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E1B18">
                            {val}%
                          </text>
                          <text x={x + barW / 2} y={height - 14} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1E1B18">
                            {s.name.split(' ')[0].slice(0, 7)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-sm text-light-on-surface text-center tabular-nums">
                  {barTip}
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-md bg-light-background border-2 border-light-on-surface flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-sm font-bold text-light-on-surface">
                    7th A vs 7th B · {skillLabel}
                  </span>
                  <span className="font-label text-xs font-bold text-light-secondary">Pie</span>
                </div>
                <div className="w-full flex items-center justify-center">
                  <svg viewBox="0 0 220 220" className="w-full max-w-[210px] h-auto" role="img" aria-label="7th A vs 7th B">
                    <path
                      className="cursor-pointer"
                      d={describeArcSlice(110, 110, 88, 0, angleA)}
                      fill="#B8312F"
                      stroke="#1E1B18"
                      strokeWidth="2"
                      onMouseEnter={() => setPieTip(`7th A (${countA} students) · ${skillLabel} average: ${avgA}%`)}
                      onClick={() => setPieTip(`7th A (${countA} students) · ${skillLabel} average: ${avgA}%`)}
                    />
                    <path
                      className="cursor-pointer"
                      d={describeArcSlice(110, 110, 88, angleA, 360)}
                      fill="#2C5E3B"
                      stroke="#1E1B18"
                      strokeWidth="2"
                      onMouseEnter={() => setPieTip(`7th B (${countB} students) · ${skillLabel} average: ${avgB}%`)}
                      onClick={() => setPieTip(`7th B (${countB} students) · ${skillLabel} average: ${avgB}%`)}
                    />
                    <circle cx="110" cy="110" r="36" fill="#FBF8F1" stroke="#1E1B18" strokeWidth="2" />
                    <text x="110" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B8312F">
                      7A: {avgA}%
                    </text>
                    <text x="110" y="121" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2C5E3B">
                      7B: {avgB}%
                    </text>
                  </svg>
                </div>
                <div className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-sm text-light-on-surface text-center tabular-nums">
                  {pieTip}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 pr-3">Course</th>
                    <th className="py-2 pr-3">Listening</th>
                    <th className="py-2 pr-3">Reading &amp; Writing</th>
                    <th className="py-2 pr-3">Speaking</th>
                    <th className="py-2 text-right">Overall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                  {filtered.map((s) => (
                    <tr key={`${s.name}-${s.course}`}>
                      <td className="py-2.5 pr-3 font-label font-bold text-light-on-surface">{s.name}</td>
                      <td className="py-2.5 pr-3 text-light-on-surface-variant">{s.course}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{s.listening}%</td>
                      <td className="py-2.5 pr-3 tabular-nums">{s.readingWriting}%</td>
                      <td className="py-2.5 pr-3 tabular-nums">{s.speaking}%</td>
                      <td className="py-2.5 text-right font-label font-bold text-light-secondary tabular-nums">
                        {s.overall}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
