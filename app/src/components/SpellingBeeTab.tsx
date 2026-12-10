import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Headphones,
  Keyboard,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CourseId, SpellingBeeWord } from '../types';
import { matchesCourse } from '../utils/format';
import { speakEnglish } from '../data/wordDictionary';

interface SpellingBeeTabProps {
  selectedCourse: CourseId;
  maslowWords: SpellingBeeWord[];
  externalPlatformUrl: string;
}

const FEATURES = [
  {
    icon: Headphones,
    title: '1. Pronunciación clara',
    description:
      'Escucha cada palabra en inglés a velocidad normal o lenta antes de escribir su deletreo.',
  },
  {
    icon: Keyboard,
    title: '2. Práctica letra por letra',
    description:
      'Verifica al instante si la palabra está escrita correctamente y refuerza las que cuestan más.',
  },
  {
    icon: Trophy,
    title: '3. Pistas y progreso',
    description:
      'Incluye significado en español, oración de ejemplo y contador de racha para motivar en casa.',
  },
];

export function SpellingBeeTab({
  selectedCourse,
  maslowWords,
  externalPlatformUrl,
}: SpellingBeeTabProps) {
  const [filterByCourse, setFilterByCourse] = useState(false);
  const [levelFilter, setLevelFilter] = useState<string>('Todos');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [streak, setStreak] = useState(0);

  const activeWords = useMemo(() => {
    return maslowWords.filter((w) => {
      if (filterByCourse && !matchesCourse(w.cursos, selectedCourse)) return false;
      if (levelFilter !== 'Todos' && w.nivel !== levelFilter) return false;
      return true;
    });
  }, [maslowWords, filterByCourse, selectedCourse, levelFilter]);

  const currentWord = activeWords[currentIndex % Math.max(activeWords.length, 1)] || null;

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!currentWord || !inputValue.trim()) return;

    const cleanAttempt = inputValue.trim().toLowerCase();
    const cleanTarget = currentWord.palabra.trim().toLowerCase();
    setAttemptsCount((c) => c + 1);

    if (cleanAttempt === cleanTarget) {
      setFeedback('correct');
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setFeedback('wrong');
      setStreak(0);
    }
  };

  const handleNext = () => {
    setCurrentIndex((i) => (i + 1) % Math.max(activeWords.length, 1));
    setInputValue('');
    setShowHint(false);
    setFeedback('idle');
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setInputValue('');
    setShowHint(false);
    setFeedback('idle');
    setCorrectCount(0);
    setAttemptsCount(0);
    setStreak(0);
  };

  // EMPTY STATE FOR MASLOW (Default until words are added in Notion)
  if (maslowWords.length === 0) {
    return (
      <div className="space-y-8 sm:space-y-10 fade-in">
        <div className="space-y-2 border-b border-brand-borderLight pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
            Práctica Interactiva · Maslow
          </p>
          <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
            Spelling Bee — Maslow
          </h2>
          <p className="text-sm sm:text-base text-brand-grayMuted max-w-2xl leading-relaxed">
            Entrenador oficial de deletreo y pronunciación en inglés diseñado para practicar desde
            casa de forma didáctica.
          </p>
        </div>

        <section className="saas-card p-8 sm:p-12 text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>

          <div className="space-y-2.5 max-w-xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-bgLight border border-brand-borderLight text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
              Lista de palabras vacía · Próximamente
            </span>
            <h3 className="font-serif-title text-3xl sm:text-4xl text-brand-dark leading-tight">
              Lista de Spelling Bee Maslow en preparación
            </h3>
            <p className="text-sm sm:text-base text-brand-grayMuted leading-relaxed">
              Esta sección ya está lista para recibir las palabras oficiales de Maslow. En cuanto
              el docente agregue las palabras en Notion, aquí mismo aparecerá el entrenador
              interactivo con audio, pistas y práctica letra por letra.
            </p>
          </div>

          {externalPlatformUrl && (
            <div className="pt-2 flex flex-col items-center gap-2">
              <a
                href={externalPlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-action text-xs sm:text-sm"
              >
                <span>¿Buscas la práctica general de 7mo EGB? Abrir plataforma externa</span>
                <ArrowUpRight className="w-4 h-4 text-brand-orange" />
              </a>
            </div>
          )}
        </section>

        <section aria-label="Cómo funcionará la práctica" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="saas-card p-6 space-y-3">
                <div className="w-9 h-9 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center text-brand-orange">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-base font-semibold text-brand-dark tracking-tight">
                  {item.title}
                </h4>
                <p className="text-sm text-brand-grayMuted leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // ACTIVE INTERACTIVE TRAINER (Activates automatically once words exist in Notion)
  return (
    <div className="space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-brand-borderLight pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
            Práctica Interactiva · Maslow
          </p>
          <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
            Spelling Bee — Maslow
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-white border border-brand-borderLight text-brand-dark">
            Aciertos: {correctCount}/{attemptsCount}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-brand-orange/10 text-brand-orange">
            Racha: {streak}
          </span>
          <button
            type="button"
            onClick={handleReset}
            title="Reiniciar práctica"
            className="p-2 rounded-full bg-white border border-brand-borderLight text-brand-grayMuted hover:text-brand-dark"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['Todos', 'Basico', 'Intermedio', 'Avanzado'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                setCurrentIndex(0);
                setFeedback('idle');
                setInputValue('');
                setShowHint(false);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                levelFilter === lvl
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-white text-brand-grayDark border-brand-borderLight hover:border-brand-dark/40'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-grayMuted cursor-pointer">
          <input
            type="checkbox"
            checked={filterByCourse}
            onChange={(e) => {
              setFilterByCourse(e.target.checked);
              setCurrentIndex(0);
            }}
            className="rounded accent-brand-orange"
          />
          <span>Solo palabras de {selectedCourse}</span>
        </label>
      </div>

      {!currentWord ? (
        <div className="saas-card p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-brand-dark">
            No hay palabras para este filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter('Todos');
              setFilterByCourse(false);
            }}
            className="text-xs font-semibold text-brand-orange"
          >
            Mostrar toda la lista de Maslow
          </button>
        </div>
      ) : (
        <section className="saas-card p-6 sm:p-10 max-w-2xl mx-auto space-y-6 text-center">
          <div className="flex items-center justify-between text-xs text-brand-grayMuted">
            <span>
              Palabra {(currentIndex % activeWords.length) + 1} de {activeWords.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-bgLight border border-brand-borderLight font-semibold text-brand-grayDark">
              {currentWord.nivel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => speakEnglish(currentWord.palabra, 0.9)}
              className="btn-orange-primary px-6"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar palabra</span>
            </button>
            <button
              type="button"
              onClick={() => speakEnglish(currentWord.palabra, 0.58)}
              className="btn-action"
            >
              <span>Lento (0.6×)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="btn-action"
            >
              <Eye className="w-4 h-4 text-brand-orange" />
              <span>{showHint ? 'Ocultar pista' : 'Ver pista'}</span>
            </button>
          </div>

          {showHint && (
            <div className="p-4 rounded-2xl bg-brand-bgLight border border-brand-borderLight text-left space-y-1.5 fade-in">
              <p className="text-xs font-semibold text-brand-dark">
                Empieza con:{' '}
                <span className="text-brand-orange uppercase">{currentWord.palabra[0]}</span> ·{' '}
                {currentWord.palabra.length} letras
              </p>
              {currentWord.significado && (
                <p className="text-xs text-brand-grayMuted">
                  <strong>Significado:</strong> {currentWord.significado}
                </p>
              )}
              {currentWord.ejemplo && (
                <p className="text-xs text-brand-grayMuted">
                  <strong>Ejemplo:</strong> “{currentWord.ejemplo}”
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleCheck} className="space-y-4">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (feedback !== 'idle') setFeedback('idle');
              }}
              placeholder="Escribe aquí la palabra..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="saas-input w-full px-6 py-3.5 text-center text-lg font-semibold tracking-wider text-brand-dark"
            />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button type="submit" className="btn-orange-primary px-8">
                Comprobar
              </button>
              <button type="button" onClick={handleNext} className="btn-action">
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {feedback === 'correct' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-center gap-2 text-sm font-semibold fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>¡Excelente! Deletreaste correctamente “{currentWord.palabra}”.</span>
            </div>
          )}

          {feedback === 'wrong' && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex flex-col items-center gap-1 text-sm fade-in">
              <div className="inline-flex items-center gap-2 font-semibold">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Inténtalo una vez más o revisa la escritura:</span>
              </div>
              <span className="font-mono tracking-widest text-base font-bold">
                {currentWord.palabra}
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
