import { COURSES, type CourseId } from '../types';

interface CourseSelectorProps {
  selectedCourse: CourseId;
  onSelectCourse: (course: CourseId) => void;
}

export function CourseSelector({
  selectedCourse,
  onSelectCourse,
}: CourseSelectorProps) {
  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
          Seleccione el curso de su hijo/a
        </span>
        <span className="text-xs text-brand-grayMuted">
          Viendo información de{' '}
          <strong className="font-semibold text-brand-dark">{selectedCourse} EGB</strong>
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Seleccionar curso"
        className="grid grid-cols-3 sm:grid-cols-6 gap-2"
      >
        {COURSES.map((course) => {
          const isSelected = selectedCourse === course;
          return (
            <button
              key={course}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectCourse(course)}
              className={`min-h-[44px] px-3 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
                isSelected
                  ? 'bg-brand-dark text-white border-brand-dark shadow-[0_6px_18px_rgba(9,9,11,0.12)]'
                  : 'bg-white text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
              }`}
            >
              {course}
            </button>
          );
        })}
      </div>
    </div>
  );
}
