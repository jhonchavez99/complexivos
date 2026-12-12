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
  GRADE_LABELS,
  GRADES,
  type ClassPlanItem,
  type GradeId,
  type ResourceItem,
} from '../types';
import {
  courseBelongsToGrade,
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  matchesGrade,
  printResource,
} from '../utils/format';

interface ScienceSocialTabProps {
  selectedGrade: GradeId;
  classPlans: ClassPlanItem[];
  resources: ResourceItem[];
  initialArea?: 'Todas' | 'Science' | 'Social Studies';
}

type AreaFilter = 'Todas' | 'Science' | 'Social Studies';
type GradeFilter = 'all' | GradeId;

export function ScienceSocialTab({
  selectedGrade,
  classPlans,
  resources,
  initialArea = 'Todas',
}: ScienceSocialTabProps) {
  const [areaFilter, setAreaFilter] = useState<AreaFilter>(initialArea);
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>(selectedGrade);

  const [lastSyncedGrade, setLastSyncedGrade] = useState<GradeId>(selectedGrade);
  if (lastSyncedGrade !== selectedGrade) {
    setLastSyncedGrade(selectedGrade);
    if (gradeFilter !== 'all') {
      setGradeFilter(selectedGrade);
    }
  }

  const filteredPlans = useMemo(() => {
    return classPlans.filter((plan) => {
      const isTargetArea = plan.materia === 'Science' || plan.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'Todas' && plan.materia !== areaFilter) return false;
      if (gradeFilter !== 'all' && !courseBelongsToGrade(plan.curso, gradeFilter)) return false;
      return true;
    });
  }, [classPlans, areaFilter, gradeFilter]);

  const filteredLinks = useMemo(() => {
    return resources.filter((item) => {
      const isTargetArea = item.materia === 'Science' || item.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'Todas' && item.materia !== areaFilter) return false;
      if (gradeFilter !== 'all' && !matchesGrade(item.cursos, gradeFilter)) return false;
      return true;
    });
  }, [resources, areaFilter, gradeFilter]);

  return (
    <div className="space-y-8 fade-in">
      <div className="space-y-1 border-b border-light-outline-variant pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-light-primary">
          Material Didáctico Interactivo
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
          Science &amp; Social Studies
        </h2>
        <p className="text-sm sm:text-base text-light-on-surface-variant">
          Unidades en curso y enlaces de material didáctico, videos y actividades desde Notion.
        </p>
      </div>

      {/* Filters */}
      <div className="saas-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant block">
            Área
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(['Todas', 'Science', 'Social Studies'] as const).map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setAreaFilter(area)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors inline-flex items-center gap-1.5 ${
                  areaFilter === area
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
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
          <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant block">
            Grado
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                gradeFilter === 'all'
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
              }`}
            >
              All Grades
            </button>
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  gradeFilter === g
                    ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                    : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
                }`}
              >
                {GRADE_LABELS[g]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Material Didáctico */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-light-outline-variant pb-3">
          <h3 className="font-display text-2xl font-bold text-light-on-surface">
            Material didáctico y enlaces
          </h3>
          <span className="text-xs font-bold text-light-on-surface-variant">
            {filteredLinks.length} {filteredLinks.length === 1 ? 'enlace' : 'enlaces'}
          </span>
        </div>

        {filteredLinks.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center mx-auto">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="font-display text-2xl font-bold text-light-on-surface">
              Material didáctico en actualización
            </h4>
            <p className="text-sm text-light-on-surface-variant max-w-lg mx-auto">
              Cuando agregues enlaces de Science o Social Studies en Notion, aparecerán
              automáticamente aquí listos para abrir.
            </p>
            {gradeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setGradeFilter('all')}
                className="btn-action text-xs"
              >
                Ver todos los grados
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
                  className="saas-card p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          isScience
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        {isScience ? (
                          <FlaskConical className="w-3 h-3" />
                        ) : (
                          <Globe2 className="w-3 h-3" />
                        )}
                        {item.materia} · {item.tipo || badge}
                      </span>
                      {item.fecha && (
                        <time className="text-xs text-light-on-surface-variant">
                          {formatShortDate(item.fecha)}
                        </time>
                      )}
                    </div>
                    <h4 className="text-lg font-bold text-light-on-surface">{item.titulo}</h4>
                    {item.descripcion && (
                      <p className="text-sm text-light-on-surface-variant">{item.descripcion}</p>
                    )}
                  </div>

                  {url && (
                    <div className="pt-4 border-t border-light-outline-variant flex flex-wrap gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-orange-primary flex-1 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir material</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      {(item.esLocal || item.tipo === 'Imprimible') && (
                        <button
                          type="button"
                          onClick={() => printResource(item)}
                          className="btn-action text-xs"
                        >
                          <Printer className="w-3.5 h-3.5 text-light-primary" />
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

      {/* Active Curriculum Topics */}
      <section className="space-y-4">
        <div className="border-b border-light-outline-variant pb-3">
          <h3 className="font-display text-2xl font-bold text-light-on-surface">
            Temas activos en clase
          </h3>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="saas-card p-6 text-center text-sm text-light-on-surface-variant">
            No hay unidades registradas para este filtro todavía.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <div key={plan.id} className="saas-card p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-background border border-light-outline-variant text-light-on-surface">
                      {plan.curso} · {plan.materia}
                    </span>
                    <span className="text-xs font-bold text-light-secondary">{plan.estado}</span>
                  </div>
                  <h4 className="text-base font-bold text-light-on-surface">{plan.tema}</h4>
                </div>
                {plan.libro && (
                  <div className="pt-3 border-t border-light-outline-variant flex items-center gap-2 text-xs text-light-on-surface-variant">
                    <BookOpen className="w-3.5 h-3.5 text-light-primary shrink-0" />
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
