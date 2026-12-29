import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Loader2,
  Music,
  Play,
  Volume2,
  X,
} from 'lucide-react';
import type { MonthlyRoutine } from '../types';
import {
  lookupLocalWord,
  lookupWordWithFallback,
  normalizeLookupWord,
  speakUK,
  stopSpeakingUK,
  type WordEntry,
} from '../data/wordDictionary';
import { WhiteBowIcon } from './FestiveChrome';

interface InteractiveLyricsCardProps {
  routine: MonthlyRoutine | null;
  routines?: MonthlyRoutine[];
}

interface Token {
  raw: string;
  leading: string;
  word: string;
  trailing: string;
  isWord: boolean;
  lookupKey: string;
}

function tokenizeLine(line: string): Token[] {
  const parts = line.split(/(\s+)/).filter((p) => p.length > 0);
  return parts.map((part) => {
    if (/^\s+$/.test(part)) {
      return { raw: part, leading: '', word: '', trailing: '', isWord: false, lookupKey: '' };
    }
    const match = part.match(/^([^A-Za-z]*)([A-Za-z'’]+)([^A-Za-z]*)$/);
    if (match) {
      const [, leading, word, trailing] = match;
      const key = normalizeLookupWord(word);
      if (key.length > 0) {
        return { raw: part, leading, word, trailing, isWord: true, lookupKey: key };
      }
    }
    return { raw: part, leading: '', word: '', trailing: '', isWord: false, lookupKey: '' };
  });
}

function shortMonthLabel(mes: string): string {
  const clean = (mes || '').trim();
  if (!clean) return 'Month';
  return clean.length > 4 ? clean.slice(0, 3) : clean;
}

export function InteractiveLyricsCard({ routine, routines }: InteractiveLyricsCardProps) {
  const archive = useMemo<MonthlyRoutine[]>(() => {
    if (Array.isArray(routines) && routines.length > 0) return routines;
    return routine ? [routine] : [];
  }, [routines, routine]);

  const defaultMonthKey = useMemo(() => {
    const active =
      archive.find((r) => r.isCurrent) ||
      archive.find((r) => Boolean(r.cancion || r.tongueTwister || r.letra)) ||
      archive[0];
    return active?.id || active?.mes || '';
  }, [archive]);

  const [selectedKey, setSelectedKey] = useState<string>(defaultMonthKey);
  const [userPickedMonth, setUserPickedMonth] = useState(false);

  useEffect(() => {
    if (!userPickedMonth && defaultMonthKey) {
      setSelectedKey(defaultMonthKey);
    }
  }, [defaultMonthKey, userPickedMonth]);

  const selectedRoutine = useMemo<MonthlyRoutine | null>(() => {
    if (archive.length === 0) return null;
    return (
      archive.find((r) => (r.id || r.mes) === selectedKey) ||
      archive.find((r) => r.isCurrent) ||
      archive[0]
    );
  }, [archive, selectedKey]);

  const [popupOpen, setPopupOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [activeKey, setActiveKey] = useState<string>('');
  const [isLoadingWord, setIsLoadingWord] = useState(false);

  const hasTwister = Boolean(selectedRoutine?.tongueTwister?.trim());
  const hasSong = Boolean(selectedRoutine?.cancion?.trim() || selectedRoutine?.letra?.trim());

  const lines = useMemo(
    () => (selectedRoutine?.letra ? selectedRoutine.letra.split('\n') : []),
    [selectedRoutine?.letra]
  );
  const twisterLines = useMemo(
    () =>
      selectedRoutine?.tongueTwister
        ? selectedRoutine.tongueTwister
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => tokenizeLine(line))
        : [],
    [selectedRoutine?.tongueTwister]
  );

  const handleSelectMonth = (key: string) => {
    stopSpeakingUK();
    setPopupOpen(false);
    setUserPickedMonth(true);
    setSelectedKey(key);
  };

  // Close popup cleanly on Escape
  useEffect(() => {
    if (!popupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopupOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popupOpen]);

  // Pre-warm speech voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const handleSelectWord = async (raw: string, lookupKey: string) => {
    setActiveKey(lookupKey);
    setPopupOpen(true);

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

    const isSelected = popupOpen && activeKey === token.lookupKey;

    return (
      <span key={`${idPrefix}-${idx}`} className="whitespace-nowrap">
        {token.leading}
        <button
          type="button"
          onClick={() => handleSelectWord(token.word, token.lookupKey)}
          title={`Click for meaning & example: ${token.word}`}
          className={`inline rounded-md px-0.5 -mx-0.5 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
            isSelected
              ? 'bg-light-primary text-light-on-primary font-bold'
              : 'hover:bg-light-primary-container hover:text-light-on-primary-container underline decoration-dotted decoration-light-primary/45 underline-offset-4 hover:decoration-light-primary'
          }`}
        >
          {token.word}
        </button>
        {token.trailing}
      </span>
    );
  };

  if (!selectedRoutine) return null;

  return (
    <section aria-label="Song of the Month and Tongue Twister" className="space-y-6">
      {/* Month Archive Selector (December – July) */}
      {archive.length > 1 && (
        <div className="saas-card px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
              calendar_month
            </span>
            <span className="font-label text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
              Month Archive
            </span>
          </div>
          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant"
            role="tablist"
            aria-label="Select month"
          >
            {archive.map((item) => {
              const key = item.id || item.mes;
              const isSelected = key === (selectedRoutine.id || selectedRoutine.mes);
              const hasContent = Boolean(item.cancion?.trim() || item.tongueTwister?.trim() || item.letra?.trim());
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectMonth(key)}
                  className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : hasContent
                      ? 'text-light-on-surface hover:bg-light-surface-container'
                      : 'text-light-on-surface-variant/75 hover:text-light-on-surface'
                  }`}
                >
                  {shortMonthLabel(item.mes)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!hasTwister && !hasSong && (
        <article className="saas-card p-6 sm:p-8 text-center space-y-2">
          <span className="inline-flex px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-xs font-bold">
            {selectedRoutine.mes}
          </span>
          <p className="font-body text-sm sm:text-base font-bold text-light-on-surface-variant max-w-lg mx-auto">
            No Song or Tongue Twister posted for {selectedRoutine.mes} yet. Choose an earlier month above to review past material.
          </p>
        </article>
      )}

      {/* 1. Tongue Twister Card */}
      {hasTwister && (
        <article className="saas-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  record_voice_over
                </span>
              </div>
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                Tongue Twister
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold">
                {selectedRoutine.mes}
              </span>
            </div>

            <div className="space-y-1 font-headline text-xl sm:text-2xl font-bold text-light-on-surface leading-snug">
              {twisterLines.map((lineTokens, lineIdx) => (
                <p key={`tt-line-${lineIdx}`}>
                  {lineTokens.map((token, idx) =>
                    renderClickableToken(token, idx, `tt-${lineIdx}`)
                  )}
                </p>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakUK(selectedRoutine.tongueTwister.replace(/\n+/g, '. '), 0.92)}
              className="btn-orange-primary text-sm"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen</span>
            </button>
            <button
              type="button"
              onClick={() => speakUK(selectedRoutine.tongueTwister.replace(/\n+/g, '. '), 0.62)}
              className="btn-action text-sm"
            >
              <Play className="w-3.5 h-3.5 text-light-primary" />
              <span>Slow</span>
            </button>
          </div>
        </article>
      )}

      {/* 2. Song of the Month Card (Clean Full-Width Minimalist Lyrics) */}
      {hasSong && (
      <article className="saas-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-light-outline-variant">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Song of the Month
                </span>
                <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[11px] font-bold">
                  {selectedRoutine.mes}
                </span>
              </div>
              <h2 className="font-headline text-xl sm:text-2xl font-bold text-light-on-surface">
                {selectedRoutine.cancion || 'Song of the Month'}
                {selectedRoutine.artista && (
                  <span className="text-light-primary ml-1.5">— {selectedRoutine.artista}</span>
                )}
              </h2>
            </div>
          </div>

          {selectedRoutine.youtubeUrl && (
            <a
              href={selectedRoutine.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-orange-primary relative pr-9 text-sm shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>YouTube</span>
              <ArrowUpRight className="w-4 h-4 group-hover:opacity-0 transition-opacity" />
              <WhiteBowIcon className="absolute right-2.5 w-4 h-4" />
            </a>
          )}
        </div>

        <div className="space-y-2.5 text-base sm:text-lg leading-8 text-light-on-surface">
          {lines.map((line, lineIdx) => {
            if (!line.trim()) {
              return <div key={`gap-${lineIdx}`} className="h-3" />;
            }
            const tokens = tokenizeLine(line);
            return (
              <div
                key={`line-${lineIdx}`}
                className="group flex items-start justify-between gap-2 rounded-md px-2 py-0.5 -mx-2 hover:bg-light-background transition-colors"
              >
                <p className="flex-1">
                  {tokens.map((token, idx) =>
                    renderClickableToken(token, idx, `l${lineIdx}`)
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => speakUK(line, 0.88)}
                  aria-label={`Listen to line: ${line}`}
                  title="Listen"
                  className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-white transition-all shrink-0 mt-0.5"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </article>
      )}

      {/* POPUP Modal (Portaled to document.body so it is always centered in the viewport) */}
      {popupOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Word meaning"
            onClick={() => setPopupOpen(false)}
            className="fixed inset-0 z-[100] bg-light-on-background/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {selectedWord && !isLoadingWord && (
                    <>
                      <h3 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface leading-none">
                        {selectedWord.word}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-secondary-container text-light-on-secondary-container">
                          {selectedWord.pos}
                        </span>
                        {selectedWord.phonetic && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-surface-container text-light-on-surface-variant">
                            {selectedWord.phonetic}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPopupOpen(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-full bg-light-background border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isLoadingWord || !selectedWord ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-light-on-surface-variant">
                  <Loader2 className="w-5 h-5 animate-spin text-light-primary" />
                  <span className="text-sm font-bold">Loading...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakUK(selectedWord.word, 0.9)}
                      className="btn-orange-primary text-xs px-4 py-2 min-h-[38px]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakUK(selectedWord.word, 0.6)}
                      className="btn-action text-xs px-4 py-2 min-h-[38px]"
                    >
                      <span>Slow</span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                      Meaning
                    </span>
                    <p className="text-base font-bold text-light-on-surface leading-relaxed">
                      {selectedWord.meaning}
                    </p>
                  </div>

                  <div className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
                        Example
                      </span>
                      <button
                        type="button"
                        onClick={() => speakUK(selectedWord.exampleEn, 0.9)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-light-on-surface-variant hover:text-light-primary transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-light-primary" />
                        <span>Listen</span>
                      </button>
                    </div>
                    <p className="text-sm font-bold text-light-on-surface leading-relaxed">
                      “{selectedWord.exampleEn}”
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
