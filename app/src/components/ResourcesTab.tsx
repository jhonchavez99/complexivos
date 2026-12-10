import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  FileText,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  COURSES,
  SUBJECTS,
  type CourseFilter,
  type CourseId,
  type ResourceItem,
} from '../types';
import {
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  printResource,
} from '../utils/format';

interface ResourcesTabProps {
  selectedCourse: CourseId;
  resources: ResourceItem[];
  spellingBeeUrl: string;
}

export function ResourcesTab({
  selectedCourse,
  resources,
  spellingBeeUrl,
}: ResourcesTabProps) {
  const [courseFilter, setCourseFilter] = useState<CourseFilter>(selectedCourse);
  const [subjectFilter, setSubjectFilter] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Keep filter synced cleanly when user switches active course at the top if not explicitly viewing "Todos"
  const [lastSyncedCourse, setLastSyncedCourse] = useState<CourseId>(selectedCourse);
  if (lastSyncedCourse !== selectedCourse) {
    setLastSyncedCourse(selectedCourse);
    if (courseFilter !== 'Todos') {
      setCourseFilter(selectedCourse);
    }
  }

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources
      .filter((item) => {
        if (courseFilter !== 'Todos') {
          const matchesSelected =
            item.cursos.length === 0 ||
            item.cursos.includes('Todos') ||
            item.cursos.includes(courseFilter);
          if (!matchesSelected) return false;
        }

        if (subjectFilter !== 'Todas' && item.materia !== subjectFilter) {
          return false;
        }

        if (q) {
          const haystack = `${item.titulo} ${item.descripcion} ${item.materia} ${item.cursos.join(' ')}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));
  }, [resources, courseFilter, subjectFilter, searchQuery]);

  const hasActiveFilters =
    courseFilter !== 'Todos' || subjectFilter !== 'Todas' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-8 sm:space-y-10 fade-in">
      {/* Header */}
      <div className="space-y-2 border-b border-brand-borderLight pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
          Biblioteca Imprimible
        </p>
        <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
          Recursos para imprimir
        </h2>
        <p className="text-sm sm:text-base text-brand-grayMuted max-w-2xl leading-relaxed">
          Descarga o imprime directamente las hojas de trabajo, guías de estudio y materiales de
          apoyo organizados por curso y materia.
        </p>
      </div>

      {/* Minimalist Filter Bar */}
      <div className="saas-card p-4 sm:p-6 space-y-5 no-print">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-brand-grayMuted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar hoja de trabajo, unidad o tema..."
            aria-label="Buscar recursos imprimibles"
            className="saas-input w-full pl-11 pr-10 py-3 text-sm text-brand-dark placeholder:text-brand-grayMuted"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-brand-grayMuted hover:text-brand-dark"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pills Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Course Filter */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
              Curso
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCourseFilter('Todos')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  courseFilter === 'Todos'
                    ? 'bg-brand-dark text-white border-brand-dark'
                    : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
                }`}
              >
                Todos
              </button>
              {COURSES.map((course) => (
                <button
                  key={course}
                  type="button"
                  onClick={() => setCourseFilter(course)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    courseFilter === course
                      ? 'bg-brand-dark text-white border-brand-dark'
                      : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
                  }`}
                >
                  {course}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Filter */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
              Materia
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['Todas', ...SUBJECTS] as const).map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setSubjectFilter(subject)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    subjectFilter === subject
                      ? 'bg-brand-orange text-white border-brand-orange'
                      : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-orange/50'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-brand-grayMuted">
        <span>
          {filteredResources.length}{' '}
          {filteredResources.length === 1 ? 'recurso disponible' : 'recursos disponibles'}
          {courseFilter !== 'Todos' ? ` para ${courseFilter}` : ''}
        </span>
        {hasActiveFilters && resources.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setCourseFilter('Todos');
              setSubjectFilter('Todas');
              setSearchQuery('');
            }}
            className="font-semibold text-brand-orange hover:text-brand-orangeHover transition-colors"
          >
            Mostrar todos
          </button>
        )}
      </div>

      {/* Resource List or Minimalist Empty State */}
      {filteredResources.length === 0 ? (
        <div className="saas-card p-10 sm:p-14 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5 text-brand-grayMuted" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="font-serif-title text-2xl sm:text-3xl text-brand-dark">
              {resources.length === 0
                ? 'Próximamente habrá material imprimible'
                : `Sin recursos para este filtro`}
            </h3>
            <p className="text-sm text-brand-grayMuted leading-relaxed">
              {resources.length === 0
                ? 'Cuando el docente publique guías, fichas de repaso o actividades para imprimir, aparecerán automáticamente en esta sección.'
                : 'No encontramos materiales que coincidan con la selección actual. Prueba seleccionando "Todos" los cursos o limpiando la búsqueda.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {resources.length > 0 && hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setCourseFilter('Todos');
                  setSubjectFilter('Todas');
                  setSearchQuery('');
                }}
                className="btn-action"
              >
                Ver todos los cursos
              </button>
            )}
            <a
              href={spellingBeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-orange-primary"
            >
              <Sparkles className="w-4 h-4" />
              <span>Practicar Spelling Bee</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((item) => {
            const primaryUrl = getResourcePrimaryUrl(item);
            const badge = getResourceFileBadge(item);

            return (
              <article
                key={item.id}
                className="saas-card saas-card-interactive p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-orange/10 text-brand-orange">
                        {item.materia}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-bgLight border border-brand-borderLight text-brand-grayMuted">
                        {badge}
                      </span>
                    </div>
                    {item.fecha && (
                      <time className="text-xs text-brand-grayMuted">
                        {formatShortDate(item.fecha)}
                      </time>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-brand-dark tracking-tight leading-snug">
                      {item.titulo}
                    </h3>
                    {item.descripcion && (
                      <p className="mt-1.5 text-sm text-brand-grayMuted leading-relaxed">
                        {item.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(item.cursos.length ? item.cursos : ['Todos']).map((c) => (
                      <span
                        key={c}
                        className="text-[11px] font-medium text-brand-grayMuted bg-brand-bgLight px-2 py-0.5 rounded-md border border-brand-borderLight/80"
                      >
                        {c === 'Todos' ? 'Todos los cursos' : c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-borderLight/80 flex flex-wrap items-center gap-2.5 no-print">
                  {primaryUrl ? (
                    <>
                      <a
                        href={primaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={item.esLocal ? item.archivoNombre || undefined : undefined}
                        className="btn-orange-primary flex-1 text-xs sm:text-sm"
                      >
                        <Download className="w-4 h-4" />
                        <span>Ver / Descargar</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => printResource(item)}
                        className="btn-action flex-1 text-xs sm:text-sm"
                      >
                        <Printer className="w-4 h-4 text-brand-orange" />
                        <span>Imprimir</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-brand-grayMuted italic">
                      Archivo pendiente de adjuntar en Notion.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
