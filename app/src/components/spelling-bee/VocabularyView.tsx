import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Hash, Search, Shuffle, Volume2, X } from 'lucide-react';
import type { SpellingBeeWord } from '../../types';
import {
  cleanNumberString,
  MASLOW_WORD_CATEGORIES,
  numberToWords,
  type MaslowWordCategory,
} from '../../data/maslowSpellingBee';
import {
  loadSpeechAccent,
  saveSpeechAccent,
  speakWithAccent,
  stopSpeakingUK,
  type SpeechAccent,
} from '../../data/wordDictionary';

interface VocabularyViewProps {
  words: SpellingBeeWord[];
}

const ALPHABET_FILTER_KEYS = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  'Space',
  'Hyphen',
] as const;

export function VocabularyView({ words }: VocabularyViewProps) {
  const [subMode, setSubMode] = useState<'words' | 'numbers'>('words');

  // Vocabulary Words state
  const [category, setCategory] = useState<MaslowWordCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<SpellingBeeWord | null>(null);
  const [accent, setAccent] = useState<SpeechAccent>(loadSpeechAccent);

  const handleAccentChange = (next: SpeechAccent) => {
    setAccent(next);
    saveSpeechAccent(next);
  };

  // Practice Numbers state (up to 60 digits)
  const [digitLimit, setDigitLimit] = useState<number>(4);
  const [numberInput, setNumberInput] = useState<string>('2027');

  const availableCategories = useMemo(() => {
    const present = new Set(words.map((w) => w.categoria).filter(Boolean));
    return MASLOW_WORD_CATEGORIES.filter((c) => c === 'All' || present.has(c));
  }, [words]);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return words.filter((item) => {
      if (category !== 'All' && item.categoria !== category) return false;

      if (activeLetter) {
        if (activeLetter === 'Space') {
          if (!item.palabra.includes(' ')) return false;
        } else if (activeLetter === 'Hyphen') {
          if (!item.palabra.includes('-') && !item.palabra.includes('/')) return false;
        } else {
          if (!item.palabra.toUpperCase().startsWith(activeLetter)) return false;
        }
      }

      if (q) {
        const hay = `${item.palabra} ${item.significado} ${item.categoria || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [words, category, activeLetter, searchQuery]);

  // Close popup on Escape
  useEffect(() => {
    if (!selectedWord) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedWord(null);
        stopSpeakingUK();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedWord]);

  const handleLetterClick = (key: string) => {
    setSearchQuery('');
    const spoken =
      key === 'Hyphen'
        ? 'hyphen'
        : key === 'Space'
        ? 'space'
        : key === 'Z'
        ? accent === 'US'
          ? 'zee'
          : 'zed'
        : key;
    speakWithAccent(spoken, accent, 0.9);
    setActiveLetter((prev) => (prev === key ? null : key));
  };

  // Number practice helpers
  const clampedLimit = Math.max(1, Math.min(60, Number.isFinite(digitLimit) ? digitLimit : 1));
  const cleanedNumber = cleanNumberString(numberInput, clampedLimit);
  const numberWordsText = cleanedNumber ? numberToWords(cleanedNumber) : '';

  const handleGenerateNumber = () => {
    let result = '';
    for (let i = 0; i < clampedLimit; i++) {
      const min = i === 0 && clampedLimit > 1 ? 1 : 0;
      result += String(Math.floor(Math.random() * (10 - min)) + min);
    }
    setNumberInput(result);
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Mode Toggle + Accent Selector (UK / US) */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1">
          <button
            type="button"
            onClick={() => setSubMode('words')}
            className={`px-5 py-2 rounded-full font-label text-sm font-bold transition-colors ${
              subMode === 'words'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Vocabulary Words ({words.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode('numbers')}
            className={`px-5 py-2 rounded-full font-label text-sm font-bold transition-colors ${
              subMode === 'numbers'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Practice Numbers
          </button>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1"
          role="group"
          aria-label="Voice Accent"
        >
          {(['UK', 'US'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleAccentChange(opt)}
              className={`px-4 py-2 rounded-full font-label text-xs font-bold transition-colors ${
                accent === opt
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: VOCABULARY WORDS */}
      {subMode === 'words' && (
        <div className="space-y-6">
          <section className="saas-card p-5 sm:p-7 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      category === cat
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64 shrink-0">
                <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeLetter) setActiveLetter(null);
                  }}
                  placeholder="Search word..."
                  aria-label="Search word"
                  className="saas-input w-full pl-10 pr-8 py-2 text-sm font-bold text-light-on-surface placeholder:text-light-on-surface-variant"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Phonetic Alphabet Filter (A-Z, Space, Hyphen) */}
            <div className="pt-4 border-t border-light-outline-variant space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Phonetic Alphabet Filter
                </span>
                {activeLetter && (
                  <button
                    type="button"
                    onClick={() => setActiveLetter(null)}
                    className="text-xs font-bold text-light-primary hover:underline"
                  >
                    Clear filter
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ALPHABET_FILTER_KEYS.map((key) => {
                  const isActive = activeLetter === key;
                  const label = key === 'Hyphen' ? '-' : key === 'Space' ? '␣' : key;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={key}
                      onClick={() => handleLetterClick(key)}
                      className={`min-w-[36px] h-9 px-2.5 rounded-md border font-headline text-sm font-bold transition-colors ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-background text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Word Cards Grid */}
          {filteredWords.length === 0 ? (
            <div className="saas-card p-8 text-center text-sm font-bold text-light-on-surface-variant">
              No matching words found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredWords.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedWord(item)}
                  className="saas-card saas-card-interactive p-4 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-light-primary tabular-nums w-7 shrink-0">
                      #{item.num ?? idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="font-headline text-lg font-bold text-light-on-surface block truncate">
                        {item.palabra}
                      </span>
                      {item.categoria && (
                        <span className="text-[11px] font-bold text-light-on-surface-variant block truncate">
                          {item.categoria}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {item.emoji || '✨'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: PRACTICE NUMBERS (UP TO 60 DIGITS) */}
      {subMode === 'numbers' && (
        <section className="max-w-2xl mx-auto saas-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Hash className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-light-on-surface">
                Practice Numbers
              </h2>
              <p className="text-xs font-bold text-light-on-surface-variant">
                Up to 60 digits · Audio pronunciation
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                Maximum digits (1–60)
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={digitLimit}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  const next = Number.isFinite(val) ? Math.max(1, Math.min(60, val)) : 1;
                  setDigitLimit(next);
                  setNumberInput((prev) => cleanNumberString(prev, next));
                }}
                className="saas-input w-full px-4 py-3 text-base font-bold text-light-on-surface"
              />
            </label>

            <label className="block sm:col-span-2 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                Number
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={60}
                value={cleanedNumber}
                onChange={(e) => setNumberInput(cleanNumberString(e.target.value, clampedLimit))}
                placeholder="2027"
                className="saas-input w-full px-4 py-3 text-base font-bold text-light-on-surface tracking-wider"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleGenerateNumber}
              className="btn-orange-primary text-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>Generate Number</span>
            </button>

            <button
              type="button"
              disabled={!numberWordsText}
              onClick={() => speakWithAccent(numberWordsText, accent, 0.88)}
              className="btn-action text-sm disabled:opacity-40"
            >
              <Volume2 className="w-4 h-4 text-light-primary" />
              <span>Listen ({accent})</span>
            </button>
          </div>

          <div className="p-5 rounded-md bg-light-background border border-light-outline-variant space-y-2.5">
            <div className="font-headline text-xl font-bold text-light-primary break-all tabular-nums">
              {cleanedNumber || 'Type or generate a number.'}
            </div>
            {numberWordsText && (
              <p className="font-headline text-lg font-bold text-light-on-surface leading-relaxed">
                {numberWordsText}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Portaled Word Detail Popup */}
      {selectedWord &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedWord.palabra}
            onClick={() => {
              setSelectedWord(null);
              stopSpeakingUK();
            }}
            className="fixed inset-0 z-[100] bg-light-on-background/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl" aria-hidden="true">
                    {selectedWord.emoji || '✨'}
                  </span>
                  <div>
                    <h3 className="font-display text-3xl font-bold text-light-on-surface leading-tight">
                      {selectedWord.palabra}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {selectedWord.num && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-light-primary-container text-light-on-primary-container">
                          #{selectedWord.num}
                        </span>
                      )}
                      {selectedWord.categoria && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-secondary-container text-light-on-secondary-container">
                          {selectedWord.categoria}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedWord(null);
                    stopSpeakingUK();
                  }}
                  aria-label="Close"
                  className="w-9 h-9 rounded-full bg-light-background border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakWithAccent(selectedWord.palabra, accent, 0.9)}
                    className="btn-orange-primary text-xs px-4 py-2 min-h-[38px]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen ({accent})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakWithAccent(selectedWord.palabra, accent, 0.58)}
                    className="btn-action text-xs px-4 py-2 min-h-[38px]"
                  >
                    <span>Slow</span>
                  </button>
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-0.5"
                  role="group"
                  aria-label="Voice Accent"
                >
                  {(['UK', 'US'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        handleAccentChange(opt);
                        speakWithAccent(selectedWord.palabra, opt, 0.9);
                      }}
                      className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                        accent === opt
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Definition
                </span>
                <p className="text-base font-bold text-light-on-surface leading-relaxed">
                  {selectedWord.significado}
                </p>
              </div>

              {selectedWord.ejemplo && (
                <div className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
                      Example
                    </span>
                    <button
                      type="button"
                      onClick={() => speakWithAccent(selectedWord.ejemplo, accent, 0.9)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-light-on-surface-variant hover:text-light-primary transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-light-primary" />
                      <span>Listen ({accent})</span>
                    </button>
                  </div>
                  <p className="text-sm font-bold text-light-on-surface leading-relaxed">
                    “{selectedWord.ejemplo}”
                  </p>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
