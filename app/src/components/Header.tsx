import { GRADE_LABELS, GRADES, type DetailViewId, type GradeId, type ScreenMode } from '../types';

interface HeaderProps {
  screenMode: ScreenMode;
  activeGrade: GradeId;
  detailView: DetailViewId;
  onGoLanding: () => void;
  onSelectGrade: (grade: GradeId) => void;
  onOpenCoordinator: () => void;
  onOpenSchedule: () => void;
  onOpenWheel: () => void;
  onBackToGradeOverview: () => void;
}

export function Header({
  screenMode,
  activeGrade,
  detailView,
  onGoLanding,
  onSelectGrade,
  onOpenCoordinator,
  onOpenSchedule,
  onOpenWheel,
  onBackToGradeOverview,
}: HeaderProps) {
  const inSubDetail = screenMode === 'grade' && detailView !== 'overview';

  return (
    <header className="relative z-20 w-full border-b border-light-outline-variant bg-light-surface-container-lowest">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Stitch Left Back Button */}
        <button
          type="button"
          onClick={inSubDetail ? onBackToGradeOverview : onGoLanding}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>{inSubDetail ? GRADE_LABELS[activeGrade] : 'All Grades'}</span>
        </button>

        {/* Stitch Centered Segmented Pill Selector: 5th Grade | 6th Grade | 7th Grade | Coordinator | Schedule */}
        <nav aria-label="Grade, coordinator, and schedule navigation" className="sm:mx-auto">
          <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1">
            {GRADES.map((grade) => {
              const isActive = screenMode === 'grade' && activeGrade === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onSelectGrade(grade)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {GRADE_LABELS[grade]}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenCoordinator}
              aria-current={screenMode === 'coordinator' ? 'page' : undefined}
              className={`px-3 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'coordinator'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Coordinator
            </button>

            <button
              type="button"
              onClick={onOpenSchedule}
              aria-current={screenMode === 'schedule' ? 'page' : undefined}
              className={`px-3 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'schedule'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Schedule
            </button>

            <button
              type="button"
              onClick={onOpenWheel}
              aria-current={screenMode === 'wheel' ? 'page' : undefined}
              className={`px-3 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'wheel'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Wheel
            </button>
          </div>
        </nav>

        <div className="hidden sm:block w-20" aria-hidden="true" />
      </div>
    </header>
  );
}
