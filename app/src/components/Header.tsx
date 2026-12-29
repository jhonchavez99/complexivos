import { GRADE_LABELS, type DetailViewId, type GradeId, type ScreenMode } from '../types';

interface HeaderProps {
  screenMode: ScreenMode;
  activeGrade: GradeId;
  detailView: DetailViewId;
  onGoLanding: () => void;
  onOpenStudents: () => void;
  onOpenCoordinator: () => void;
  onOpenTeacher: () => void;
  onBackToGradeOverview: () => void;
}

export function Header({
  screenMode,
  activeGrade,
  detailView,
  onGoLanding,
  onOpenStudents,
  onOpenCoordinator,
  onOpenTeacher,
  onBackToGradeOverview,
}: HeaderProps) {
  const inSubDetail = screenMode === 'grade' && detailView !== 'overview';

  return (
    <header className="relative z-20 w-full border-b border-light-outline-variant bg-light-surface-container-lowest">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Left Back Button */}
        <button
          type="button"
          onClick={inSubDetail ? onBackToGradeOverview : onGoLanding}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>{inSubDetail ? GRADE_LABELS[activeGrade] : 'Home'}</span>
        </button>

        {/* Clean 3-Tab Top Navigation: Students | Coordinator | Teacher */}
        <nav aria-label="Main portal navigation" className="sm:mx-auto">
          <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1">
            <button
              type="button"
              onClick={onOpenStudents}
              aria-current={screenMode === 'grade' ? 'page' : undefined}
              className={`px-4 sm:px-5 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'grade'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Students
            </button>

            <button
              type="button"
              onClick={onOpenCoordinator}
              aria-current={screenMode === 'coordinator' ? 'page' : undefined}
              className={`px-4 sm:px-5 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'coordinator'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Coordinator
            </button>

            <button
              type="button"
              onClick={onOpenTeacher}
              aria-current={screenMode === 'teacher' ? 'page' : undefined}
              className={`px-4 sm:px-5 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                screenMode === 'teacher'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Teacher
            </button>
          </div>
        </nav>

        <div className="hidden sm:block w-20" aria-hidden="true" />
      </div>
    </header>
  );
}
