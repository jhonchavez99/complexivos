import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Calendar, Clock, ExternalLink, X } from 'lucide-react';
import { GRADE_LABELS, type ClassPlanItem, type GradeId } from '../types';
import {
  COORDINATOR_LINKS,
  MASLOW_ENGLISH_7TH_UNITS,
  MASLOW_SCIENCE_UNITS,
  MASLOW_SOCIAL_UNITS,
  MASLOW_WEEKLY_GRID,
  type WeeklyCellData,
} from '../data/maslowCurriculum';
import { courseBelongsToGrade, formatCourseLabel } from '../utils/format';
import { NordicRibbonOverlay } from './FestiveChrome';
import { WeeklyScheduleTable } from './WeeklyScheduleTable';

interface ScheduleViewProps {
  classPlans: ClassPlanItem[];
  onOpenCoordinator: () => void;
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
    subtitle: 'Click any period in the weekly timetable below to preview or simulate a class.',
    activeCellKey: null,
  };
}

export function ScheduleView({ classPlans, onOpenCoordinator }: ScheduleViewProps) {
  const [status, setStatus] = useState<LiveStatusState>(() => detectLiveScheduleStatus());
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [planningModalOpen, setPlanningModalOpen] = useState(false);

  // Academic Planning modal state
  const [planGrade, setPlanGrade] = useState<GradeId>('7th');
  const [planSubject, setPlanSubject] = useState<'all' | 'English' | 'Science' | 'Social Studies' | 'Exam Prep'>('all');
  const [showFullPlan, setShowFullPlan] = useState(false);
  const [activeTerm, setActiveTerm] = useState<1 | 2 | 3>(2);

  const resetToLiveTime = useCallback(() => {
    setStatus(detectLiveScheduleStatus());
  }, []);

  const handleSimulateCell = useCallback(
    (cell: WeeklyCellData, block: number, time: string) => {
      const timeLabel = `${DAY_NAMES[cell.day]} · ${time}`;
      const cellKey = `${cell.day}-${block}`;

      if (cell.subject === 'free') {
        const isNoClasses = cell.label.toLowerCase().includes('no classes');
        setStatus({
          mode: isNoClasses ? 'off' : 'free',
          badge: isNoClasses ? 'Out of Service' : 'Free Period',
          timeLabel,
          title: isNoClasses ? 'No Classes' : cell.label,
          subtitle: 'Simulated view — click "Live Time" to return to the real-time clock.',
          activeCellKey: cellKey,
        });
      } else {
        setStatus({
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

  // Keyboard shortcuts: [P] toggles Planning modal, [Escape] closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase() || '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'p' || e.key === 'P') {
        setPlanningModalOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setScheduleModalOpen(false);
        setPlanningModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const statusImg =
    status.mode === 'teaching'
      ? { src: './images/stitch/schedule-7.png', alt: 'Teaching in progress' }
      : status.mode === 'free'
      ? { src: './images/stitch/schedule-8.png', alt: 'Free period' }
      : { src: './images/stitch/schedule-9.png', alt: 'Out of service' };

  const statusBadgeClasses =
    status.mode === 'teaching'
      ? 'bg-light-primary-container text-light-on-primary-container'
      : status.mode === 'free'
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-surface-container text-light-on-surface-variant';

  const modalPlans = useMemo(() => {
    return classPlans.filter((p) => {
      if (!courseBelongsToGrade(p.curso, planGrade)) return false;
      if (planSubject !== 'all' && p.materia !== planSubject) return false;
      return true;
    });
  }, [classPlans, planGrade, planSubject]);

  const socialUnitsForTerm = useMemo(
    () => MASLOW_SOCIAL_UNITS[planGrade].filter((u) => u.term === activeTerm),
    [planGrade, activeTerm]
  );

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Header Row matching Stitch Teacher Schedule */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src="./images/stitch/schedule-1.png"
            alt="Class Schedule"
            className="comic-bw w-20 h-20 object-contain shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Class Schedule 2026–2027
            </h1>
            <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
              Unidad Educativa Maslow · Live weekly timetable (07:30 – 13:30).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPlanningModalOpen(true)}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-4 pr-8 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <BookOpen className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Planning</span>
            <kbd className="relative z-10 px-1.5 py-0.5 rounded-sm bg-light-background border border-light-outline-variant text-light-on-surface-variant font-label text-[11px] font-bold group-hover:bg-white/20 group-hover:text-light-on-primary group-hover:border-white/40">
              P
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenCoordinator}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
              fact_check
            </span>
            <span className="relative z-10">Coordinator</span>
          </button>
        </div>
      </section>

      {/* ROW 1: Stitch Live Status Card */}
      <article className="bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <img
            src={statusImg.src}
            alt={statusImg.alt}
            className="comic-bw w-28 h-28 object-contain rounded-md shrink-0"
          />
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs font-bold ${statusBadgeClasses}`}
              >
                {status.mode === 'teaching' && (
                  <span
                    className="live-dot w-2 h-2 rounded-full bg-light-primary shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{status.badge}</span>
              </span>
              <span className="font-label text-sm font-bold text-light-on-surface-variant tabular-nums">
                {status.timeLabel}
              </span>
            </div>
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              {status.title}
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {status.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScheduleModalOpen(true)}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <Calendar className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Expand View</span>
          </button>

          <button
            type="button"
            onClick={resetToLiveTime}
            className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
          >
            <NordicRibbonOverlay compact />
            <Clock className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Live Time</span>
          </button>
        </div>
      </article>

      {/* ROW 2: Real Full Weekly Timetable Grid (Interactive Simulation + Subject Filters) */}
      <section className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <a
              href={COORDINATOR_LINKS.scheduleFolder}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline transition-colors"
            >
              <span>Weekly Timetable (Mon – Fri)</span>
              <ExternalLink className="w-4 h-4 text-light-primary shrink-0" />
            </a>
            <p className="text-xs font-bold text-light-on-surface-variant mt-0.5">
              Filter by subject or click any class period to simulate it live above.
            </p>
          </div>
        </div>

        <WeeklyScheduleTable
          activeCellKey={status.activeCellKey}
          onSelectCell={handleSimulateCell}
          showSubjectFilters
        />
      </section>

      {/* POPUP 1: Expanded Weekly Schedule Modal */}
      {scheduleModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full Weekly Timetable"
            onClick={() => setScheduleModalOpen(false)}
            className="fixed inset-0 z-[100] bg-light-on-background/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-light-on-surface">
                    Full Weekly Timetable
                  </h2>
                  <p className="text-sm text-light-on-surface-variant">
                    Click any period to simulate it on the Live Status card.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleModalOpen(false)}
                  aria-label="Close schedule"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <WeeklyScheduleTable
                activeCellKey={status.activeCellKey}
                onSelectCell={handleSimulateCell}
                showSubjectFilters
              />
            </div>
          </div>,
          document.body
        )}

      {/* POPUP 2: Academic Planning Modal ([P] shortcut) */}
      {planningModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Academic Planning"
            onClick={() => setPlanningModalOpen(false)}
            className="fixed inset-0 z-[100] bg-light-on-background/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <a
                    href={COORDINATOR_LINKS.notionClassPlanningDb}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-headline text-2xl font-bold text-light-on-surface hover:text-light-primary hover:underline"
                  >
                    <span>Academic Planning</span>
                    <ExternalLink className="w-4 h-4 text-light-primary" />
                  </a>
                  <p className="text-sm text-light-on-surface-variant">
                    Active class topics and full-year syllabus by grade and term.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPlanningModalOpen(false)}
                  aria-label="Close planning"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Grade Selector + Full Plan Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select grade">
                  {(['5th', '6th', '7th'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setPlanGrade(g)}
                      className={`px-4 py-2 rounded-full border font-label text-sm font-bold transition-colors ${
                        planGrade === g
                          ? 'bg-light-primary border-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {GRADE_LABELS[g]}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowFullPlan((v) => !v)}
                  className="px-4 py-2 rounded-full border border-light-outline-variant bg-light-background text-light-on-surface font-label text-xs sm:text-sm font-bold hover:border-light-primary hover:text-light-primary transition-colors"
                >
                  {showFullPlan ? 'Hide Term Syllabus' : 'View Full Term Syllabus'}
                </button>
              </div>

              {/* Subject Filter Pills */}
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant">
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
                    onClick={() => setPlanSubject(key)}
                    className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                      planSubject === key
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Active Topics List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {modalPlans.length === 0 ? (
                  <p className="text-sm text-light-on-surface-variant col-span-full py-4 text-center">
                    No active units for this filter.
                  </p>
                ) : (
                  modalPlans.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-light-primary">
                          {formatCourseLabel(p.curso)} · {p.materia}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-bold">
                          {p.estado === 'Completado'
                            ? 'Completed'
                            : p.estado === 'En progreso'
                            ? 'In Progress'
                            : 'Upcoming'}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-light-on-surface">{p.tema}</h3>
                      {p.libro && (
                        <p className="text-xs text-light-on-surface-variant">{p.libro}</p>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Expandable Full Term Syllabus */}
              {showFullPlan && (
                <div className="pt-4 border-t border-light-outline-variant space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-headline text-lg font-bold text-light-on-surface">
                      {GRADE_LABELS[planGrade]} — Full Syllabus
                    </h3>
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant">
                      {([1, 2, 3] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setActiveTerm(t)}
                          className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                            activeTerm === t
                              ? 'bg-light-primary text-light-on-primary'
                              : 'text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          Term {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {socialUnitsForTerm.map((u) => (
                      <div
                        key={`modal-ss-${u.unit}`}
                        className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-1"
                      >
                        <span className="text-[11px] font-bold text-light-primary">
                          Social Studies · Unit {u.unit} ({u.strand})
                        </span>
                        <div className="text-sm font-bold text-light-on-surface">{u.title}</div>
                        <p className="text-xs text-light-on-surface-variant">
                          {u.essentialKnowledge}
                        </p>
                      </div>
                    ))}

                    {MASLOW_SCIENCE_UNITS[planGrade].slice(0, 4).map((u) => (
                      <div
                        key={`modal-sci-${u.unit}`}
                        className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-1"
                      >
                        <span className="text-[11px] font-bold text-light-secondary">
                          Science · Unit {u.unit}
                        </span>
                        <div className="text-sm font-bold text-light-on-surface">{u.title}</div>
                        <p className="text-xs text-light-on-surface-variant">{u.topics}</p>
                      </div>
                    ))}

                    {planGrade === '7th' &&
                      MASLOW_ENGLISH_7TH_UNITS.slice(0, 4).map((u) => (
                        <div
                          key={`modal-eng-${u.unit}`}
                          className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-1"
                        >
                          <span className="text-[11px] font-bold text-light-tertiary">
                            English · {u.unit}
                          </span>
                          <div className="text-sm font-bold text-light-on-surface">{u.title}</div>
                          <p className="text-xs text-light-on-surface-variant">{u.grammar}</p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
