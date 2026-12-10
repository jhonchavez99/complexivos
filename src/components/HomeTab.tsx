import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  ExternalLink,
  Music,
  Pin,
  Printer,
  Sparkles,
} from 'lucide-react';
import type {
  ClassPlanItem,
  CourseId,
  MonthlyRoutine,
  NoticeCategory,
  NoticeItem,
  TabId,
} from '../types';
import { formatShortDate } from '../utils/format';

interface HomeTabProps {
  selectedCourse: CourseId;
  notices: NoticeItem[];
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  resourceCount: number;
  spellingBeeUrl: string;
  onNavigateTab: (tab: TabId) => void;
}

function getCategoryStyle(category: NoticeCategory): string {
  switch (category) {
    case 'Importante':
      return 'bg-brand-orange/10 text-brand-orange';
    case 'Examen':
      return 'bg-amber-50 text-amber-800 border border-amber-200/70';
    case 'Tarea / Recordatorio':
      return 'bg-zinc-100 text-brand-dark';
    case 'Evento':
      return 'bg-sky-50 text-sky-800 border border-sky-200/60';
    default:
      return 'bg-brand-bgLight text-brand-grayMuted border border-brand-borderLight';
  }
}

function getStatusDisplay(estado: string): { label: string; dotClass: string } {
  const normalized = estado.toLowerCase();
  if (normalized.includes('progreso')) {
    return { label: 'En clase ahora', dotClass: 'bg-brand-orange' };
  }
  if (normalized.includes('completado')) {
    return { label: 'Completado', dotClass: 'bg-emerald-500' };
  }
  return { label: 'Próximamente', dotClass: 'bg-zinc-300' };
}

