import { useMemo, useState } from 'react';
import { CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { SpellingBeeWord } from '../../types';
import {
  BRITISH_ALPHABET_PRONUNCIATION,
  COMMON_COMPOUNDS,
  COMMON_HOMOPHONES,
  HOMOPHONE_QUIZ,
} from '../../data/maslowSpellingBee';
import { speakUK } from '../../data/wordDictionary';

interface WordGuideViewProps {
  words: SpellingBeeWord[];
}

export function WordGuideView({ words }: WordGuideViewProps) {
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const homophones = useMemo(
    () =>
      words
        .map((item) => {
          const match = COMMON_HOMOPHONES[item.palabra.toLowerCase().trim()];
          return match ? { item, pair: match } : null;
        })
        .filter((x): x is { item: SpellingBeeWord; pair: string } => Boolean(x)),
    [words]
  );

  const doubleLetters = useMemo(
    () =>
      words
        .map((item) => {
          const m = item.palabra.toLowerCase().match(/([a-z])\1/i);
          return m ? { item, letter: m[1].toUpperCase() } : null;
        })
        .filter((x): x is { item: SpellingBeeWord; letter: string } => Boolean(x)),
    [words]
  );

  const compounds = useMemo(
    () =>
      words
        .map((item) => {
          const clean = item.palabra.toLowerCase().trim();
          const isSeparated =
            clean.includes(' ') || clean.includes('-') || clean.includes('/');
          const isJoined = !isSeparated && COMMON_COMPOUNDS.includes(clean);
          if (!isSeparated && !isJoined) return null;
          return { item, isSeparated };
        })
        .filter((x): x is { item: SpellingBeeWord; isSeparated: boolean } => Boolean(x)),
    [words]
  );

  const currentQuestion = HOMOPHONE_QUIZ[quizIdx];

  const handleQuizAnswer = (option: string) => {
    if (option.toLowerCase() === currentQuestion.correct.toLowerCase()) {
      setQuizFeedback('correct');
      window.setTimeout(() => {
        setQuizIdx((i) => (i + 1) % HOMOPHONE_QUIZ.length);
        setQuizFeedback('idle');
      }, 1100);
    } else {
      setQuizFeedback('wrong');
    }
  };

  return (
    <div className="space-y-6 fade-in">
      {/* 1. British Alphabet Pronunciation */}
      <section className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-light-on-surface">
            British Alphabet Pronunciation
          </h2>
          <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold self-start sm:self-auto">
            Click any tile (UK)
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-7 gap-2.5">
          {BRITISH_ALPHABET_PRONUNCIATION.map((entry) => (
            <button
              key={entry.letter}
              type="button"
              onClick={() => speakUK(entry.speak, 0.86)}
              className="p-3 rounded-md bg-light-background border border-light-outline-variant hover:border-light-primary hover:bg-light-primary-container/40 transition-colors flex flex-col items-center gap-1"
            >
              <span className="font-display text-2xl font-bold text-light-on-surface leading-none">
                {entry.letter}
              </span>
              <span className="text-[11px] font-bold text-light-primary">{entry.pron}</span>
              <Volume2 className="w-3.5 h-3.5 text-light-on-surface-variant" />
            </button>
          ))}
        </div>
      </section>

      {/* 2. Homophones & Double Letters */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Homophones */}
        <article className="saas-card p-6 space-y-4">
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            Homophones ({homophones.length})
          </h2>

          {homophones.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant">
              No homophones in this word list.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {homophones.map(({ item, pair }) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-md bg-light-background border border-light-outline-variant border-l-4 border-l-light-primary flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {item.emoji || '🎭'}
                    </span>
                    <div className="min-w-0">
                      <div className="font-headline text-base font-bold text-light-on-surface">
                        {item.palabra}
                      </div>
                      <div className="text-xs font-bold text-light-on-surface-variant">
                        Sounds like <span className="text-light-primary">‘{pair}’</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakUK(item.palabra, 0.88)}
                    aria-label={`Listen to ${item.palabra}`}
                    className="w-9 h-9 rounded-full bg-white border border-light-outline-variant hover:border-light-primary text-light-primary flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>

        {/* Double Letters */}
        <article className="saas-card p-6 space-y-4">
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            Double Letters ({doubleLetters.length})
          </h2>

          {doubleLetters.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant">
              No double letters in this word list.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {doubleLetters.map(({ item, letter }) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-md bg-light-background border border-light-outline-variant border-l-4 border-l-light-secondary flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {item.emoji || '🔠'}
                    </span>
                    <div className="min-w-0">
                      <div className="font-headline text-base font-bold text-light-on-surface">
                        {item.palabra}
                      </div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold bg-light-secondary-container text-light-on-secondary-container">
                        Double {letter}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakUK(item.palabra, 0.88)}
                    aria-label={`Listen to ${item.palabra}`}
                    className="w-9 h-9 rounded-full bg-white border border-light-outline-variant hover:border-light-primary text-light-primary flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* 3. Compound & Separated Words */}
      <section className="saas-card p-6 sm:p-8 space-y-4">
        <h2 className="font-headline text-xl font-bold text-light-on-surface">
          Compound &amp; Separated Words ({compounds.length})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {compounds.map(({ item, isSeparated }) => (
            <div
              key={item.id}
              className={`p-3.5 rounded-md bg-light-background border border-light-outline-variant border-l-4 flex items-center justify-between gap-3 ${
                isSeparated ? 'border-l-light-primary' : 'border-l-light-secondary'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl shrink-0" aria-hidden="true">
                  {item.emoji || '🧩'}
                </span>
                <div className="min-w-0">
                  <div className="font-headline text-base font-bold text-light-on-surface truncate">
                    {item.palabra}
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      isSeparated ? 'text-light-primary' : 'text-light-secondary'
                    }`}
                  >
                    {isSeparated ? 'Separated / Hyphenated' : 'Joined'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakUK(item.palabra, 0.88)}
                aria-label={`Listen to ${item.palabra}`}
                className="w-8 h-8 rounded-full bg-white border border-light-outline-variant hover:border-light-primary text-light-primary flex items-center justify-center shrink-0 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Homophone Quick Quiz */}
      <section className="saas-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            Homophone Quick Check
          </h2>
          <span className="text-xs font-bold text-light-on-surface-variant tabular-nums">
            {quizIdx + 1} / {HOMOPHONE_QUIZ.length}
          </span>
        </div>

        <p className="font-headline text-lg font-bold text-light-on-surface">
          {currentQuestion.q}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentQuestion.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleQuizAnswer(opt)}
              className="btn-action text-sm px-6 py-2.5 min-h-[40px]"
            >
              {opt}
            </button>
          ))}

          {quizFeedback === 'correct' && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-light-secondary ml-2">
              <CheckCircle2 className="w-4 h-4" />
              Correct!
            </span>
          )}
          {quizFeedback === 'wrong' && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-light-primary ml-2">
              <XCircle className="w-4 h-4" />
              Try again!
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
