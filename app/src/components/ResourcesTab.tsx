import { useMemo, useState } from 'react';
import { Download, Printer, Search, X } from 'lucide-react';
import { SUBJECTS, type GradeId, type ResourceItem } from '../types';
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

export function ResourcesTab({ selectedGrade, resources }: ResourcesTabProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources
      .filter((item) => {
        if (!matchesGrade(item.cursos, selectedGrade)) return false;
        if (subjectFilter !== 'All' && item.materia !== subjectFilter) return false;
        if (q) {
          const haystack = `${item.titulo} ${item.descripcion} ${item.materia}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));
  }, [resources, selectedGrade, subjectFilter, searchQuery]);

  return (
    <div className="space-y-6 fade-in">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
        Printable Resources
      </h1>

      <div className="saas-card p-5 space-y-4 no-print">
        <div className="relative">
          <Search className="w-4 h-4 text-light-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            aria-label="Search printable resources"
            className="saas-input w-full pl-11 pr-10 py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...SUBJECTS] as const).map((subject) => (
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

      {filteredResources.length === 0 ? (
        <div className="saas-card p-8 text-center text-sm font-bold text-light-on-surface-variant">
          No printable resources yet.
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
                  <h2 className="text-lg font-bold text-light-on-surface">{item.titulo}</h2>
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
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => printResource(item)}
                      className="btn-action flex-1 text-xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-light-primary" />
                      <span>Print</span>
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
