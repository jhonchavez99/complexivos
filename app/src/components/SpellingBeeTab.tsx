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
import { GRADE_LABELS, type GradeId, type SpellingBeeWord } from '../types';
import { matchesGrade } from '../utils/format';
import { speakEnglish } from '../data/wordDictionary';

interface SpellingBeeTabProps {
  selectedGrade: GradeId;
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
      'Incluye significado en español, oración de ejemplo y contador de racha para practicar en casa.',
  },
];

export function SpellingBeeTab({
  selectedGrade,
  maslowWords,
  externalPlatformUrl,
}: SpellingBeeTabProps) {
  const [filterByGrade, setFilterByGrade] = useState(false);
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
      if (filterByGrade && !matchesGrade(w.cursos, selectedGrade)) return false;
      if (levelFilter !== 'Todos' && w.nivel !== levelFilter) return false;
      return true;
    });
  }, [maslowWords, filterByGrade, selectedGrade, levelFilter]);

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

  if (maslowWords.length === 0) {
    return (
      <div className="space-y-8 fade-in">
        <div className="space-y-1 border-b border-light-outline-variant pb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-light-primary">
            Práctica Interactiva · Maslow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
            Spelling Bee — Maslow
          </h2>
          <p className="text-sm sm:text-base text-light-on-surface-variant">
            Entrenador oficial de deletreo y pronunciación en inglés para {GRADE_LABELS[selectedGrade]}.
          </p>
        </div>

        <section className="saas-card p-8 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-background border border-light-outline-variant text-xs font-bold text-light-on-surface-variant">
              Lista de palabras vacía · Próximamente
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-light-on-surface">
              Lista de Spelling Bee Maslow en preparación
            </h3>
            <p className="text-sm sm:text-base text-light-on-surface-variant leading-relaxed">
              Esta sección está lista para recibir las palabras de Maslow. En cuanto el docente las
              agregue en Notion, aquí mismo se activará el entrenador con audio, pistas y práctica
              letra por letra.
            </p>
          </div>

          {externalPlatformUrl && (
            <div className="pt-2">
              <a
                href={externalPlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-action text-xs sm:text-sm"
              >
                <span>Abrir plataforma externa de práctica</span>
                <ArrowUpRight className="w-4 h-4 text-light-primary" />
              </a>
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="saas-card p-6 space-y-2.5">
                <div className="w-9 h-9 rounded-md bg-light-secondary-container text-light-secondary flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-base font-bold text-light-on-surface">{item.title}</h4>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-light-primary">
            Práctica Interactiva · Maslow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
            Spelling Bee — Maslow
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-white border border-light-outline-variant text-light-on-surface">
            Aciertos: {correctCount}/{attemptsCount}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
            Racha: {streak}
          </span>
          <button
            type="button"
            onClick={handleReset}
            title="Reiniciar práctica"
            className="p-2 rounded-full bg-white border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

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
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                levelFilter === lvl
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-white text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-light-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={filterByGrade}
            onChange={(e) => {
              setFilterByGrade(e.target.checked);
              setCurrentIndex(0);
            }}
            className="rounded accent-light-primary"
          />
          <span>Solo palabras de {GRADE_LABELS[selectedGrade]}</span>
        </label>
      </div>

      {!currentWord ? (
        <div className="saas-card p-10 text-center space-y-2">
          <p className="text-sm font-bold text-light-on-surface">
            No hay palabras para este filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter('Todos');
              setFilterByGrade(false);
            }}
            className="text-xs font-bold text-light-primary hover:underline"
          >
            Mostrar toda la lista de Maslow
          </button>
        </div>
      ) : (
        <section className="saas-card p-6 sm:p-10 max-w-2xl mx-auto space-y-6 text-center">
          <div className="flex items-center justify-between text-xs text-light-on-surface-variant">
            <span>
              Palabra {(currentIndex % activeWords.length) + 1} de {activeWords.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-light-background border border-light-outline-variant font-bold">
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
              <Eye className="w-4 h-4 text-light-primary" />
              <span>{showHint ? 'Ocultar pista' : 'Ver pista'}</span>
            </button>
          </div>

          {showHint && (
            <div className="p-4 rounded-md bg-light-background border border-light-outline-variant text-left space-y-1.5 fade-in">
              <p className="text-xs font-bold text-light-on-surface">
                Empieza con:{' '}
                <span className="text-light-primary uppercase">{currentWord.palabra[0]}</span> ·{' '}
                {currentWord.palabra.length} letras
              </p>
              {currentWord.significado && (
                <p className="text-xs text-light-on-surface-variant">
                  <strong>Significado:</strong> {currentWord.significado}
                </p>
              )}
              {currentWord.ejemplo && (
                <p className="text-xs text-light-on-surface-variant">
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
              className="saas-input w-full px-6 py-3.5 text-center text-lg font-bold tracking-wider text-light-on-surface"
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
            <div className="p-4 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center gap-2 text-sm font-bold fade-in">
              <CheckCircle2 className="w-4 h-4 text-light-secondary" />
              <span>¡Excelente! Deletreaste correctamente “{currentWord.palabra}”.</span>
            </div>
          )}

          {feedback === 'wrong' && (
            <div className="p-4 rounded-md bg-light-primary-container text-light-on-primary-container flex flex-col items-center gap-1 text-sm fade-in">
              <div className="inline-flex items-center gap-2 font-bold">
                <XCircle className="w-4 h-4 text-light-primary" />
                <span>Revisa la escritura e inténtalo de nuevo:</span>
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
