import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  BookCheck,
  BookOpen,
  Clock,
  ExternalLink,
  FlaskConical,
  Link2,
  Mail,
  Pin,
  Printer,
  Sparkles,
} from 'lucide-react';
import type {
  ClassPlanItem,
  ContactItem,
  CourseId,
  MonthlyRoutine,
  NoticeCategory,
  NoticeItem,
  TabId,
} from '../types';
import { formatShortDate } from '../utils/format';
import { InteractiveLyricsCard } from './InteractiveLyricsCard';

interface HomeTabProps {
  selectedCourse: CourseId;
  notices: NoticeItem[];
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  contacts: ContactItem[];
  resourceCount: number;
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

function getStatusDisplay(estado: string): { label: string; badgeClass: string } {
  const normalized = estado.toLowerCase();
  if (normalized.includes('progreso')) {
    return {
      label: 'En clase ahora',
      badgeClass: 'bg-light-primary-container text-light-on-primary-container',
    };
  }
  if (normalized.includes('completado')) {
    return {
      label: 'Completado',
      badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    };
  }
  return {
    label: 'Próximamente',
    badgeClass: 'bg-light-surface-container text-light-on-surface-variant',
  };
}

function getContactIcon(tipo: string) {
  switch (tipo) {
    case 'Contacto':
      return Mail;
    case 'Horario':
      return Clock;
    case 'Regla de Clase':
      return BookCheck;
    default:
      return Link2;
  }
}

export function HomeTab({
  selectedCourse,
  notices,
  classPlans,
  routine,
  contacts,
  resourceCount,
  onNavigateTab,
}: HomeTabProps) {
  const sortedContacts = [...contacts].sort((a, b) => a.orden - b.orden);

  return (
    <div className="space-y-12 sm:space-y-16 fade-in">
      {/* 4 Clean Parent & Student Quick Access Cards */}
      <section aria-label="Accesos rápidos" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('spelling-bee')}
          className="saas-card saas-card-interactive p-5 sm:p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-orange">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Maslow · Práctica</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Spelling Bee
            </h2>
            <p className="text-xs sm:text-sm text-brand-grayMuted leading-relaxed">
              Espacio interactivo de deletreo para Maslow, listo para practicar cuando se carguen
              las palabras.
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-brand-orange text-white flex items-center justify-center shrink-0 group-hover:bg-brand-orangeHover transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('flyers')}
          className="saas-card saas-card-interactive p-5 sm:p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
              <Award className="w-3.5 h-3.5 text-brand-orange" />
              <span>Examen Internacional</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Flyers A1
            </h2>
            <p className="text-xs sm:text-sm text-brand-grayMuted leading-relaxed">
              Guía de partes del examen, vocabulario con audio, mini quiz interactivo y simulacros.
            </p>
          </div>
          <span className="w-9 h-9 rounded-full border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-dark group-hover:border-brand-orange group-hover:text-brand-orange transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('science-social')}
          className="saas-card saas-card-interactive p-5 sm:p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
              <FlaskConical className="w-3.5 h-3.5 text-brand-orange" />
              <span>Material Didáctico</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Science & Social
            </h2>
            <p className="text-xs sm:text-sm text-brand-grayMuted leading-relaxed">
              Unidades activas y enlaces didácticos interactivos para {selectedCourse}.
            </p>
          </div>
          <span className="w-9 h-9 rounded-full border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-dark group-hover:border-brand-orange group-hover:text-brand-orange transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('recursos')}
          className="saas-card saas-card-interactive p-5 sm:p-6 text-left flex items-start justify-between gap-4 group"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
              <Printer className="w-3.5 h-3.5 text-brand-orange" />
              <span>Imprimir en Casa</span>
            </div>
            <h2 className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-tight">
              Recursos de {selectedCourse}
            </h2>
            <p className="text-xs sm:text-sm text-brand-grayMuted leading-relaxed">
              {resourceCount > 0
                ? `${resourceCount} ${
                    resourceCount === 1 ? 'material listo' : 'materiales listos'
                  } para descargar e imprimir.`
                : 'Hojas de trabajo, guías y fichas descargables ordenadas por curso y materia.'}
            </p>
          </div>
          <span className="w-9 h-9 rounded-full border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-dark group-hover:border-brand-orange group-hover:text-brand-orange transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* Interactive Song of the Month (Snowman by Sia) & Tongue Twister */}
      {routine && <InteractiveLyricsCard routine={routine} />}

      {/* Class Topics for Parents */}
      <section aria-labelledby="temas-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Contenidos · {selectedCourse}
            </p>
            <h2 id="temas-heading" className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5">
              Temas de clase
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
              Los temas de cada materia aparecerán aquí una vez se suban en Notion.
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
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${status.badgeClass}`}>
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

      {/* Avisos para Padres */}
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
          </div>
        ) : (
          <div className="space-y-3">
            {notices.map((notice) => (
              <article
                key={notice.id}
                className={`saas-card p-5 sm:p-6 ${notice.fijado ? 'border-brand-dark/20' : ''}`}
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
                    <span className="text-[11px] font-medium text-brand-grayMuted">
                      {notice.cursos.includes('Todos') ? 'Todos los cursos' : notice.cursos.join(' · ')}
                    </span>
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

      {/* Información y Contacto (Compact Parent Directory) */}
      {sortedContacts.length > 0 && (
        <section id="contacto-info" aria-labelledby="contacto-heading" className="space-y-5">
          <div className="border-b border-brand-borderLight pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Guía para Padres
            </p>
            <h2 id="contacto-heading" className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5">
              Información y contacto
            </h2>
          </div>

          <div className="space-y-3">
            {sortedContacts.map((item) => {
              const Icon = getContactIcon(item.tipo);
              return (
                <div
                  key={item.id}
                  className="saas-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-orange mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
                        {item.tipo}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-brand-dark">
                        {item.elemento}
                      </h3>
                      {item.detalle && (
                        <p className="text-xs sm:text-sm text-brand-grayMuted leading-relaxed">
                          {item.detalle}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.enlace && (
                    <a
                      href={item.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-action text-xs shrink-0 self-start sm:self-center"
                    >
                      <span>Abrir</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-brand-orange" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
