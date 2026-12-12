import { ExternalLink, Volume2 } from 'lucide-react';
import {
  GRADE_LABELS,
  type ClassPlanItem,
  type DetailViewId,
  type GradeId,
  type MonthlyRoutine,
  type NoticeItem,
  type SpellingBeeWord,
} from '../types';
import { speakEnglish } from '../data/wordDictionary';
import { WhiteBowIcon } from './FestiveChrome';

interface GradeOverviewProps {
  grade: GradeId;
  routine: MonthlyRoutine | null;
  classPlans: ClassPlanItem[];
  notices: NoticeItem[];
  maslowWords: SpellingBeeWord[];
  resourceCount: number;
  onOpenDetail: (view: DetailViewId) => void;
}

export function GradeOverview({
  grade,
  routine,
  classPlans,
  notices,
  maslowWords,
  resourceCount,
  onOpenDetail,
}: GradeOverviewProps) {
  const getStatusBadge = (estado: string) => {
    const lower = estado.toLowerCase();
    if (lower.includes('completado')) {
      return {
        label: 'Completado',
        className: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (lower.includes('progreso')) {
      return {
        label: 'En progreso',
        className: 'bg-light-primary-container text-light-on-primary-container',
      };
    }
    return {
      label: 'Sin empezar',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Page Header — Identical Stitch Rhythm */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src="./images/holiday-gift.png"
            alt="Ilustración navideña"
            className="comic-bw w-20 h-20 object-contain shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              {GRADE_LABELS[grade]}
            </h1>
            <p className="font-body text-base text-light-on-surface-variant">
              Temas de clase, canción interactiva del mes, trabalenguas y práctica semanal.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Monthly Song & Tongue Twister Row — Exact 2-Card Stitch Layout */}
      {routine && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Song of the Month */}
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      music_note
                    </span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Song of the Month
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold">
                  {routine.mes}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <p className="font-headline text-xl font-bold text-light-on-surface">
                  {routine.cancion}
                  {routine.artista ? ` — ${routine.artista}` : ''}
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Acerca el mouse o haz clic en cada palabra de la letra para ver su significado y
                  un ejemplo de uso.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
              {routine.youtubeUrl ? (
                <a
                  href={routine.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-sm font-bold text-light-secondary hover:underline"
                >
                  <span>Escuchar en YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="font-label text-sm font-bold text-light-secondary">
                  Letra interactiva
                </span>
              )}

              <button
                type="button"
                onClick={() => onOpenDetail('lyrics')}
                className="group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full bg-light-surface-container-lowest border border-light-primary text-light-primary font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary transition-colors shrink-0"
              >
                <span>Ver letra</span>
                <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Tongue Twister of the Month */}
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      record_voice_over
                    </span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Tongue Twister
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
                  {routine.mes}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <p className="font-headline text-lg font-bold text-light-on-surface leading-snug">
                  “{routine.tongueTwister}”
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Escucha la pronunciación en inglés y haz clic en cada palabra para practicar.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => speakEnglish(routine.tongueTwister, 0.85)}
                className="inline-flex items-center gap-1.5 font-label text-sm font-bold text-light-on-surface-variant hover:text-light-primary transition-colors"
              >
                <Volume2 className="w-4 h-4 text-light-primary" />
                <span>Escuchar</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDetail('lyrics')}
                className="group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full bg-light-surface-container-lowest border border-light-primary text-light-primary font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary transition-colors shrink-0"
              >
                <span>Practicar</span>
                <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
              </button>
            </div>
          </article>
        </section>
      )}

      {/* 2. Temas de Clase & Accesos a Detalle — Exact Stitch 2nd Card Layout */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Temas de Clase y Materias
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Unidades activas para {GRADE_LABELS[grade]}. Abre una sección para ver más detalle o
              materiales.
            </p>
          </div>

          {/* Clean Stitch Segmented Pills to Open Detail Views On Demand */}
          <div
            className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant self-start sm:self-auto shrink-0"
            role="group"
            aria-label="Secciones detalladas"
          >
            <button
              type="button"
              onClick={() => onOpenDetail('flyers')}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold text-light-on-surface-variant hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap"
            >
              Flyers A1
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail('science-social')}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold text-light-on-surface-variant hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap"
            >
              Science &amp; Social
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail('recursos')}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold text-light-on-surface-variant hover:bg-light-primary hover:text-light-on-primary transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Recursos</span>
              {resourceCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-light-primary-container text-light-primary leading-none">
                  {resourceCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {classPlans.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant py-4">
              Los temas de {GRADE_LABELS[grade]} aparecerán aquí una vez se suban en Notion.
            </p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                  <th className="py-3 pr-4">Paralelo</th>
                  <th className="py-3 pr-4">Materia</th>
                  <th className="py-3 pr-4">Unidad Actual</th>
                  <th className="py-3 pr-4">Libro</th>
                  <th className="py-3 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-sm">
                {classPlans.map((row) => {
                  const badge = getStatusBadge(row.estado);
                  return (
                    <tr key={row.id}>
                      <td className="py-3.5 pr-4 font-bold text-light-on-surface whitespace-nowrap">
                        {row.curso}
                      </td>
                      <td className="py-3.5 pr-4 text-light-on-surface whitespace-nowrap">
                        {row.materia}
                      </td>
                      <td className="py-3.5 pr-4 text-light-on-surface-variant">{row.tema}</td>
                      <td className="py-3.5 pr-4 text-light-on-surface-variant">
                        {row.libro || '—'}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full font-label text-xs font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Minimal Notice Strip (Only if notices exist for this grade) */}
        {notices.length > 0 && (
          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2">
            {notices.slice(0, 2).map((notice) => (
              <div
                key={notice.id}
                className="px-4 py-3 rounded-md bg-light-background border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
                    {notice.categoria}
                  </span>
                  <span className="font-bold text-light-on-surface">{notice.titulo}:</span>
                  <span className="text-light-on-surface-variant">{notice.resumen}</span>
                </div>
                {notice.enlace && (
                  <a
                    href={notice.enlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-light-primary hover:underline shrink-0"
                  >
                    Abrir ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Spelling Bee — Maslow — Exact Stitch 3rd Card Layout */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Spelling Bee — Maslow
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {maslowWords.length === 0
                ? 'Lista de palabras vacía (Maslow) — se activará automáticamente en cuanto se agreguen las palabras.'
                : `${maslowWords.length} palabras activas listas para practicar pronunciación y deletreo.`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail('spelling-bee')}
            className="group gift-btn relative inline-flex items-center justify-center gap-2 px-6 pr-10 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold transition-colors hover:opacity-95 shrink-0"
          >
            <span>Open Spelling Trainer</span>
            <WhiteBowIcon className="absolute right-3 w-5 h-5" />
          </button>
        </div>

        {maslowWords.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {maslowWords.map((w) => (
              <div
                key={w.id}
                className="px-3.5 py-2.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-1.5"
              >
                <span className="font-label text-sm font-bold text-light-on-surface truncate">
                  {w.palabra}
                </span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-secondary shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