export function HomeTab({
  selectedCourse,
  notices,
  classPlans,
  routine,
  resourceCount,
  spellingBeeUrl,
  onNavigateTab,
}: HomeTabProps) {
  return (
    <div className="space-y-12 sm:space-y-16 fade-in">
      {/* Quick Parent Shortcuts (2 clean cards) */}
      <section aria-label="Accesos directos" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('recursos')}
          className="saas-card saas-card-interactive p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
              <Printer className="w-3.5 h-3.5 text-brand-orange" />
              <span>Material Imprimible</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Recursos de {selectedCourse}
            </h2>
            <p className="text-sm text-brand-grayMuted leading-relaxed">
              {resourceCount > 0
                ? `${resourceCount} ${
                    resourceCount === 1 ? 'material listo' : 'materiales listos'
                  } para descargar e imprimir en casa.`
                : 'Hojas de trabajo, guías de estudio y material para imprimir en casa.'}
            </p>
          </div>
          <span className="w-10 h-10 rounded-full border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-dark group-hover:border-brand-orange group-hover:text-brand-orange transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <a
          href={spellingBeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="saas-card saas-card-interactive p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-orange">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Práctica Interactiva</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Spelling Bee Practice
            </h2>
            <p className="text-sm text-brand-grayMuted leading-relaxed">
              Escucha pronunciación en inglés y practica deletreo desde el celular o la computadora.
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 group-hover:bg-brand-orangeHover transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </a>
      </section>

      {/* Section 1: Avisos para Padres */}
      <section aria-labelledby="avisos-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Comunicados · {selectedCourse}
            </p>
            <h2 id="avisos-heading" className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5">
              Avisos importantes
            </h2>
          </div>
          <span className="text-xs font-medium text-brand-grayMuted">
            {notices.length} {notices.length === 1 ? 'aviso' : 'avisos'}
          </span>
        </div>

        {notices.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-2">
            <Bell className="w-5 h-5 text-brand-grayMuted mx-auto" />
            <p className="text-sm font-medium text-brand-dark">
              No hay avisos pendientes para {selectedCourse}.
            </p>
            <p className="text-xs text-brand-grayMuted">
              Los nuevos comunicados y recordatorios aparecerán aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notices.map((notice) => (
              <article
                key={notice.id}
                className={`saas-card p-5 sm:p-6 transition-all ${
                  notice.fijado ? 'border-brand-dark/20' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.fijado && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-orange">
                        <Pin className="w-3 h-3" />
                        Fijado
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getCategoryStyle(
                        notice.categoria
                      )}`}
                    >
                      {notice.categoria}
                    </span>
                    {notice.cursos.includes('Todos') ? (
                      <span className="text-[11px] font-medium text-brand-grayMuted">
                        Todos los cursos
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-brand-grayMuted">
                        {notice.cursos.join(' · ')}
                      </span>
                    )}
                  </div>
                  {notice.fecha && (
                    <time className="text-xs text-brand-grayMuted">
                      {formatShortDate(notice.fecha)}
                    </time>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-brand-dark tracking-tight">
                  {notice.titulo}
                </h3>

                {notice.resumen && (
                  <p className="mt-1.5 text-sm text-brand-grayMuted leading-relaxed">
                    {notice.resumen}
                  </p>
                )}

                {notice.enlace && (
                  <div className="mt-4">
                    <a
                      href={notice.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange hover:text-brand-orangeHover transition-colors"
                    >
                      <span>Abrir enlace relacionado</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Temas actuales de clase (from Notion Planificación) */}
      <section aria-labelledby="temas-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Contenidos · {selectedCourse}
            </p>
            <h2 id="temas-heading" className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5">
              ¿Qué estamos viendo en clase?
            </h2>
          </div>
        </div>

        {classPlans.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-2">
            <BookOpen className="w-5 h-5 text-brand-grayMuted mx-auto" />
            <p className="text-sm font-medium text-brand-dark">
              Temas en actualización para {selectedCourse}.
            </p>
            <p className="text-xs text-brand-grayMuted">
              Pronto verás aquí las unidades y libros de referencia activos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classPlans.map((plan) => {
              const status = getStatusDisplay(plan.estado);
              return (
                <div key={plan.id} className="saas-card p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-bgLight border border-brand-borderLight text-brand-grayDark">
                        {plan.materia}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-grayMuted">
                        <span className={`w-2 h-2 rounded-full ${status.dotClass}`} />
                        {status.label}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-brand-dark leading-snug">
                      {plan.tema}
                    </h3>
                  </div>

                  {plan.libro && (
                    <div className="pt-3 border-t border-brand-borderLight/70 flex items-center gap-2 text-xs text-brand-grayMuted">
                      <BookOpen className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                      <span className="truncate">{plan.libro}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Rutina Mensual (Rendered cleanly only when populated in Notion) */}
      {routine && (routine.tongueTwister || routine.youtubeUrl || routine.letra) && (
        <section aria-labelledby="rutina-heading" className="space-y-5">
          <div className="flex items-end justify-between gap-4 border-b border-brand-borderLight pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
                Práctica en casa · {routine.mes || 'Mes actual'}
              </p>
              <h2 id="rutina-heading" className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5">
                Canción y Trabalenguas
              </h2>
            </div>
          </div>

          <div className="saas-card p-6 sm:p-8 space-y-6">
            {routine.tongueTwister && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
                  Tongue Twister del mes
                </span>
                <p className="font-serif-title italic text-2xl sm:text-3xl text-brand-dark leading-snug">
                  “{routine.tongueTwister}”
                </p>
              </div>
            )}

            {routine.youtubeUrl && (
              <div>
                <a
                  href={routine.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-action"
                >
                  <Music className="w-4 h-4 text-brand-orange" />
                  <span>Escuchar canción del mes en YouTube</span>
                  <ArrowUpRight className="w-4 h-4 text-brand-grayMuted" />
                </a>
              </div>
            )}

            {routine.letra && (
              <details className="pt-4 border-t border-brand-borderLight">
                <summary className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-grayMuted cursor-pointer hover:text-brand-dark transition-colors">
                  Ver letra completa de la canción
                </summary>
                <p className="mt-3 text-sm text-brand-grayDark whitespace-pre-line leading-relaxed">
                  {routine.letra}
                </p>
              </details>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
