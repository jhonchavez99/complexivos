import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  ExternalLink,
  FlaskConical,
  Globe2,
  Printer,
} from 'lucide-react';
import {
  COURSES,
  type ClassPlanItem,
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

interface ScienceSocialTabProps {
  selectedCourse: CourseId;
  classPlans: ClassPlanItem[];
  resources: ResourceItem[];
}

type AreaFilter = 'Todas' | 'Science' | 'Social Studies';

export function ScienceSocialTab({
  selectedCourse,
  classPlans,
  resources,
}: ScienceSocialTabProps) {
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('Todas');
  const [courseFilter, setCourseFilter] = useState<CourseFilter>(selectedCourse);

  const [lastSyncedCourse, setLastSyncedCourse] = useState<CourseId>(selectedCourse);
  if (lastSyncedCourse !== selectedCourse) {
    setLastSyncedCourse(selectedCourse);
    if (courseFilter !== 'Todos') {
      setCourseFilter(selectedCourse);
    }
  }

  const filteredPlans = useMemo(() => {
    return classPlans.filter((plan) => {
      const isTargetArea = plan.materia === 'Science' || plan.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'Todas' && plan.materia !== areaFilter) return false;
      if (courseFilter !== 'Todos' && plan.curso !== courseFilter) return false;
      return true;
    });
  }, [classPlans, areaFilter, courseFilter]);

  const filteredLinks = useMemo(() => {
    return resources.filter((item) => {
      const isTargetArea = item.materia === 'Science' || item.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'Todas' && item.materia !== areaFilter) return false;
      if (courseFilter !== 'Todos') {
        const matches =
          item.cursos.length === 0 ||
          item.cursos.includes('Todos') ||
          item.cursos.includes(courseFilter);
        if (!matches) return false;
      }
      return true;
    });
  }, [resources, areaFilter, courseFilter]);

  return (
    <div className="space-y-8 sm:space-y-10 fade-in">
      {/* Header */}
      <div className="space-y-2 border-b border-brand-borderLight pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
          Material Didáctico Interactivo · 5to a 7mo EGB
        </p>
        <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
          Science & Social Studies
        </h2>
        <p className="text-sm sm:text-base text-brand-grayMuted max-w-2xl leading-relaxed">
          Consulta las unidades en curso y accede directamente a los enlaces de material didáctico,
          videos, juegos interactivos y guías de estudio publicadas desde Notion.
        </p>
      </div>

      {/* Filters */}
      <div className="saas-card p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
            Área
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(['Todas', 'Science', 'Social Studies'] as const).map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setAreaFilter(area)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                  areaFilter === area
                    ? 'bg-brand-orange text-white border-brand-orange'
                    : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-orange/50'
                }`}
              >
                {area === 'Science' && <FlaskConical className="w-3.5 h-3.5" />}
                {area === 'Social Studies' && <Globe2 className="w-3.5 h-3.5" />}
                <span>{area}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
            Curso
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCourseFilter('Todos')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                courseFilter === 'Todos'
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
              }`}
            >
              Todos
            </button>
            {COURSES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCourseFilter(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  courseFilter === c
                    ? 'bg-brand-dark text-white border-brand-dark'
                    : 'bg-brand-bgLight text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Block 1: Enlaces de Material Didáctico (from Notion) */}
      <section aria-labelledby="scisoc-links-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Enlaces y Actividades
            </p>
            <h3 id="scisoc-links-heading" className="font-serif-title text-3xl text-brand-dark mt-0.5">
              Material didáctico
            </h3>
          </div>
          <span className="text-xs text-brand-grayMuted">
            {filteredLinks.length} {filteredLinks.length === 1 ? 'enlace' : 'enlaces'}
          </span>
        </div>

        {filteredLinks.length === 0 ? (
          <div className="saas-card p-8 sm:p-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center mx-auto">
              <Compass className="w-5 h-5 text-brand-orange" />
            </div>
            <h4 className="font-serif-title text-2xl sm:text-3xl text-brand-dark">
              Material didáctico en actualización
            </h4>
            <p className="text-sm text-brand-grayMuted max-w-lg mx-auto leading-relaxed">
              Aún no se han publicado enlaces didácticos para{' '}
              <strong>{areaFilter === 'Todas' ? 'Science y Social Studies' : areaFilter}</strong>
              {courseFilter !== 'Todos' ? ` en ${courseFilter}` : ''}. Cuando el docente agregue
              un link (Wordwall, Genially, videos, simuladores o PDFs) en Notion, aparecerá aquí al
              instante.
            </p>
            {courseFilter !== 'Todos' && (
              <button
                type="button"
                onClick={() => setCourseFilter('Todos')}
                className="btn-action text-xs mt-2"
              >
                Ver todos los cursos
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLinks.map((item) => {
              const url = getResourcePrimaryUrl(item);
              const badge = getResourceFileBadge(item);
              const isScience = item.materia === 'Science';

              return (
                <article
                  key={item.id}
                  className="saas-card saas-card-interactive p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                            isScience
                              ? 'bg-amber-50 text-amber-800 border border-amber-200/70'
                              : 'bg-purple-50 text-purple-800 border border-purple-200/70'
                          }`}
                        >
                          {isScience ? (
                            <FlaskConical className="w-3 h-3" />
                          ) : (
                            <Globe2 className="w-3 h-3" />
                          )}
                          {item.materia}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-brand-bgLight border border-brand-borderLight text-brand-grayMuted">
                          {item.tipo || badge}
                        </span>
                      </div>
                      {item.fecha && (
                        <time className="text-xs text-brand-grayMuted">
                          {formatShortDate(item.fecha)}
                        </time>
                      )}
                    </div>

                    <h4 className="text-lg font-semibold text-brand-dark leading-snug">
                      {item.titulo}
                    </h4>

                    {item.descripcion && (
                      <p className="text-sm text-brand-grayMuted leading-relaxed">
                        {item.descripcion}
                      </p>
                    )}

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

                  {url && (
                    <div className="pt-4 border-t border-brand-borderLight/70 flex flex-wrap gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-orange-primary flex-1 text-xs sm:text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Abrir material</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      {(item.esLocal || item.tipo === 'Imprimible') && (
                        <button
                          type="button"
                          onClick={() => printResource(item)}
                          className="btn-action text-xs sm:text-sm"
                        >
                          <Printer className="w-4 h-4 text-brand-orange" />
                          <span>Imprimir</span>
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Block 2: Temas de Clase (Science & Social Studies) */}
      <section aria-labelledby="scisoc-topics-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Unidades del currículo
            </p>
            <h3 id="scisoc-topics-heading" className="font-serif-title text-3xl text-brand-dark mt-0.5">
              Temas activos en clase
            </h3>
          </div>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="saas-card p-6 text-center text-sm text-brand-grayMuted">
            No hay unidades registradas para este filtro todavía. Prueba seleccionando “Todos” los
            cursos.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <div key={plan.id} className="saas-card p-5 sm:p-6 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-bgLight border border-brand-borderLight text-brand-grayDark">
                      {plan.curso} · {plan.materia}
                    </span>
                    <span className="text-xs font-medium text-brand-grayMuted">{plan.estado}</span>
                  </div>
                  <h4 className="text-base font-semibold text-brand-dark leading-snug">
                    {plan.tema}
                  </h4>
                </div>
                {plan.libro && (
                  <div className="pt-3 border-t border-brand-borderLight/70 flex items-center gap-2 text-xs text-brand-grayMuted">
                    <BookOpen className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                    <span>{plan.libro}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
