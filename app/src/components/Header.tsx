import { GRADE_LABELS, GRADES, type DetailViewId, type GradeId, type MainNavId } from '../types';

interface HeaderProps {
  activeNav: MainNavId;
  activeGrade: GradeId;
  detailView: DetailViewId;
  onSelectNav: (nav: MainNavId) => void;
  onBackToOverview: () => void;
}

export function Header({
  activeNav,
  activeGrade,
  detailView,
  onSelectNav,
  onBackToOverview,
}: HeaderProps) {
  const showBack = activeNav !== 'coordinator' && detailView !== 'overview';

  return (
    <header className="relative z-20 w-full border-b border-light-outline-variant bg-light-surface-container-lowest">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Exact Stitch Left Back Pill (shown when viewing detail or coordinator) */}
        <div className="sm:w-32 flex justify-start">
          {showBack ? (
            <button
              type="button"
              onClick={onBackToOverview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span>{GRADE_LABELS[activeGrade]}</span>
            </button>
          ) : activeNav === 'coordinator' ? (
            <button
              type="button"
              onClick={() => onSelectNav(activeGrade)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span>All Grades</span>
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                ac_unit
              </span>
              <span>EGB</span>
            </span>
          )}
        </div>

        {/* Exact Stitch Segmented Pill Selector: 5th Grade | 6th Grade | 7th Grade | Coordinator */}
        <nav aria-label="Grade and coordinator navigation" className="sm:mx-auto">
          <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1">
            {GRADES.map((grade) => {
              const isActive = activeNav === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onSelectNav(grade)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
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
              onClick={() => onSelectNav('coordinator')}
              aria-current={activeNav === 'coordinator' ? 'page' : undefined}
              className={`px-3.5 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                activeNav === 'coordinator'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Coordinator
            </button>
          </div>
        </nav>

        <div className="hidden sm:block sm:w-32" aria-hidden="true" />
      </div>
    </header>
  );
}
