import { useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, LockOpen, Music } from 'lucide-react';
import type { ClassPlanItem, MonthlyRoutine, SpellingBeeWord, TabId } from '../types';
import { WhiteBowIcon } from './FestiveChrome';

interface CoordinatorTabProps {
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  maslowWords: SpellingBeeWord[];
  onNavigateTab: (tab: TabId) => void;
}

type MonthKey = 'oct' | 'nov' | 'dec';
type GradeFilter = 'all' | '5to' | '6to' | '7mo';

/** Crisp local Peanuts-inspired festive beagle & tree SVG (never blocked by CORS/ORB) */
function HolidayGuardIllustration() {
  return (
    <svg
      className="peanuts-bw w-36 h-36"
      viewBox="0 0 160 160"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Ilustración navideña de guardia de coordinación junto a un pino decorado"
    >
      {/* Pine Tree */}
      <path d="M114 34L90 76h48L114 34z" fill="#E6F2EC" stroke="#1F5E3B" strokeWidth="2.5" />
      <path d="M114 58L84 106h60L114 58z" fill="#E6F2EC" stroke="#1F5E3B" strokeWidth="2.5" />
      <rect x="109" y="106" width="10" height="16" rx="2" fill="#EAE3D8" stroke="#1C1917" strokeWidth="2.2" />
      <path d="M114 23l2.5 5 5.5 1-4 4 1 5.5-5-2.7-5 2.7 1-5.5-4-4 5.5-1z" fill="#FDECEC" stroke="#B45309" strokeWidth="2" />
      <circle cx="106" cy="70" r="3.5" fill="#A62626" />
      <circle cx="122" cy="84" r="3.5" fill="#A62626" />
      <circle cx="102" cy="94" r="3" fill="#B45309" />

      {/* Festive Beagle (Peanuts comic linework) */}
      <ellipse cx="56" cy="124" rx="28" ry="6" fill="#F2EDE4" />
      {/* Body */}
      <path d="M40 94c0-10 8-18 18-18s18 8 18 18v22H40V94z" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.6" />
      {/* Red Scarf */}
      <path d="M41 86c8 5 26 5 34 0v7c-8 4-26 4-34 0v-7z" fill="#A62626" stroke="#1C1917" strokeWidth="2" />
      <path d="M66 91l7 14-8 2-5-13" fill="#A62626" stroke="#1C1917" strokeWidth="2" />
      {/* Head */}
      <ellipse cx="55" cy="64" rx="22" ry="18" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.6" />
      {/* Snout & Nose */}
      <ellipse cx="36" cy="66" rx="11" ry="8" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.6" />
      <circle cx="27" cy="63" r="4.2" fill="#1C1917" />
      {/* Eye & Smile */}
      <circle cx="48" cy="59" r="2.2" fill="#1C1917" />
      <path d="M36 71c4 2 9 2 13-1" stroke="#1C1917" strokeWidth="2" />
      {/* Floppy Black Ear */}
      <ellipse cx="67" cy="72" rx="7" ry="14" transform="rotate(-12 67 72)" fill="#1C1917" />
      {/* Santa Hat */}
      <path d="M42 50c4-16 24-22 36-10l6 12-42-2z" fill="#A62626" stroke="#1C1917" strokeWidth="2.4" />
      <rect x="38" y="47" width="38" height="8" rx="4" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.2" />
      <circle cx="84" cy="52" r="5" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.2" />
      {/* Paws */}
      <ellipse cx="46" cy="118" rx="7" ry="4.5" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.2" />
      <ellipse cx="68" cy="118" rx="7" ry="4.5" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.2" />
    </svg>
  );
}

function HolidayGiftIllustration() {
  return (
    <svg
      className="peanuts-bw w-20 h-20 shrink-0"
      viewBox="0 0 96 96"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Regalo navideño de coordinación"
    >
      <rect x="18" y="42" width="60" height="38" rx="8" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2.6" />
      <rect x="14" y="30" width="68" height="14" rx="5" fill="#FDECEC" stroke="#A62626" strokeWidth="2.6" />
      <path d="M48 30v50" stroke="#A62626" strokeWidth="5" />
      <path d="M48 30c-11-13-25-6-20 5 3 7 13 4 20-5z" fill="#E6F2EC" stroke="#1F5E3B" strokeWidth="2.4" />
      <path d="M48 30c11-13 25-6 20 5-3 7-13 4-20-5z" fill="#E6F2EC" stroke="#1F5E3B" strokeWidth="2.4" />
      <circle cx="48" cy="30" r="4" fill="#A62626" stroke="#1C1917" strokeWidth="2" />
    </svg>
  );
}

