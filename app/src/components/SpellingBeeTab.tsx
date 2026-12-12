import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import { GRADE_LABELS, type GradeId, type SpellingBeeWord } from '../types';
import { speakEnglish } from '../data/wordDictionary';
import { GiftBoxIcon } from './FestiveChrome';

interface SpellingBeeTabProps {
  selectedGrade: GradeId;
  maslowWords: SpellingBeeWord[];
  externalPlatformUrl: string;
  onBack: () => void;
}

/** Exact Stitch Centered Single-Card Spelling Bee Trainer (Maslow) */
export function SpellingBeeTab({
  selectedGrade,
  maslowWords,
  externalPlatformUrl,
  onBack,
}: SpellingBeeTabProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: 'neutral' | 'correct' | 'error';
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const total = maslowWords.length;
  const currentWord = total > 0 ? maslowWords[currentIndex % total] : null;
  const progressPercent = total > 0 ? Math.round((((currentIndex % total) + 1) / total) * 100) : 0;

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!currentWord) return;
    const value = inputValue.trim().toLowerCase();
    const target = currentWord.palabra.trim().toLowerCase();

    if (!value) {
      setFeedback({
        text: 'Escucha la palabra y escribe el deletreo arriba.',
        tone: 'neutral',
      });
      return;
    }

    if (value === target) {
      setCorrectCount((c) => c + 1);
      setFeedback({
        text: `¡Correcto! — "${currentWord.palabra}" está bien deletreada.`,
        tone: 'correct',
      });
    } else {
      setFeedback({
        text: `Casi — revisa la escritura ("${currentWord.palabra}") o escucha con Slow Speed.`,
        tone: 'error',
      });
    }
  };

  const handleNext = () => {
    setCurrentIndex((i) => (i + 1) % Math.max(total, 1));
    setInputValue('');
    setFeedback(null);
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setInputValue('');
    setFeedback(null);
    setCorrectCount(0);
  };

  return (
    <div className="min-h-screen flex flex-col relative z-10 fade-in">
      {/* Exact Stitch Minimal Top Bar: Back Button + Progress Bar */}
      <header className="w-full max-w-xl mx-auto px-6 pt-8 pb-4 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 -ml-4 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to {GRADE_LABELS[selectedGrade]}</span>
          </button>

          {total > 0 && (
            <button
              type="button"
              onClick={handleReset}
              title="Reiniciar"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-light-on-surface-variant hover:text-light-primary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Aciertos: {correctCount}</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="font-headline text-base font-bold text-light-on-surface">
              Spelling Bee Trainer — Maslow
            </span>
            <span className="font-label text-sm font-bold text-light-on-surface-variant tabular-nums">
              {total > 0 ? `Word ${(currentIndex % total) + 1} of ${total}` : '0 palabras'}
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden"
            role="progressbar"
            aria-valuenow={total > 0 ? (currentIndex % total) + 1 : 0}
            aria-valuemin={0}
            aria-valuemax={total}
          >
            <div
              className="h-full rounded-full bg-light-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Exact Stitch Centered Single-Card Focus */}
      <main className="flex-1 w-full max-w-xl mx-auto px-6 pb-12 flex flex-col items-center justify-center gap-6">
        <article className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 sm:p-10 flex flex-col items-center gap-6">
          <img
            src="./images/stitch/spelling-bee-1.png"
            alt="Ilustración de práctica Spelling Bee"
            className="comic-bw w-28 h-28 object-contain rounded-md"
          />

          {total === 0 || !currentWord ? (
            <div className="text-center space-y-4 w-full">
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-light-on-surface">
                  Lista de Maslow en preparación
                </h1>
                <p className="font-body text-sm sm:text-base text-light-on-surface-variant max-w-md mx-auto leading-relaxed">
                  Este espacio está listo para recibir las palabras de Maslow. En cuanto se
                  agreguen en la base de datos de Notion, aquí podrás escuchar cada palabra y
                  practicar tu deletreo.
                </p>
              </div>

              {externalPlatformUrl && (
                <div className="pt-2">
                  <a
                    href={externalPlatformUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:border-light-primary hover:bg-light-primary-container transition-colors"
                  >
                    <span>Abrir plataforma externa de práctica</span>
                    <ArrowUpRight className="w-4 h-4 text-light-primary" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Exact Stitch Audio Controls Group */}
              <div className="flex flex-col items-center gap-6 w-full">
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentWord.palabra, 0.92)}
                    aria-label="Listen to Word"
                    className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-light-primary text-light-on-primary transition-transform hover:scale-105"
                  >
                    <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
                      graphic_eq
                    </span>
                  </button>
                  <span className="font-label text-base font-bold text-light-on-surface">
                    Listen to Word
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentWord.palabra, 0.58)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:border-light-primary hover:bg-light-primary-container transition-colors"
                  >
                    Slow Speed
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(
                        currentWord.ejemplo || `The word is ${currentWord.palabra}.`,
                        0.9
                      )
                    }
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:border-light-primary hover:bg-light-primary-container transition-colors"
                  >
                    Hear in a Sentence
                  </button>
                </div>

                {currentWord.significado && (
                  <p className="text-xs font-bold text-light-on-surface-variant">
                    Significado: {currentWord.significado}
                  </p>
                )}
              </div>

              {/* Exact Stitch Spelling Input & Check Button */}
              <form onSubmit={handleCheck} className="w-full flex flex-col gap-5" noValidate>
                <label className="w-full">
                  <span className="sr-only">Type the word here</span>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                    placeholder="Type the word here..."
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="w-full px-6 py-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-headline text-xl font-bold text-center tracking-wider focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-container transition-colors"
                  />
                </label>

                {feedback && (
                  <p
                    className={`font-body text-sm font-bold text-center ${
                      feedback.tone === 'correct'
                        ? 'text-light-secondary'
                        : feedback.tone === 'error'
                        ? 'text-light-error'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="submit"
                    className="gift-btn flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold hover:opacity-95"
                  >
                    <GiftBoxIcon className="w-5 h-5" />
                    <span>Check Spelling</span>
                  </button>

                  {total > 1 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:border-light-primary transition-colors"
                    >
                      <span>Siguiente</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
