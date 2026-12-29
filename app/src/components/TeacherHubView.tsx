import { useEffect, useState, type FormEvent } from 'react';
import { Lock, LockOpen } from 'lucide-react';
import type { ClassPlanItem, StudentRosterItem, TeacherToolId } from '../types';
import { ClassWheelView } from './ClassWheelView';
import { DailyLogView } from './daily-log/DailyLogView';
import { NordicRibbonOverlay } from './FestiveChrome';
import { ScheduleView } from './ScheduleView';

interface TeacherHubViewProps {
  students: StudentRosterItem[];
  classPlans: ClassPlanItem[];
  notionBridgeUrl?: string;
  activeTool: TeacherToolId;
  onSelectTool: (tool: TeacherToolId) => void;
  onOpenCoordinator: () => void;
}

const TEACHER_UNLOCK_KEY = 'maslow_teacher_unlocked_v1';

const TEACHER_TOOLS: { id: TeacherToolId; label: string; icon: string }[] = [
  { id: 'daily-log', label: 'Registro Diario', icon: 'fact_check' },
  { id: 'wheel', label: 'Ruleta de Clases', icon: 'casino' },
  { id: 'schedule', label: 'Horario Docente', icon: 'calendar_month' },
];

export function TeacherHubView({
  students,
  classPlans,
  notionBridgeUrl,
  activeTool,
  onSelectTool,
  onOpenCoordinator,
}: TeacherHubViewProps) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(TEACHER_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState(false);

  useEffect(() => {
    try {
      if (unlocked) sessionStorage.setItem(TEACHER_UNLOCK_KEY, '1');
      else sessionStorage.removeItem(TEACHER_UNLOCK_KEY);
    } catch {
      // ignore
    }
  }, [unlocked]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === '12345678') {
      setLoginError(false);
      setUnlocked(true);
      setPasscode('');
    } else {
      setLoginError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 fade-in">
        <section className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col items-center text-center gap-6">
          <div className="w-16 h-16 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
              school
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
            Teacher Workspace
          </h1>

          <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4" noValidate>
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
                className="w-full px-6 py-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-headline text-xl font-bold text-center tracking-wider focus:outline-none focus:border-light-secondary focus:ring-2 focus:ring-light-secondary-container transition-colors"
              />
            </label>

            {loginError && (
              <p className="font-label text-sm font-bold text-light-error" role="alert">
                Incorrect passcode.
              </p>
            )}

            <button
              type="submit"
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-base font-bold hover:bg-light-secondary hover:text-light-on-secondary hover:border-light-secondary transition-colors"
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
    <div className="flex flex-col gap-6 fade-in">
      {/* Compact Teacher Tool Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1"
          role="tablist"
          aria-label="Herramientas docentes"
        >
          {TEACHER_TOOLS.map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTool(tool.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  {tool.icon}
                </span>
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setUnlocked(false)}
          aria-label="Lock Teacher Workspace"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold hover:border-light-primary hover:text-light-primary transition-colors"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lock</span>
        </button>
      </div>

      {/* Active Teacher Tool */}
      {activeTool === 'daily-log' ? (
        <DailyLogView students={students} notionBridgeUrl={notionBridgeUrl} />
      ) : activeTool === 'wheel' ? (
        <ClassWheelView students={students} />
      ) : (
        <ScheduleView classPlans={classPlans} onOpenCoordinator={onOpenCoordinator} />
      )}
    </div>
  );
}