export function CoordinatorTab({
  classPlans,
  routine,
  maslowWords,
  onNavigateTab,
}: CoordinatorTabProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [activeMonth, setActiveMonth] = useState<MonthKey>('dec');
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [songApproved, setSongApproved] = useState(false);
  const [twisterApproved, setTwisterApproved] = useState(false);

  const monthRecords = useMemo(
    () => ({
      oct: {
        label: 'Octubre',
        songTitle: 'Autumn Leaves & Warm-Up Song',
        songFocus: 'Enfoque: vocabulario de estaciones y ritmo en 5to–7mo EGB.',
        songStatus: 'Completado (4 semanas)',
        songUrl: null as string | null,
        twisterQuote: '"Crisp copper crowns crackled quietly in the cool breeze."',
        twisterFocus: 'Objetivo fonético: grupos /kr/ y /kw/ — 91% fluidez.',
        twisterStatus: '91% fluidez',
      },
      nov: {
        label: 'Noviembre',
        songTitle: 'Count On Me (Acoustic Warm-Up)',
        songFocus: 'Enfoque: phrasal verbs y pronunciación clara de vocales.',
        songStatus: 'Completado (4 semanas)',
        songUrl: null as string | null,
        twisterQuote: '"Three thoughtful thinkers thanked their teacher Thursday."',
        twisterFocus: 'Objetivo fonético: /θ/ vs /t/ — 88% fluidez.',
        twisterStatus: '88% fluidez',
      },
      dec: {
        label: routine?.mes || 'Diciembre',
        songTitle: routine?.cancion
          ? `${routine.cancion}${routine.artista ? ` — ${routine.artista}` : ''}`
          : 'Snowman — Sia',
        songFocus:
          'Enfoque: letra interactiva palabra por palabra, vocabulario invernal y contracciones (5to–7mo EGB).',
        songStatus: 'Activa en portal (3x / semana)',
        songUrl: routine?.youtubeUrl || null,
        twisterQuote: routine?.tongueTwister
          ? `"${routine.tongueTwister}"`
          : '"She sells seashells by the seashore."',
        twisterFocus: 'Objetivo fonético: sonidos iniciales /s/ y /ʃ/ (sh) con audio normal y lento.',
        twisterStatus: 'Práctica semanal activa',
      },
    }),
    [routine]
  );

  const currentMonth = monthRecords[activeMonth];

  const filteredPlans = useMemo(() => {
    if (gradeFilter === 'all') return classPlans;
    return classPlans.filter((p) => p.curso.startsWith(gradeFilter));
  }, [classPlans, gradeFilter]);

  const handleSubmitPasscode = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === '12345678') {
      setLoginError(false);
      setUnlocked(true);
      setPasscode('');
    } else {
      setLoginError(true);
    }
  };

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

  // PEANUTS & CHRISTMAS LOGIN GATE (Passcode: 12345678)
  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 fade-in">
        <section className="saas-card p-6 sm:p-10 flex flex-col items-center text-center gap-6">
          <HolidayGuardIllustration />

          <div className="space-y-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Holiday Pass
            </h1>
            <p className="text-base text-light-on-surface-variant max-w-md">
              Snoopy cuida el checklist de planificación. Ingresa el código <strong>1–8</strong>{' '}
              para abrir la revisión de coordinación.
            </p>
          </div>

          <form onSubmit={handleSubmitPasscode} className="w-full max-w-sm flex flex-col gap-4" noValidate>
            <label className="w-full">
              <span className="sr-only">Código de coordinación</span>
              <input
                type="password"
                inputMode="numeric"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (loginError) setLoginError(false);
                }}
                placeholder="Ingresa el código..."
                autoComplete="off"
                className="saas-input w-full px-6 py-3.5 text-center text-xl font-bold tracking-widest text-light-on-surface placeholder:text-light-on-surface-variant placeholder:font-normal placeholder:tracking-normal"
              />
            </label>

            {loginError && (
              <p className="text-sm font-bold text-light-error" role="alert">
                Código incorrecto. Intenta los números del 1 al 8.
              </p>
            )}

            <button
              type="submit"
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-bold text-base hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <span className="nordic-ribbon pointer-events-none absolute inset-0" aria-hidden="true">
                <span className="absolute top-0 bottom-0 right-6 w-2 bg-light-surface-container-lowest" />
                <span className="absolute top-1/2 -translate-y-1/2 right-0 w-10 h-1.5 bg-light-surface-container-lowest" />
              </span>
              <LockOpen className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Desbloquear Revisión</span>
            </button>
          </form>
        </section>
      </div>
    );
  }

  // UNLOCKED COORDINATOR REVIEW VIEW
  return (
    <div className="space-y-8 fade-in">
      {/* Header + Month Filter + Lock */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <HolidayGiftIllustration />

          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Review
            </h1>
            <p className="text-base text-light-on-surface-variant">
              Seguimiento de planificación (5to A–7mo B), Spelling Bee Maslow, canción y trabalenguas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant"
            role="group"
            aria-label="Seleccionar mes"
          >
            {(
              [
                ['oct', 'Oct'],
                ['nov', 'Nov'],
                ['dec', 'Dic'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMonth(key)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors ${
                  activeMonth === key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setUnlocked(false)}
            aria-label="Bloquear Revisión de Coordinación"
            title="Bloquear acceso"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 1. Monthly Song & Tongue Twister Tracking */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Song of the Month */}
        <article className="saas-card p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-light-on-surface">Song of the Month</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
                {currentMonth.label}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xl font-bold text-light-on-surface">{currentMonth.songTitle}</p>
              <p className="text-sm text-light-on-surface-variant leading-relaxed">
                {currentMonth.songFocus}
              </p>
              {currentMonth.songUrl && (
                <a
                  href={currentMonth.songUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-light-primary hover:underline pt-1"
                >
                  <span>Ver video oficial en YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="text-sm font-bold text-light-secondary">
              {currentMonth.songStatus}
            </span>
            <button
              type="button"
              onClick={() => setSongApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-bold text-sm transition-colors ${
                songApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{songApproved ? 'Aprobado' : 'Aprobar'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>

        {/* Tongue Twister */}
        <article className="saas-card p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    record_voice_over
                  </span>
                </div>
                <h2 className="text-lg font-bold text-light-on-surface">Tongue Twister</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
                {currentMonth.label}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-lg font-bold text-light-on-surface leading-snug">
                {currentMonth.twisterQuote}
              </p>
              <p className="text-sm text-light-on-surface-variant leading-relaxed">
                {currentMonth.twisterFocus}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="text-sm font-bold text-light-on-surface-variant">
              {currentMonth.twisterStatus}
            </span>
            <button
              type="button"
              onClick={() => setTwisterApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-bold text-sm transition-colors ${
                twisterApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{twisterApproved ? 'Aprobado' : 'Aprobar'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>
      </section>

      {/* 2. Planning & Weekly Tracking (Live from Notion Planificación) */}
      <section className="saas-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-light-on-surface">
              Planificación y Seguimiento por Curso
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Progreso sincronizado desde tu tabla pública de Notion (5to A a 7mo B).
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant self-start sm:self-auto"
            role="group"
            aria-label="Filtrar planificación por grado"
          >
            {(
              [
                ['all', 'Todos'],
                ['5to', '5to'],
                ['6to', '6to'],
                ['7mo', '7mo'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGradeFilter(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  gradeFilter === key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-xs font-bold uppercase tracking-wider">
                <th className="py-3 pr-4">Curso</th>
                <th className="py-3 pr-4">Materia</th>
                <th className="py-3 pr-4">Unidad Actual</th>
                <th className="py-3 pr-4">Libro</th>
                <th className="py-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-sm">
              {filteredPlans.map((row) => {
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
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Spelling Bee Maslow Word List Tracking */}
      <section className="saas-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-light-on-surface">
              Spelling Bee — Lista Maslow
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              {maslowWords.length === 0
                ? '0 palabras activas todavía — lista vacía lista para cargar desde Notion.'
                : `${maslowWords.length} palabras activas sincronizadas desde Notion.`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('spelling-bee')}
            className="group gift-btn relative inline-flex items-center justify-center gap-2 px-6 pr-10 py-3 rounded-full bg-light-primary text-light-on-primary font-bold text-sm hover:opacity-95 shrink-0"
          >
            <span>Abrir Spelling Trainer</span>
            <WhiteBowIcon className="absolute right-3 w-5 h-5" />
          </button>
        </div>

        {maslowWords.length === 0 ? (
          <div className="p-5 rounded-md bg-light-background border border-light-outline-variant text-sm text-light-on-surface-variant">
            Agrega palabras en la base de Notion <strong>Spelling Bee — Maslow</strong> y marca la
            casilla <strong>Publicado</strong>; aparecerán automáticamente aquí y en el entrenador
            interactivo.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {maslowWords.map((w) => (
              <div
                key={w.id}
                className="px-3.5 py-2.5 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-2"
              >
                <span className="font-bold text-sm text-light-on-surface truncate">{w.palabra}</span>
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
