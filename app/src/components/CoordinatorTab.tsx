import { useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, LockOpen, Music } from 'lucide-react';
import type { ClassPlanItem, GradeId, MonthlyRoutine, SpellingBeeWord } from '../types';
import { courseBelongsToGrade } from '../utils/format';
import { WhiteBowIcon } from './FestiveChrome';

interface CoordinatorTabProps {
  classPlans: ClassPlanItem[];
  routine: MonthlyRoutine | null;
  maslowWords: SpellingBeeWord[];
  onOpenSpellingTrainer: () => void;
}

type MonthKey = 'oct' | 'nov' | 'dec';
type GradeFilter = 'all' | GradeId;

export function CoordinatorTab({
  classPlans,
  routine,
  maslowWords,
  onOpenSpellingTrainer,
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
        songFocus: 'Enfoque: vocabulario de estaciones y ritmo para 5th–7th Grade.',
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
          'Enfoque: letra interactiva palabra por palabra, vocabulario invernal y contracciones (5th–7th Grade).',
        songStatus: 'Activa en portal (3x / semana)',
        songUrl: routine?.youtubeUrl || null,
        twisterQuote: routine?.tongueTwister
          ? `"${routine.tongueTwister}"`
          : '"She sells seashells by the seashore."',
        twisterFocus: 'Objetivo fonético: sonidos iniciales /s/ y /sh/ con audio normal y lento.',
        twisterStatus: 'Práctica semanal activa',
      },
    }),
    [routine]
  );

  const currentMonth = monthRecords[activeMonth];

  const filteredPlans = useMemo(() => {
    if (gradeFilter === 'all') return classPlans;
    return classPlans.filter((p) => courseBelongsToGrade(p.curso, gradeFilter));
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

  // Exact Stitch Passcode Login Gate (12345678)
  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto py-4 sm:py-8 fade-in">
        <section className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col items-center text-center gap-6">
          <img
            src="./images/stitch/coordinator-1.png"
            alt="Ilustración navideña junto a un árbol decorado"
            className="comic-bw w-36 h-36 object-contain"
          />

          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Holiday Pass
            </h1>
            <p className="font-body text-base text-light-on-surface-variant">
              Ingresa el código 1–8 para abrir el seguimiento de planificación y revisión.
            </p>
          </div>

          <form onSubmit={handleSubmitPasscode} className="w-full max-w-sm flex flex-col gap-4" noValidate>
            <label className="w-full">
              <span className="sr-only">Coordinator passcode</span>
              <input
                type="password"
                inputMode="numeric"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (loginError) setLoginError(false);
                }}
                placeholder="Enter passcode..."
                autoComplete="off"
                className="w-full px-6 py-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-headline text-xl font-bold text-center tracking-wider focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-container transition-colors"
              />
            </label>

            {loginError && (
              <p className="font-label text-sm font-bold text-light-error" role="alert">
                Código incorrecto. Intenta los números del 1 al 8.
              </p>
            )}

            <button
              type="submit"
              className="group gift-btn relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-base font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
            >
              <span className="nordic-ribbon pointer-events-none absolute inset-0" aria-hidden="true">
                <span className="absolute top-0 bottom-0 right-6 w-2 bg-light-surface-container-lowest" />
                <span className="absolute top-1/2 -translate-y-1/2 right-0 w-10 h-1.5 bg-light-surface-container-lowest" />
              </span>
              <LockOpen className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Unlock Review</span>
            </button>
          </form>
        </section>
      </div>
    );
  }

  // Exact Stitch Coordinator Review View
  return (
    <div className="flex flex-col gap-8 fade-in">
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <img
            src="./images/stitch/coordinator-2.png"
            alt="Ilustración navideña de regalo"
            className="comic-bw w-20 h-20 object-contain shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
              Coordinator Review
            </h1>
            <p className="font-body text-base text-light-on-surface-variant">
              Planning follow-up, spelling word lists, monthly song, and tongue twister tracking.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant"
            role="group"
            aria-label="Select month"
          >
            {(
              [
                ['oct', 'Oct'],
                ['nov', 'Nov'],
                ['dec', 'Dec'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMonth(key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-sm font-bold transition-colors ${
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
            aria-label="Lock Coordinator Review"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 1. Monthly Song & Tongue Twister Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Song of the Month
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold">
                {currentMonth.label}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-xl font-bold text-light-on-surface">
                {currentMonth.songTitle}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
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
            <span className="font-label text-sm font-bold text-light-secondary">
              {currentMonth.songStatus}
            </span>
            <button
              type="button"
              onClick={() => setSongApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-label text-sm font-bold transition-colors ${
                songApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{songApproved ? 'Approved' : 'Approve'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>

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
                {currentMonth.label}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-headline text-lg font-bold text-light-on-surface leading-snug">
                {currentMonth.twisterQuote}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant">
                {currentMonth.twisterFocus}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
            <span className="font-label text-sm font-bold text-light-on-surface-variant">
              {currentMonth.twisterStatus}
            </span>
            <button
              type="button"
              onClick={() => setTwisterApproved((v) => !v)}
              className={`group gift-btn relative inline-flex items-center justify-center gap-1 px-5 py-2 pr-8 rounded-full border font-label text-sm font-bold transition-colors ${
                twisterApproved
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
              }`}
            >
              <span>{twisterApproved ? 'Approved' : 'Approve'}</span>
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </button>
          </div>
        </article>
      </section>

      {/* 2. Planning & Weekly Tracking */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Planning &amp; Weekly Tracking
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Unit progress across 5th, 6th, and 7th Grade synced from Notion.
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant self-start sm:self-auto"
            role="group"
            aria-label="Filter planning by grade"
          >
            {(
              [
                ['all', 'All'],
                ['5th', '5th'],
                ['6th', '6th'],
                ['7th', '7th'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setGradeFilter(key)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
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
              <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold">
                <th className="py-3 pr-4">Grade</th>
                <th className="py-3 pr-4">Subject</th>
                <th className="py-3 pr-4">Current Unit</th>
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-sm">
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
        </div>
      </section>

      {/* 3. Spelling Bee Maslow Word List */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Spelling Bee Word List — Maslow
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {maslowWords.length === 0
                ? '0 active words yet — ready to load from your Notion table.'
                : `${maslowWords.length} active words synced from Notion.`}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSpellingTrainer}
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
