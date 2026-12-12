import { useMemo, useState } from 'react';
import { Download, FileText, Printer, Search, X } from 'lucide-react';
import {
  GRADE_LABELS,
  GRADES,
  SUBJECTS,
  type GradeId,
  type ResourceItem,
} from '../types';
import {
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  matchesGrade,
  printResource,
} from '../utils/format';

interface ResourcesTabProps {
  selectedGrade: GradeId;
  resources: ResourceItem[];
}

type GradeFilter = 'all' | GradeId;

export function ResourcesTab({ selectedGrade, resources }: ResourcesTabProps) {
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>(selectedGrade);
  const [subjectFilter, setSubjectFilter] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [lastSyncedGrade, setLastSyncedGrade] = useState<GradeId>(selectedGrade);
  if (lastSyncedGrade !== selectedGrade) {
    setLastSyncedGrade(selectedGrade);
    if (gradeFilter !== 'all') {
      setGradeFilter(selectedGrade);
    }
  }

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources
      .filter((item) => {
        if (gradeFilter !== 'all' && !matchesGrade(item.cursos, gradeFilter)) {
          return false;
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
  }, [resources, gradeFilter, subjectFilter, searchQuery]);

  const hasActiveFilters =
    gradeFilter !== 'all' || subjectFilter !== 'Todas' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-8 fade-in">
      <div className="space-y-1 border-b border-light-outline-variant pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-light-primary">
          Biblioteca Imprimible
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
          Recursos para imprimir
        </h2>
        <p className="text-sm sm:text-base text-light-on-surface-variant">
          Descarga o imprime directamente hojas de trabajo, guías de estudio y materiales de apoyo.
        </p>
      </div>

      {/* Filters */}
      <div className="saas-card p-5 space-y-5 no-print">
        <div className="relative">
          <Search className="w-4 h-4 text-light-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar hoja de trabajo, unidad o tema..."
            aria-label="Buscar recursos imprimibles"
            className="saas-input w-full pl-11 pr-10 py-3 text-sm text-light-on-surface placeholder:text-light-on-surface-variant"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant block">
              Materia
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['Todas', ...SUBJECTS] as const).map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setSubjectFilter(subject)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    subjectFilter === subject
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filteredResources.length === 0 ? (
        <div className="saas-card p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-light-background border border-light-outline-variant flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5 text-light-on-surface-variant" />
          </div>
          <h3 className="font-display text-2xl font-bold text-light-on-surface">
            {resources.length === 0
              ? 'Próximamente habrá material imprimible'
              : 'Sin recursos para este filtro'}
          </h3>
          <p className="text-sm text-light-on-surface-variant max-w-md mx-auto">
            {resources.length === 0
              ? 'Cuando el docente publique guías o fichas para imprimir en Notion, aparecerán automáticamente aquí.'
              : 'Prueba seleccionando All Grades o limpiando el buscador.'}
          </p>
          {resources.length > 0 && hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setGradeFilter('all');
                setSubjectFilter('Todas');
                setSearchQuery('');
              }}
              className="btn-action text-xs"
            >
              Ver todos los recursos
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((item) => {
            const primaryUrl = getResourcePrimaryUrl(item);
            const badge = getResourceFileBadge(item);

            return (
              <article key={item.id} className="saas-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-primary-container text-light-on-primary-container">
                      {item.materia} · {badge}
                    </span>
                    {item.fecha && (
                      <time className="text-xs text-light-on-surface-variant">
                        {formatShortDate(item.fecha)}
                      </time>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-light-on-surface">{item.titulo}</h3>
                  {item.descripcion && (
                    <p className="text-sm text-light-on-surface-variant">{item.descripcion}</p>
                  )}
                </div>

                {primaryUrl && (
                  <div className="pt-4 border-t border-light-outline-variant flex flex-wrap gap-2 no-print">
                    <a
                      href={primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={item.esLocal ? item.archivoNombre || undefined : undefined}
                      className="btn-orange-primary flex-1 text-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Ver / Descargar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => printResource(item)}
                      className="btn-action flex-1 text-xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-light-primary" />
                      <span>Imprimir</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
