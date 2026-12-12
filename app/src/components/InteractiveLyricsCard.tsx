import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Loader2,
  MousePointerClick,
  Music,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { MonthlyRoutine } from '../types';
import {
  lookupLocalWord,
  lookupWordWithFallback,
  normalizeLookupWord,
  speakEnglish,
  type WordEntry,
} from '../data/wordDictionary';
import { WhiteBowIcon } from './FestiveChrome';

interface InteractiveLyricsCardProps {
  routine: MonthlyRoutine;
}

interface Token {
  raw: string;
  isWord: boolean;
  lookupKey: string;
}

function tokenizeLine(line: string): Token[] {
  const parts = line.match(/[A-Za-z'’]+|[^A-Za-z'’]+/g) || [];
  return parts.map((part) => {
    const key = normalizeLookupWord(part);
    return {
      raw: part,
      isWord: /[A-Za-z]/.test(part) && key.length > 0,
      lookupKey: key,
    };
  });
}

export function InteractiveLyricsCard({ routine }: InteractiveLyricsCardProps) {
  const defaultWord = useMemo(() => lookupLocalWord('snowman') || lookupLocalWord('seashells'), []);
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(defaultWord);
  const [activeKey, setActiveKey] = useState<string>(defaultWord ? normalizeLookupWord(defaultWord.word) : '');
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [isLoadingWord, setIsLoadingWord] = useState(false);

  const lines = useMemo(() => routine.letra.split('\n'), [routine.letra]);
  const twisterTokens = useMemo(
    () => (routine.tongueTwister ? tokenizeLine(routine.tongueTwister) : []),
    [routine.tongueTwister]
  );

  // Pre-warm speech synthesis voice list on supported browsers
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const handleSelectWord = async (raw: string, lookupKey: string) => {
    setActiveKey(lookupKey);
    const local = lookupLocalWord(raw);
    if (local) {
      setSelectedWord(local);
      setIsLoadingWord(false);
      return;
    }

    setIsLoadingWord(true);
    const fetched = await lookupWordWithFallback(raw);
    setSelectedWord(fetched);
    setIsLoadingWord(false);
  };

  const renderClickableToken = (token: Token, idx: number, idPrefix: string) => {
    if (!token.isWord) {
      return <span key={`${idPrefix}-${idx}`}>{token.raw}</span>;
    }

    const isSelected = activeKey === token.lookupKey;
    const isHovered = hoveredWord === `${idPrefix}-${idx}`;

    return (
      <button
        key={`${idPrefix}-${idx}`}
        type="button"
        onMouseEnter={() => setHoveredWord(`${idPrefix}-${idx}`)}
        onMouseLeave={() => setHoveredWord(null)}
        onClick={() => handleSelectWord(token.raw, token.lookupKey)}
        title={`Clic para ver significado y ejemplo de "${token.raw}"`}
        className={`relative inline-block rounded-md px-0.5 -mx-0.5 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${
          isSelected
            ? 'bg-brand-orange text-white font-semibold shadow-sm'
            : 'hover:bg-brand-orange/15 hover:text-brand-dark underline decoration-dotted decoration-brand-orange/45 underline-offset-4 hover:decoration-brand-orange'
        }`}
      >
        {token.raw}
        {isHovered && !isSelected && (
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center gap-1 pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-brand-dark text-white text-[10px] font-sans font-medium shadow-md z-20"
          >
            Ver significado
          </span>
        )}
      </button>
    );
  };

  return (
    <section aria-labelledby="rutina-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-brand-borderLight pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
            Rutina Interactiva · {routine.mes}
          </p>
          <h2
            id="rutina-heading"
            className="font-serif-title text-3xl sm:text-4xl text-brand-dark mt-0.5"
          >
            Canción del mes y Tongue Twister
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-grayMuted">
          <MousePointerClick className="w-3.5 h-3.5 text-brand-orange" />
          <span>Haz clic en cualquier palabra para aprenderla</span>
        </span>
      </div>

      {/* 1. Tongue Twister Card */}
      {routine.tongueTwister && (
        <div className="saas-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tongue Twister del mes</span>
            </span>
            <p className="font-serif-title text-2xl sm:text-3xl text-brand-dark leading-snug">
              “{twisterTokens.map((token, idx) => renderClickableToken(token, idx, 'tt'))}”
            </p>
            <p className="text-xs text-brand-grayMuted">
              Escúchalo lento primero y luego inténtalo a velocidad normal. También puedes dar clic
              en cada palabra.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakEnglish(routine.tongueTwister, 0.92)}
              className="btn-orange-primary text-xs sm:text-sm"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar</span>
            </button>
            <button
              type="button"
              onClick={() => speakEnglish(routine.tongueTwister, 0.62)}
              className="btn-action text-xs sm:text-sm"
            >
              <Play className="w-3.5 h-3.5 text-brand-orange" />
              <span>Lento</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Song Lyrics + Sticky Meaning & Example Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Lyrics Sheet */}
        <div className="lg:col-span-7 saas-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-borderLight">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center shrink-0">
                <Music className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
                  Canción del mes
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-brand-dark tracking-tight">
                  {routine.cancion || 'Canción del mes'}
                  {routine.artista && (
                    <span className="font-serif-title italic font-normal text-brand-orange ml-1.5 text-2xl">
                      — {routine.artista}
                    </span>
                  )}
                </h3>
              </div>
            </div>

            {routine.youtubeUrl && (
              <a
                href={routine.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group btn-orange-primary relative pr-9 text-xs sm:text-sm shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Escuchar canción</span>
                <ArrowUpRight className="w-4 h-4 group-hover:opacity-0 transition-opacity" />
                <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
              </a>
            )}
          </div>

          <div className="space-y-2.5 text-[15px] sm:text-base leading-8 text-brand-grayDark">
            {lines.map((line, lineIdx) => {
              if (!line.trim()) {
                return <div key={`gap-${lineIdx}`} className="h-3" />;
              }
              const tokens = tokenizeLine(line);
              return (
                <div
                  key={`line-${lineIdx}`}
                  className="group flex items-start justify-between gap-2 rounded-xl px-2 py-0.5 -mx-2 hover:bg-brand-bgLight transition-colors"
                >
                  <p className="flex-1">
                    {tokens.map((token, idx) =>
                      renderClickableToken(token, idx, `l${lineIdx}`)
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(line, 0.88)}
                    aria-label={`Escuchar línea: ${line}`}
                    title="Escuchar esta línea en inglés"
                    className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-full text-brand-grayMuted hover:text-brand-orange hover:bg-white transition-all shrink-0 mt-0.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Didactic Word Meaning & Usage Card */}
        <aside
          aria-label="Significado y ejemplo de la palabra seleccionada"
          className="lg:col-span-5 lg:sticky lg:top-24 saas-card p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-brand-borderLight">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Diccionario Didáctico</span>
            </span>
            <span className="text-[11px] text-brand-grayMuted">Haz clic en cualquier palabra</span>
          </div>

          {isLoadingWord ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-brand-grayMuted">
              <Loader2 className="w-5 h-5 animate-spin text-brand-orange" />
              <span className="text-xs">Buscando significado y ejemplo...</span>
            </div>
          ) : selectedWord ? (
            <div className="space-y-5 fade-in" key={selectedWord.word}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-serif-title text-4xl text-brand-dark leading-none">
                    {selectedWord.word}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-bgLight border border-brand-borderLight text-brand-grayDark">
                      {selectedWord.pos}
                    </span>
                    {selectedWord.phonetic && (
                      <span className="text-xs font-mono text-brand-grayMuted">
                        {selectedWord.phonetic}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakEnglish(selectedWord.word, 0.9)}
                    title="Escuchar pronunciación"
                    className="w-10 h-10 rounded-full bg-brand-orange text-white flex items-center justify-center hover:bg-brand-orangeHover transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(selectedWord.word, 0.6)}
                    title="Escuchar pronunciación lenta"
                    className="px-2.5 h-10 rounded-full border border-brand-borderLight bg-white text-[11px] font-semibold text-brand-grayDark hover:border-brand-dark transition-colors"
                  >
                    0.6×
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted">
                  Significado
                </span>
                <p className="text-sm sm:text-base font-medium text-brand-dark leading-relaxed">
                  {selectedWord.meaning}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-brand-bgLight border border-brand-borderLight space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-orange">
                    Ejemplo de uso
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(selectedWord.exampleEn, 0.9)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-grayMuted hover:text-brand-dark transition-colors"
                  >
                    <Volume2 className="w-3 h-3 text-brand-orange" />
                    <span>Escuchar frase</span>
                  </button>
                </div>
                <p className="text-sm font-semibold text-brand-dark leading-relaxed">
                  “{selectedWord.exampleEn}”
                </p>
                <p className="text-xs text-brand-grayMuted leading-relaxed">
                  {selectedWord.exampleEs}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-brand-grayMuted py-6">
              Selecciona cualquier palabra de la letra o del trabalenguas para ver su significado y
              un ejemplo de uso.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
