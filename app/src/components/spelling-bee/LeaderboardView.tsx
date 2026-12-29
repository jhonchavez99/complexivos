import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Clock, Flame, RefreshCw, Sparkles, Target, Trophy } from 'lucide-react';
import {
  filterLeaderboardByDateRange,
  filterMessagesByDateRange,
  formatShortRunDate,
  SPELLING_MONTH_PRESETS,
  type LeaderboardEntry,
  type PlayerWallMessage,
} from './storage';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  rawEntries?: LeaderboardEntry[];
  messages: PlayerWallMessage[];
  rawMessages?: PlayerWallMessage[];
  contestDateIso?: string;
  onRefresh: () => void;
}

function getCountdown(targetMs: number) {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, mins, secs };
}

function playFestiveAuraChime(): () => void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return () => {};
    const ctx = new AudioCtx();
    // Bright festive chime arpeggio (C5-E5-G5-C6-G5-E5-C5)
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.38);
    });
    return () => {
      ctx.close().catch(() => {});
    };
  } catch {
    return () => {};
  }
}

export function LeaderboardView({
  entries,
  rawEntries,
  messages,
  rawMessages,
  contestDateIso = '2027-02-02T00:00:00',
  onRefresh,
}: LeaderboardViewProps) {
  const [showTop20, setShowTop20] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [auraActive, setAuraActive] = useState(false);
  const auraTimerRef = useRef<number | null>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);

  const hasDateFilter = Boolean(fromDate || toDate);

  const filteredEntries = useMemo(() => {
    if (!hasDateFilter) return entries;
    const source = rawEntries && rawEntries.length > 0 ? rawEntries : entries;
    return filterLeaderboardByDateRange(source, fromDate, toDate);
  }, [entries, rawEntries, hasDateFilter, fromDate, toDate]);

  const filteredMessages = useMemo(() => {
    if (!hasDateFilter) return messages;
    const source = rawMessages && rawMessages.length > 0 ? rawMessages : messages;
    return filterMessagesByDateRange(source, fromDate, toDate);
  }, [messages, rawMessages, hasDateFilter, fromDate, toDate]);

  const targetMs = new Date(contestDateIso).getTime();
  const [countdown, setCountdown] = useState(() => getCountdown(targetMs));

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCountdown(targetMs)), 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  useEffect(() => {
    return () => {
      if (auraTimerRef.current !== null) window.clearTimeout(auraTimerRef.current);
      stopAudioRef.current?.();
    };
  }, []);

  const toggleAuraMode = () => {
    if (auraActive) {
      if (auraTimerRef.current !== null) window.clearTimeout(auraTimerRef.current);
      stopAudioRef.current?.();
      setAuraActive(false);
      return;
    }

    setAuraActive(true);
    stopAudioRef.current = playFestiveAuraChime();
    auraTimerRef.current = window.setTimeout(() => {
      setAuraActive(false);
      stopAudioRef.current?.();
    }, 8000);
  };

  const visibleEntries = filteredEntries.slice(0, showTop20 ? 20 : 5);

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in relative">
      {/* Festive Aura Overlay Burst */}
      {auraActive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="snowflake text-2xl select-none"
              style={{
                left: `${(i * 5.7) % 96}%`,
                animationDuration: `${2.8 + (i % 4) * 0.7}s`,
                animationDelay: `${(i % 5) * 0.25}s`,
              }}
            >
              {i % 3 === 0 ? '⭐' : i % 3 === 1 ? '❄️' : '🎁'}
            </span>
          ))}
        </div>
      )}

      <article
        className={`saas-card p-6 sm:p-8 space-y-6 transition-all ${
          auraActive ? 'ring-4 ring-light-primary/35 border-light-primary' : ''
        }`}
      >
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="./images/stitch/class-resources-9.png"
              alt="Hall of Fame"
              className="comic-bw w-16 h-16 object-contain shrink-0"
            />
            <div>
              <h2 className="font-display text-3xl font-bold text-light-on-surface">
                Hall of Fame
              </h2>
              <p className="text-xs font-bold uppercase tracking-wider text-light-primary">
                7th Grade · Best Streak
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleAuraMode}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs font-bold border transition-all ${
                auraActive
                  ? 'bg-light-primary text-light-on-primary border-light-primary shadow-lg'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{auraActive ? 'Aura Active' : 'Aura Mode'}</span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:border-light-primary transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-light-primary" />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTop20((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs font-bold border transition-colors ${
                showTop20
                  ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <span>{showTop20 ? 'Back to Top 5' : 'Curiosity: Top 20'}</span>
            </button>
          </div>
        </div>

        {/* Contest Countdown */}
        <div className="p-4 rounded-md bg-light-background border border-light-outline-variant text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant block">
            Countdown to the Spelling Contest
          </span>
          <div className="flex items-center justify-center gap-2.5 sm:gap-3">
            {(
              [
                ['Days', String(countdown.days)],
                ['Hrs', String(countdown.hours).padStart(2, '0')],
                ['Min', String(countdown.mins).padStart(2, '0')],
                ['Sec', String(countdown.secs).padStart(2, '0')],
              ] as const
            ).map(([label, val]) => (
              <div
                key={label}
                className="min-w-[62px] px-3 py-2 rounded-md bg-white border border-light-outline-variant text-center"
              >
                <div className="font-display text-2xl font-bold text-light-primary leading-none tabular-nums">
                  {val}
                </div>
                <div className="text-[10px] font-bold uppercase text-light-on-surface-variant mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-label text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
              <Calendar className="w-3.5 h-3.5 text-light-primary" />
              <span>Filter by Date</span>
            </span>
            <span className="font-label text-xs font-bold text-light-on-surface-variant tabular-nums">
              {filteredEntries.length} ranked
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Filter ranking by month"
          >
            {SPELLING_MONTH_PRESETS.map((preset) => {
              const isActive = preset.from === fromDate && preset.to === toDate;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setFromDate(preset.from);
                    setToDate(preset.to);
                  }}
                  className={`px-2.5 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-light-on-surface-variant">
              <span>From</span>
              <input
                type="date"
                aria-label="From date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-2.5 py-1 rounded-md bg-white border border-light-outline-variant text-xs font-bold text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-light-on-surface-variant">
              <span>To</span>
              <input
                type="date"
                aria-label="To date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-2.5 py-1 rounded-md bg-white border border-light-outline-variant text-xs font-bold text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </label>
            {hasDateFilter && (
              <button
                type="button"
                onClick={() => {
                  setFromDate('');
                  setToDate('');
                }}
                className="px-3 py-1 rounded-full bg-white border border-light-outline-variant text-xs font-bold text-light-primary hover:bg-light-primary-container transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Scoreboard List */}
        {visibleEntries.length === 0 ? (
          <div className="p-8 rounded-md bg-light-background border border-light-outline-variant text-center space-y-3">
            <Trophy className="w-8 h-8 text-light-primary mx-auto opacity-60" />
            <p className="text-sm font-bold text-light-on-surface-variant">
              {hasDateFilter
                ? 'No practice runs found for the selected dates.'
                : 'No streaks recorded yet. Finish a practice round to claim #1!'}
            </p>
            {hasDateFilter && (
              <button
                type="button"
                onClick={() => {
                  setFromDate('');
                  setToDate('');
                }}
                className="inline-flex items-center px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-bold hover:opacity-90 transition-opacity"
              >
                Show All Dates
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleEntries.map((item, idx) => {
              const rankBadge =
                idx === 0 ? '👑' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
              const cardAccent =
                idx === 0
                  ? 'bg-light-primary-container/50 border-light-primary'
                  : idx === 1
                  ? 'bg-light-secondary-container/45 border-light-secondary/50'
                  : 'bg-light-background border-light-outline-variant';
              const runDateLabel = formatShortRunDate(item.timestamp);

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-md border flex items-center justify-between gap-4 ${cardAccent}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 text-center font-display text-xl font-bold shrink-0">
                      {rankBadge}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-headline text-base font-bold text-light-on-surface truncate">
                          {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-light-outline-variant text-[11px] font-bold text-light-primary">
                          {item.course}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-light-on-surface-variant mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Target className="w-3.5 h-3.5 text-light-secondary" />
                          {item.accuracy}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-light-tertiary" />
                          {item.avgTime.toFixed(1)}s
                        </span>
                        {runDateLabel && (
                          <span className="inline-flex items-center gap-1 text-light-on-surface-variant/80">
                            <Calendar className="w-3 h-3" />
                            {runDateLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-light-on-surface-variant block">
                      Streak
                    </span>
                    <span className="inline-flex items-center gap-1 font-display text-2xl font-bold text-light-primary leading-none tabular-nums">
                      <Flame className="w-4 h-4" />
                      {item.streak}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Player Messages Wall */}
        <div className="pt-5 border-t border-dashed border-light-outline-variant space-y-3">
          <h3 className="font-headline text-lg font-bold text-light-on-surface">
            Player Messages
          </h3>
          {filteredMessages.length === 0 ? (
            <p className="text-xs font-bold text-light-on-surface-variant">
              {hasDateFilter
                ? 'No player messages for the selected dates.'
                : 'No player messages yet. Score 60%+ in Practice to post on the wall.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMessages.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-1"
                >
                  <div className="text-[11px] font-bold text-light-on-surface-variant">
                    {m.name} · {m.course} · {m.accuracy}%
                  </div>
                  <div
                    className={
                      m.kind === 'emoji'
                        ? 'text-2xl'
                        : 'text-sm font-bold text-light-on-surface'
                    }
                  >
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
