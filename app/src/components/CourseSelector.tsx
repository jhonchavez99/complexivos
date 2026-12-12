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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
          Selecciona el curso de tu hijo/a
        </span>
        <span className="text-sm text-light-on-surface-variant">
          Viendo información de{' '}
          <strong className="font-bold text-light-secondary">{selectedCourse} EGB</strong>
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
              className={`min-h-[44px] px-3 py-2 rounded-full text-sm font-bold transition-colors border ${
                isSelected
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary shadow-sm'
                  : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:border-light-secondary hover:text-light-secondary'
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
