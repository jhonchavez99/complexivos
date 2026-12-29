import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  LifeBuoy,
  LogOut,
  MessageSquareText,
  Printer,
  RotateCcw,
  Send,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { SpellingBeeWord, StudentRosterItem } from '../../types';
import {
  MASLOW_WORD_CATEGORIES,
  matchesSpellingCaseInsensitive,
  type MaslowWordCategory,
} from '../../data/maslowSpellingBee';
import {
  loadSpeechAccent,
  saveSpeechAccent,
  speakWithAccent,
  stopSpeakingUK,
  type SpeechAccent,
} from '../../data/wordDictionary';
import { GiftBoxIcon, WhiteBowIcon } from '../FestiveChrome';
import {
  clearCheckpoint,
  loadCheckpoint,
  postResultToOptionalSheets,
  saveCheckpoint,
  saveLeaderboardEntry,
  savePlayerMessage,
  WALL_EMOJIS,
  type LeaderboardEntry,
  type PlayerWallMessage,
  type PracticeCheckpoint,
  type PracticeWordResult,
} from './storage';

const WORD_TIME_SECONDS = 15;
const WORD_TIME_TICKS = WORD_TIME_SECONDS * 10; // 150 ticks @ 100ms
const MAX_MISTAKES = 5;

export type PracticeStage = 'setup' | 'playing' | 'report';

interface PracticeViewProps {
  words: SpellingBeeWord[];
  students: StudentRosterItem[];
  leaderboard: LeaderboardEntry[];
  sheetsUrl?: string;
  onFocusModeChange: (active: boolean) => void;
  onStageChange?: (stage: PracticeStage) => void;
  onLeaderboardUpdated: () => void;
}

function shuffleWords(list: SpellingBeeWord[]): SpellingBeeWord[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function PracticeView({
  words,
  students,
  leaderboard,
  sheetsUrl,
  onFocusModeChange,
  onStageChange,
  onLeaderboardUpdated,
}: PracticeViewProps) {
  const [stage, setStageState] = useState<PracticeStage>('setup');
  const setStage = useCallback(
    (next: PracticeStage) => {
      setStageState(next);
      onStageChange?.(next);
    },
    [onStageChange]
  );

  // Setup fields (Course + Student Dropdown from Notion roster)
  const [course, setCourse] = useState<'7th A' | '7th B'>('7th A');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [category, setCategory] = useState<MaslowWordCategory>('All');
  const [accent, setAccent] = useState<SpeechAccent>(loadSpeechAccent);
  const [setupError, setSetupError] = useState('');

  const handleAccentChange = (next: SpeechAccent) => {
    setAccent(next);
    saveSpeechAccent(next);
  };

  const courseStudents = useMemo(() => {
    const normalizedCourse = course.toLowerCase();
    return students
      .filter((s) => s.course.trim().toLowerCase() === normalizedCourse)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, course]);

  // Recovery modal
  const [pendingCheckpoint, setPendingCheckpoint] = useState<PracticeCheckpoint | null>(null);
  const [discardInput, setDiscardInput] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [refreshWarning, setRefreshWarning] = useState('');

  // Active practice state
  const [practiceList, setPracticeList] = useState<SpellingBeeWord[]>([]);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [results, setResults] = useState<PracticeWordResult[]>([]);
  const [attemptDate, setAttemptDate] = useState('');
  const [usedLifelines, setUsedLifelines] = useState({
    replay: false,
    example: false,
    def: false,
  });
  const [lifelinesThisWord, setLifelinesThisWord] = useState<string[]>([]);

  // Per-word state
  const [wordPhase, setWordPhase] = useState<'awaiting_audio' | 'speaking' | 'typing' | 'feedback'>(
    'awaiting_audio'
  );
  const [ticksLeft, setTicksLeft] = useState(WORD_TIME_TICKS);
  const [typedSpelling, setTypedSpelling] = useState('');
  const [feedbackOverlay, setFeedbackOverlay] = useState<{
    isCorrect: boolean;
    title: string;
    expectedWord: string;
  } | null>(null);

  // Lifeline overlay
  const [lifelineOverlay, setLifelineOverlay] = useState<{
    kind: 'example' | 'definition';
    title: string;
    definition: string;
    example?: string;
    emoji?: string;
    secondsLeft: number;
  } | null>(null);

  // Report state
  const [playerMessage, setPlayerMessage] = useState('');
  const [playerEmoji, setPlayerEmoji] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [manualConfirmed, setManualConfirmed] = useState(false);
  const [showMistakeEndBanner, setShowMistakeEndBanner] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const lifelineIntervalRef = useRef<number | null>(null);
  const advanceTimeoutRef = useRef<number | null>(null);
  const ticksLeftRef = useRef(WORD_TIME_TICKS);
  const submitLockRef = useRef(false);
  const submittedPageIdRef = useRef<string | null>(null);
  const autoSubmitPromiseRef = useRef<Promise<string | null> | null>(null);
  const lastSubmittedEntryRef = useRef<LeaderboardEntry | null>(null);

  const availableCategories = useMemo(() => {
    const present = new Set(words.map((w) => w.categoria).filter(Boolean));
    return MASLOW_WORD_CATEGORIES.filter((c) => c === 'All' || present.has(c));
  }, [words]);

  const filteredPool = useMemo(() => {
    if (category === 'All') return words;
    return words.filter((w) => w.categoria === category);
  }, [words, category]);

  const currentWord = practiceList[practiceIndex] || null;

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopAllTimers = useCallback(() => {
    stopTimer();
    if (lifelineIntervalRef.current !== null) {
      window.clearInterval(lifelineIntervalRef.current);
      lifelineIntervalRef.current = null;
    }
    if (advanceTimeoutRef.current !== null) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    stopSpeakingUK();
  }, [stopTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllTimers();
      onFocusModeChange(false);
    };
  }, [stopAllTimers, onFocusModeChange]);

  // Warn before reload while a practice checkpoint is active
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (stage === 'playing') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [stage]);

  // Check for unfinished checkpoint on mount
  useEffect(() => {
    const saved = loadCheckpoint();
    if (!saved) return;

    const nextRefreshCount = (saved.refreshCount || 0) + 1;
    if (nextRefreshCount >= 3) {
      clearCheckpoint();
      setRefreshWarning('Previous practice closed after too many page refreshes.');
      return;
    }

    const updated = { ...saved, refreshCount: nextRefreshCount };
    saveCheckpoint(updated);
    setPendingCheckpoint(updated);
    if (nextRefreshCount === 2) {
      setRefreshWarning('One more refresh will close your saved session.');
    }
  }, []);

  const finishToReport = useCallback(
    (finalResults: PracticeWordResult[], endedByMistakes: boolean, finalBestStreak: number) => {
      stopAllTimers();
      clearCheckpoint();
      onFocusModeChange(false);
      setResults(finalResults);
      setShowMistakeEndBanner(endedByMistakes);
      setSaveState('idle');
      setManualConfirmed(false);
      setPlayerMessage('');
      setPlayerEmoji('');
      setStage('report');

      // Auto-submit immediately on completion or 5 mistakes (whether or not student clicks Submit Answers)
      const attempted = finalResults.length;
      if (attempted === 0) return;

      const finalCorrect = finalResults.filter((r) => r.isCorrect).length;
      const finalAccuracy = Math.round((finalCorrect / attempted) * 100);
      const finalAvgTime =
        finalResults.reduce((sum, r) => sum + (parseFloat(r.timeSpent) || 0), 0) / attempted;
      const finalLifelines = finalResults.reduce(
        (sum, r) => sum + (r.lifelines === '-' ? 0 : r.lifelines.split(',').length),
        0
      );

      const entry: LeaderboardEntry = {
        id: `run-${Date.now()}`,
        name: selectedStudent.trim() || 'Student',
        course,
        streak: finalBestStreak,
        accuracy: finalAccuracy,
        avgTime: Number(finalAvgTime.toFixed(1)),
        correctCount: finalCorrect,
        totalWords: attempted,
        lifelinesUsed: finalLifelines,
        timestamp: new Date().toISOString(),
      };

      lastSubmittedEntryRef.current = entry;
      submittedPageIdRef.current = null;
      saveLeaderboardEntry(entry);
      onLeaderboardUpdated();

      autoSubmitPromiseRef.current = postResultToOptionalSheets(
        sheetsUrl,
        entry,
        null,
        finalResults
      ).then((res) => {
        if (res.ok && res.pageId) {
          submittedPageIdRef.current = res.pageId;
        }
        onLeaderboardUpdated();
        return res.ok ? res.pageId || null : null;
      });
    },
    [stopAllTimers, onFocusModeChange, setStage, selectedStudent, course, sheetsUrl, onLeaderboardUpdated]
  );

  const handleSubmission = useCallback(
    (isTimeout: boolean) => {
      if (submitLockRef.current || !currentWord) return;
      submitLockRef.current = true;
      stopTimer();
      stopSpeakingUK();
      setWordPhase('feedback');

      const expected = currentWord.palabra.trim();
      const rawTyped = typedSpelling.trim();
      // ZERO capitalization penalty: strictly case-insensitive validation
      const isCorrect = !isTimeout && matchesSpellingCaseInsensitive(rawTyped, currentWord);

      const elapsedSeconds = isTimeout
        ? WORD_TIME_SECONDS.toFixed(1)
        : Math.max(0.1, (WORD_TIME_TICKS - ticksLeftRef.current) / 10).toFixed(1);

      const nextStreak = isCorrect ? streak + 1 : 0;
      const nextBestStreak = Math.max(bestStreak, nextStreak);
      const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
      const nextMistakes = isCorrect ? mistakeCount : mistakeCount + 1;

      const nextResult: PracticeWordResult = {
        word: expected,
        typed: rawTyped === '' ? (isTimeout ? '[Time Out]' : 'EMPTY') : rawTyped,
        isCorrect,
        timeSpent: elapsedSeconds,
        lifelines: lifelinesThisWord.length > 0 ? lifelinesThisWord.join(', ') : '-',
      };
      const nextResults = [...results, nextResult];

      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setCorrectCount(nextCorrect);
      setMistakeCount(nextMistakes);
      setResults(nextResults);
      setFeedbackOverlay({
        isCorrect,
        title: isCorrect ? 'Correct!' : isTimeout ? "Time's up!" : 'Not quite!',
        expectedWord: expected,
      });

      const nextIndex = practiceIndex + 1;
      const endedByMistakes = nextMistakes >= MAX_MISTAKES;
      const endedByCompletion = nextIndex >= practiceList.length;

      if (!endedByMistakes && !endedByCompletion) {
        saveCheckpoint({
          studentName: selectedStudent.trim(),
          studentSurname: '',
          course,
          category,
          practiceList,
          practiceIndex: nextIndex,
          streak: nextStreak,
          bestStreak: nextBestStreak,
          correctCount: nextCorrect,
          mistakeCount: nextMistakes,
          results: nextResults,
          usedLifelines,
          attemptDate,
          refreshCount: 0,
        });
      }

      const delayMs = isCorrect ? 1350 : 2700;
      advanceTimeoutRef.current = window.setTimeout(() => {
        if (endedByMistakes) {
          finishToReport(nextResults, true, nextBestStreak);
          return;
        }
        if (endedByCompletion) {
          finishToReport(nextResults, false, nextBestStreak);
          return;
        }
        submitLockRef.current = false;
        setPracticeIndex(nextIndex);
        setTypedSpelling('');
        setLifelinesThisWord([]);
        setTicksLeft(WORD_TIME_TICKS);
        ticksLeftRef.current = WORD_TIME_TICKS;
        setFeedbackOverlay(null);
        setWordPhase('awaiting_audio');
      }, delayMs);
    },
    [
      currentWord,
      stopTimer,
      typedSpelling,
      streak,
      bestStreak,
      correctCount,
      mistakeCount,
      lifelinesThisWord,
      results,
      practiceIndex,
      practiceList,
      selectedStudent,
      course,
      category,
      usedLifelines,
      attemptDate,
      finishToReport,
    ]
  );

  // Keep latest handleSubmission in a ref so timer callback never uses stale closure
  const submitRef = useRef(handleSubmission);
  useEffect(() => {
    submitRef.current = handleSubmission;
  }, [handleSubmission]);

  const startTimer = useCallback(() => {
    stopTimer();
    ticksLeftRef.current = WORD_TIME_TICKS;
    setTicksLeft(WORD_TIME_TICKS);

    timerRef.current = window.setInterval(() => {
      ticksLeftRef.current -= 1;
      setTicksLeft(ticksLeftRef.current);
      if (ticksLeftRef.current <= 0) {
        stopTimer();
        submitRef.current(true);
      }
    }, 100);
  }, [stopTimer]);

  const handlePlayWord = () => {
    if (!currentWord || wordPhase !== 'awaiting_audio') return;
    setWordPhase('speaking');
    speakWithAccent(currentWord.palabra, accent, 0.86, () => {
      setWordPhase('typing');
      startTimer();
      window.setTimeout(() => inputRef.current?.focus(), 40);
    });
  };

  const handleStartPractice = (e: FormEvent) => {
    e.preventDefault();
    const chosen = selectedStudent.trim();
    if (!chosen) {
      setSetupError('Please select your name from the list.');
      return;
    }
    if (filteredPool.length === 0) {
      setSetupError('No words available in this set.');
      return;
    }

    setSetupError('');
    const shuffled = shuffleWords(filteredPool);
    const nowStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    setPracticeList(shuffled);
    setPracticeIndex(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setMistakeCount(0);
    setResults([]);
    setAttemptDate(nowStr);
    setUsedLifelines({ replay: false, example: false, def: false });
    setLifelinesThisWord([]);
    setTypedSpelling('');
    setTicksLeft(WORD_TIME_TICKS);
    ticksLeftRef.current = WORD_TIME_TICKS;
    setFeedbackOverlay(null);
    setLifelineOverlay(null);
    setWordPhase('awaiting_audio');
    submitLockRef.current = false;
    submittedPageIdRef.current = null;
    autoSubmitPromiseRef.current = null;
    lastSubmittedEntryRef.current = null;
    setManualConfirmed(false);

    saveCheckpoint({
      studentName: chosen,
      studentSurname: '',
      course,
      category,
      practiceList: shuffled,
      practiceIndex: 0,
      streak: 0,
      bestStreak: 0,
      correctCount: 0,
      mistakeCount: 0,
      results: [],
      usedLifelines: { replay: false, example: false, def: false },
      attemptDate: nowStr,
      refreshCount: 0,
    });

    onFocusModeChange(true);
    setStage('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeCheckpoint = () => {
    if (!pendingCheckpoint) return;
    const restoredName = [pendingCheckpoint.studentName, pendingCheckpoint.studentSurname]
      .filter(Boolean)
      .join(' ')
      .trim();
    setSelectedStudent(restoredName);
    setCourse(pendingCheckpoint.course === '7th B' ? '7th B' : '7th A');
    setCategory((pendingCheckpoint.category as MaslowWordCategory) || 'All');
    setPracticeList(pendingCheckpoint.practiceList);
    setPracticeIndex(pendingCheckpoint.practiceIndex);
    setStreak(pendingCheckpoint.streak);
    setBestStreak(pendingCheckpoint.bestStreak);
    setCorrectCount(pendingCheckpoint.correctCount);
    setMistakeCount(pendingCheckpoint.mistakeCount);
    setResults(pendingCheckpoint.results);
    setUsedLifelines(pendingCheckpoint.usedLifelines);
    setAttemptDate(pendingCheckpoint.attemptDate);
    setLifelinesThisWord([]);
    setTypedSpelling('');
    setTicksLeft(WORD_TIME_TICKS);
    ticksLeftRef.current = WORD_TIME_TICKS;
    setWordPhase('awaiting_audio');
    submitLockRef.current = false;
    setPendingCheckpoint(null);
    onFocusModeChange(true);
    setStage('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDiscard = (e: FormEvent) => {
    e.preventDefault();
    if (discardInput.trim().toLowerCase() === 'discard') {
      clearCheckpoint();
      setPendingCheckpoint(null);
      setShowDiscardConfirm(false);
      setDiscardInput('');
    }
  };

  const handleExitPractice = () => {
    stopAllTimers();
    clearCheckpoint();
    onFocusModeChange(false);
    setStage('setup');
  };

  // --- 3 Lifelines ---
  const handleLifelineReplay = () => {
    if (wordPhase !== 'typing' || usedLifelines.replay || !currentWord) return;
    stopTimer();
    setUsedLifelines((prev) => ({ ...prev, replay: true }));
    setLifelinesThisWord((prev) => [...prev, 'Replay']);
    setWordPhase('speaking');
    speakWithAccent(currentWord.palabra, accent, 0.82, () => {
      setWordPhase('typing');
      startTimer();
      window.setTimeout(() => inputRef.current?.focus(), 40);
    });
  };

  const triggerTimedLifelineOverlay = (
    kind: 'example' | 'definition',
    payload: { title: string; definition: string; example?: string; emoji?: string }
  ) => {
    stopTimer();
    setLifelineOverlay({ ...payload, kind, secondsLeft: 5 });

    if (lifelineIntervalRef.current !== null) {
      window.clearInterval(lifelineIntervalRef.current);
    }

    let remaining = 5;
    lifelineIntervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (lifelineIntervalRef.current !== null) {
          window.clearInterval(lifelineIntervalRef.current);
          lifelineIntervalRef.current = null;
        }
        setLifelineOverlay(null);
        startTimer();
        window.setTimeout(() => inputRef.current?.focus(), 50);
      } else {
        setLifelineOverlay((prev) => (prev ? { ...prev, secondsLeft: remaining } : null));
      }
    }, 1000);
  };

  const handleLifelineExample = () => {
    if (wordPhase !== 'typing' || usedLifelines.example || !currentWord) return;
    setUsedLifelines((prev) => ({ ...prev, example: true }));
    setLifelinesThisWord((prev) => [...prev, 'Example']);
    const masked =
      currentWord.ejemploOculto ||
      currentWord.ejemplo.replace(new RegExp(currentWord.palabra, 'gi'), '***');
    triggerTimedLifelineOverlay('example', {
      title: 'Example Sentence',
      definition: currentWord.significado,
      example: masked,
      emoji: currentWord.emoji,
    });
  };

  const handleLifelineDefinition = () => {
    if (wordPhase !== 'typing' || usedLifelines.def || !currentWord) return;
    setUsedLifelines((prev) => ({ ...prev, def: true }));
    setLifelinesThisWord((prev) => [...prev, 'Definition']);
    triggerTimedLifelineOverlay('definition', {
      title: 'Definition',
      definition: currentWord.significado,
      emoji: currentWord.emoji,
    });
  };

  // --- Podium Hint ---
  const podiumHintText = useMemo(() => {
    if (leaderboard.length === 0) return '';
    const topStreak = leaderboard[0].streak || 0;
    const diff = topStreak - streak;
    if (diff > 0 && diff <= 5) {
      return `Only ${diff} more word${diff === 1 ? '' : 's'} to reach #1!`;
    }
    if (topStreak > 0 && streak > topStreak) {
      return 'New #1 Streak!';
    }
    return '';
  }, [leaderboard, streak]);

  // --- Report calculations ---
  const attemptedWords = results.length;
  const accuracy = attemptedWords > 0 ? Math.round((correctCount / attemptedWords) * 100) : 0;
  const avgTimeNum =
    attemptedWords > 0
      ? results.reduce((sum, r) => sum + (parseFloat(r.timeSpent) || 0), 0) / attemptedWords
      : 0;
  const totalLifelinesUsed = results.reduce(
    (sum, r) => sum + (r.lifelines === '-' ? 0 : r.lifelines.split(',').length),
    0
  );

  const canWriteMessage = accuracy > 85;
  const canPickEmoji = accuracy >= 60 && accuracy <= 85;

  const handleSaveToLeaderboard = async () => {
    if (saveState !== 'idle') return;
    setSaveState('saving');

    // Wait for background auto-submission to finish so we never create a duplicate Notion row
    if (autoSubmitPromiseRef.current) {
      await autoSubmitPromiseRef.current;
    }

    const fullName = selectedStudent.trim() || 'Student';
    const entry: LeaderboardEntry = lastSubmittedEntryRef.current || {
      id: `run-${Date.now()}`,
      name: fullName,
      course,
      streak: bestStreak,
      accuracy,
      avgTime: Number(avgTimeNum.toFixed(1)),
      correctCount,
      totalWords: attemptedWords,
      lifelinesUsed: totalLifelinesUsed,
      timestamp: new Date().toISOString(),
    };

    let wallMsg: PlayerWallMessage | null = null;
    if (canWriteMessage && playerMessage.trim()) {
      wallMsg = {
        id: `msg-${Date.now()}`,
        name: fullName,
        course,
        accuracy,
        content: playerMessage.trim().slice(0, 180),
        kind: 'message',
        timestamp: new Date().toISOString(),
      };
      savePlayerMessage(wallMsg);
    } else if (canPickEmoji && playerEmoji) {
      wallMsg = {
        id: `msg-${Date.now()}`,
        name: fullName,
        course,
        accuracy,
        content: playerEmoji,
        kind: 'emoji',
        timestamp: new Date().toISOString(),
      };
      savePlayerMessage(wallMsg);
    }

    if (submittedPageIdRef.current) {
      // Update existing Notion row only if student added a message or emoji
      if (wallMsg) {
        await postResultToOptionalSheets(
          sheetsUrl,
          entry,
          wallMsg,
          results,
          submittedPageIdRef.current
        );
      }
    } else {
      // Fallback: if background auto-send failed earlier, retry full submission now
      saveLeaderboardEntry(entry);
      const retry = await postResultToOptionalSheets(sheetsUrl, entry, wallMsg, results);
      if (retry.ok && retry.pageId) {
        submittedPageIdRef.current = retry.pageId;
      }
    }

    onLeaderboardUpdated();
    setManualConfirmed(true);
    setSaveState('saved');
  };

  const handleRestart = () => {
    stopAllTimers();
    clearCheckpoint();
    onFocusModeChange(false);
    submitLockRef.current = false;
    submittedPageIdRef.current = null;
    autoSubmitPromiseRef.current = null;
    lastSubmittedEntryRef.current = null;
    setManualConfirmed(false);
    setShowMistakeEndBanner(false);
    setSaveState('idle');
    setPracticeList([]);
    setPracticeIndex(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setMistakeCount(0);
    setResults([]);
    setTypedSpelling('');
    setLifelinesThisWord([]);
    setTicksLeft(WORD_TIME_TICKS);
    ticksLeftRef.current = WORD_TIME_TICKS;
    setFeedbackOverlay(null);
    setLifelineOverlay(null);
    setWordPhase('awaiting_audio');
    setStage('setup');
    onLeaderboardUpdated();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Timer display helpers ---
  const secondsVisible = Math.max(0, Math.ceil(ticksLeft / 10));
  const timerPercent = Math.max(0, Math.min(100, (ticksLeft / WORD_TIME_TICKS) * 100));
  const timerBarColor =
    ticksLeft <= 50
      ? 'bg-light-primary'
      : ticksLeft <= 100
      ? 'bg-light-tertiary'
      : 'bg-light-secondary';

  return (
    <div className="space-y-6 fade-in">
      {/* Recovery Modal (Portaled to document.body) */}
      {pendingCheckpoint &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Session Found"
            className="fixed inset-0 z-[100] bg-light-on-background/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md bg-light-surface-container-lowest border-2 border-light-primary rounded-lg p-6 sm:p-8 shadow-2xl text-center space-y-5">
              <img
                src="./images/stitch/spelling-bee-1.png"
                alt="Session Found"
                className="comic-bw w-20 h-20 object-contain mx-auto"
              />
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl font-bold text-light-on-surface">
                  Session Found
                </h2>
                <p className="text-sm text-light-on-surface-variant">
                  Unfinished practice for{' '}
                  <strong className="text-light-on-surface">
                    {pendingCheckpoint.studentName} {pendingCheckpoint.studentSurname}
                  </strong>{' '}
                  (Word {pendingCheckpoint.practiceIndex + 1} of{' '}
                  {pendingCheckpoint.practiceList.length}).
                </p>
                {refreshWarning && (
                  <p className="text-xs font-bold text-light-primary">{refreshWarning}</p>
                )}
              </div>

              {!showDiscardConfirm ? (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleResumeCheckpoint}
                    className="btn-orange-primary flex-1 text-sm"
                  >
                    Resume Practice
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDiscardConfirm(true)}
                    className="btn-action flex-1 text-sm"
                  >
                    Discard
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConfirmDiscard} className="space-y-3 text-left">
                  <label className="block text-xs font-bold text-light-on-surface-variant">
                    Type <span className="text-light-primary">discard</span> to confirm:
                    <input
                      type="text"
                      value={discardInput}
                      onChange={(e) => setDiscardInput(e.target.value)}
                      placeholder="discard"
                      className="saas-input mt-1.5 w-full px-3.5 py-2.5 text-sm text-light-on-surface"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="btn-orange-primary flex-1 text-xs py-2 min-h-[38px]"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDiscardConfirm(false);
                        setDiscardInput('');
                      }}
                      className="btn-action flex-1 text-xs py-2 min-h-[38px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* STAGE 1: SETUP SCREEN (Rendered directly below Hall of Fame) */}
      {stage === 'setup' && (
        <section id="practice-setup" className="max-w-3xl mx-auto">
          <article className="saas-card p-6 sm:p-8 flex flex-col items-center text-center gap-6">
            <img
              src="./images/stitch/spelling-bee-1.png"
              alt="Spelling Bee Practice"
              className="comic-bw w-24 h-24 object-contain"
            />

            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
                Start Practice
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
                  15s / word
                </span>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
                  No capital letter penalty
                </span>
                <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface text-xs font-bold">
                  3 Lifelines · 5 Mistakes Max
                </span>
              </div>
            </div>

            {refreshWarning && !pendingCheckpoint && (
              <p className="text-xs font-bold text-light-primary">{refreshWarning}</p>
            )}

            <form
              onSubmit={handleStartPractice}
              className="w-full max-w-lg space-y-4 text-left"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                    Course
                  </span>
                  <select
                    value={course}
                    onChange={(e) => {
                      setCourse(e.target.value as '7th A' | '7th B');
                      setSelectedStudent('');
                      if (setupError) setSetupError('');
                    }}
                    className="saas-input w-full px-4 py-3 text-sm font-bold text-light-on-surface"
                  >
                    <option value="7th A">7th Grade A</option>
                    <option value="7th B">7th Grade B</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                    Word Set
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MaslowWordCategory)}
                    className="saas-input w-full px-4 py-3 text-sm font-bold text-light-on-surface"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'All' ? `All Words (${words.length})` : cat}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Student Name ({course})
                </span>
                <select
                  value={selectedStudent}
                  onChange={(e) => {
                    setSelectedStudent(e.target.value);
                    if (setupError) setSetupError('');
                  }}
                  aria-label="Student Name"
                  className="saas-input w-full px-4 py-3 text-sm font-bold text-light-on-surface"
                >
                  <option value="">Select your name...</option>
                  {courseStudents.map((stu) => (
                    <option key={stu.id} value={stu.name}>
                      {stu.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Voice Accent
                </span>
                <div
                  className="inline-flex items-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1"
                  role="group"
                  aria-label="Voice Accent"
                >
                  {(['UK', 'US'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAccentChange(opt)}
                      className={`px-4 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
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

              {setupError && (
                <p className="text-xs font-bold text-light-error text-center" role="alert">
                  {setupError}
                </p>
              )}

              <button
                type="submit"
                className="group gift-btn relative w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold transition-colors hover:opacity-95"
              >
                <GiftBoxIcon className="w-5 h-5" />
                <span>Start Practice ({filteredPool.length} words)</span>
                <WhiteBowIcon className="absolute right-4 w-5 h-5" />
              </button>
            </form>
          </article>
        </section>
      )}

      {/* STAGE 2: ACTIVE TIMED PRACTICE (15 SECONDS / CASE-INSENSITIVE) */}
      {stage === 'playing' && currentWord && (
        <section className="max-w-xl mx-auto space-y-5">
          {/* Streak + Progress Bar */}
          <div className="saas-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-headline text-base font-bold">
                  <Flame className="w-4 h-4 text-light-primary" />
                  <span>{streak}</span>
                  <span className="text-xs font-bold ml-0.5">Streak</span>
                </div>

                <span className="px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant text-xs font-bold tabular-nums">
                  Mistakes: {mistakeCount} / {MAX_MISTAKES}
                </span>
              </div>

              <button
                type="button"
                onClick={handleExitPractice}
                className="inline-flex items-center gap-1 text-xs font-bold text-light-on-surface-variant hover:text-light-primary transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>

            {podiumHintText && (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-light-tertiary bg-light-background border border-light-outline-variant rounded-full py-1 px-3">
                <Trophy className="w-3.5 h-3.5" />
                <span>{podiumHintText}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-light-on-surface-variant tabular-nums">
                <span>
                  {selectedStudent} · {course}
                </span>
                <span>
                  Word {practiceIndex + 1} of {practiceList.length}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-300"
                  style={{
                    width: `${Math.round(((practiceIndex + 1) / practiceList.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Main Arena Card */}
          <article className="relative overflow-hidden saas-card p-6 sm:p-8 flex flex-col items-center gap-6">
            {/* Result Flash Overlay */}
            {feedbackOverlay && (
              <div
                className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center backdrop-blur-[2px] ${
                  feedbackOverlay.isCorrect
                    ? 'bg-light-secondary-container/95 text-light-on-secondary-container'
                    : 'bg-light-primary-container/95 text-light-on-primary-container'
                }`}
              >
                {feedbackOverlay.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-16 h-16 text-light-secondary mb-2" />
                    <p className="font-display text-3xl font-bold">{feedbackOverlay.title}</p>
                    <p className="font-headline text-xl font-bold mt-1">
                      {feedbackOverlay.expectedWord}
                    </p>
                  </>
                ) : (
                  <>
                    <XCircle className="w-14 h-14 text-light-primary mb-2" />
                    <p className="font-display text-2xl font-bold">{feedbackOverlay.title}</p>
                    <p className="text-xs font-bold uppercase tracking-wider mt-3 opacity-80">
                      Correct spelling
                    </p>
                    <p className="font-display text-3xl sm:text-4xl font-bold tracking-wide mt-1">
                      {feedbackOverlay.expectedWord}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Lifeline 5-second Overlay */}
            {lifelineOverlay && (
              <div className="absolute inset-0 z-30 bg-light-surface-container-lowest/97 backdrop-blur-sm flex flex-col items-center justify-center p-6 sm:p-8 text-center gap-4">
                <div className="text-4xl" aria-hidden="true">
                  {lifelineOverlay.emoji || (lifelineOverlay.kind === 'example' ? '📝' : '📖')}
                </div>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold uppercase tracking-wider">
                  {lifelineOverlay.title}
                </span>
                <p className="font-body text-base font-bold text-light-on-surface max-w-md">
                  {lifelineOverlay.definition}
                </p>
                {lifelineOverlay.example && (
                  <p className="p-3.5 rounded-md bg-light-background border border-light-outline-variant text-sm font-bold text-light-primary max-w-md">
                    “{lifelineOverlay.example}”
                  </p>
                )}
                <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-headline text-base font-bold tabular-nums">
                  <Clock className="w-4 h-4" />
                  <span>{lifelineOverlay.secondsLeft}s</span>
                </div>
              </div>
            )}

            {/* Accent Switcher + Big Audio Play Button */}
            <div className="flex flex-col items-center gap-3">
              <div
                className="inline-flex items-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1"
                role="group"
                aria-label="Voice Accent"
              >
                {(['UK', 'US'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      handleAccentChange(opt);
                      if (wordPhase === 'awaiting_audio' && currentWord) {
                        setWordPhase('speaking');
                        speakWithAccent(currentWord.palabra, opt, 0.86, () => {
                          setWordPhase('typing');
                          startTimer();
                          window.setTimeout(() => inputRef.current?.focus(), 40);
                        });
                      }
                    }}
                    className={`px-3.5 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      accent === opt
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handlePlayWord}
                disabled={wordPhase !== 'awaiting_audio'}
                aria-label="Listen to word"
                className={`inline-flex items-center justify-center w-24 h-24 rounded-full transition-transform ${
                  wordPhase === 'awaiting_audio'
                    ? 'bg-light-primary text-light-on-primary hover:scale-105 cursor-pointer shadow-lg'
                    : 'bg-light-surface-container text-light-on-surface-variant opacity-60 cursor-not-allowed'
                }`}
              >
                <Volume2 className="w-10 h-10" />
              </button>
              <span className="text-xs font-bold text-light-on-surface-variant">
                {wordPhase === 'awaiting_audio'
                  ? `Tap to hear word (${accent}) · 15s timer starts after audio`
                  : wordPhase === 'speaking'
                  ? 'Listening...'
                  : 'Spell the word'}
              </span>
            </div>

            {/* 15-Second Visual Countdown Timer */}
            <div className="w-full h-9 rounded-full bg-light-background border border-light-outline-variant relative overflow-hidden">
              <div
                className={`h-full transition-[width,background-color] duration-100 ease-linear ${timerBarColor}`}
                style={{ width: `${timerPercent}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center gap-1.5 font-headline text-sm font-bold text-light-on-surface tabular-nums">
                <Clock className="w-4 h-4" />
                <span>{secondsVisible}s</span>
              </div>
            </div>

            {/* Spelling Input + Submit */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (wordPhase === 'typing') handleSubmission(false);
              }}
              className="w-full space-y-4"
              noValidate
            >
              <input
                ref={inputRef}
                type="text"
                value={typedSpelling}
                onChange={(e) => setTypedSpelling(e.target.value)}
                disabled={wordPhase !== 'typing' || Boolean(lifelineOverlay)}
                placeholder={
                  wordPhase === 'awaiting_audio'
                    ? 'Tap the speaker to hear the word...'
                    : 'Type the word here...'
                }
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full px-6 py-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-headline text-2xl font-bold text-center tracking-wider focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-container disabled:opacity-60 transition-colors"
              />

              <button
                type="submit"
                disabled={wordPhase !== 'typing' || Boolean(lifelineOverlay)}
                className="group gift-btn relative w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold transition-colors hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <GiftBoxIcon className="w-5 h-5" />
                <span>Submit Spelling</span>
                <WhiteBowIcon className="absolute right-4 w-5 h-5" />
              </button>
            </form>

            {/* 3 Lifelines */}
            <div className="w-full pt-4 border-t border-light-outline-variant space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant block text-center">
                Lifelines (1 use each per session)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleLifelineReplay}
                  disabled={wordPhase !== 'typing' || usedLifelines.replay || Boolean(lifelineOverlay)}
                  className="btn-action text-xs px-3 py-2.5 min-h-[40px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-light-primary shrink-0" />
                  <span>Repeat word?</span>
                </button>
                <button
                  type="button"
                  onClick={handleLifelineExample}
                  disabled={wordPhase !== 'typing' || usedLifelines.example || Boolean(lifelineOverlay)}
                  className="btn-action text-xs px-3 py-2.5 min-h-[40px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-light-secondary shrink-0" />
                  <span>Example?</span>
                </button>
                <button
                  type="button"
                  onClick={handleLifelineDefinition}
                  disabled={wordPhase !== 'typing' || usedLifelines.def || Boolean(lifelineOverlay)}
                  className="btn-action text-xs px-3 py-2.5 min-h-[40px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <BookOpen className="w-3.5 h-3.5 text-light-tertiary shrink-0" />
                  <span>Definition?</span>
                </button>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* STAGE 3: PERFORMANCE REPORT */}
      {stage === 'report' && (
        <section className="max-w-3xl mx-auto space-y-6">
          <article className="saas-card p-6 sm:p-8 space-y-6">
            {showMistakeEndBanner && (
              <div className="p-3.5 rounded-md bg-light-primary-container text-light-on-primary-container text-sm font-bold text-center">
                5 mistakes reached — practice finished. Review your report below.
              </div>
            )}

            {/* Header & Score Ring */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-light-outline-variant">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
                  Spelling Bee Performance
                </span>
                <h1 className="font-display text-3xl font-bold text-light-on-surface">
                  Performance Report
                </h1>
                <div className="text-sm text-light-on-surface-variant space-y-0.5 pt-1">
                  <p>
                    <strong className="text-light-on-surface">Student:</strong> {selectedStudent}
                  </p>
                  <p>
                    <strong className="text-light-on-surface">Course:</strong> {course} ·{' '}
                    <strong className="text-light-on-surface">Teacher:</strong> Prof. Jhon Chávez
                  </p>
                  <p>
                    <strong className="text-light-on-surface">Date:</strong> {attemptDate}
                  </p>
                </div>
              </div>

              <div className="w-32 h-32 rounded-full border-4 border-light-primary bg-light-primary-container/50 flex flex-col items-center justify-center shrink-0 self-center sm:self-auto">
                <span className="font-display text-3xl font-bold text-light-primary leading-none">
                  {accuracy}%
                </span>
                <span className="text-xs font-bold text-light-on-surface-variant mt-1">
                  {correctCount} / {attemptedWords}
                </span>
              </div>
            </div>

            {/* 3 Stat Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-md bg-light-background border border-light-outline-variant text-center space-y-1">
                <Flame className="w-5 h-5 text-light-primary mx-auto" />
                <div className="font-display text-2xl font-bold text-light-on-surface">
                  {bestStreak}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Best Streak
                </div>
              </div>

              <div className="p-4 rounded-md bg-light-background border border-light-outline-variant text-center space-y-1">
                <Clock className="w-5 h-5 text-light-tertiary mx-auto" />
                <div className="font-display text-2xl font-bold text-light-on-surface">
                  {avgTimeNum.toFixed(1)}s
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Avg. Speed
                </div>
              </div>

              <div className="p-4 rounded-md bg-light-background border border-light-outline-variant text-center space-y-1">
                <LifeBuoy className="w-5 h-5 text-light-secondary mx-auto" />
                <div className="font-display text-2xl font-bold text-light-on-surface">
                  {totalLifelinesUsed}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Lifelines Used
                </div>
              </div>
            </div>

            {/* Word-by-word Results Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-xs font-bold text-light-on-surface-variant">
                    <th className="py-2.5 pr-3">#</th>
                    <th className="py-2.5 pr-3">Word</th>
                    <th className="py-2.5 pr-3">Your Spelling</th>
                    <th className="py-2.5 pr-3 text-center">Status</th>
                    <th className="py-2.5 pr-3 text-center">Time</th>
                    <th className="py-2.5 text-center">Lifelines</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-sm">
                  {results.map((r, idx) => (
                    <tr key={`${r.word}-${idx}`}>
                      <td className="py-2.5 pr-3 text-light-on-surface-variant tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-light-on-surface">{r.word}</td>
                      <td
                        className={`py-2.5 pr-3 font-bold ${
                          r.isCorrect ? 'text-light-secondary' : 'text-light-primary'
                        }`}
                      >
                        {r.typed}
                      </td>
                      <td className="py-2.5 pr-3 text-center">
                        {r.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-light-secondary inline" />
                        ) : (
                          <XCircle className="w-4 h-4 text-light-primary inline" />
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-center text-light-on-surface-variant tabular-nums">
                        {r.timeSpent}s
                      </td>
                      <td className="py-2.5 text-center text-xs text-light-on-surface-variant">
                        {r.lifelines}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Player Message / Emoji Unlock */}
            <div className="p-5 rounded-md bg-light-background border border-light-outline-variant space-y-3 no-print">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                {canWriteMessage
                  ? 'Leave a message for other players'
                  : canPickEmoji
                  ? 'Choose one emoji for the Hall of Fame'
                  : 'Player message wall locked'}
              </h2>

              {canWriteMessage ? (
                <textarea
                  value={playerMessage}
                  onChange={(e) => setPlayerMessage(e.target.value.slice(0, 180))}
                  maxLength={180}
                  rows={2}
                  disabled={saveState === 'saved'}
                  placeholder="Write a short message (max 180 characters)..."
                  className="saas-input w-full p-3 text-sm text-light-on-surface"
                />
              ) : canPickEmoji ? (
                <div className="flex flex-wrap gap-2">
                  {WALL_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      disabled={saveState === 'saved'}
                      onClick={() => setPlayerEmoji(em)}
                      className={`w-11 h-11 rounded-md border text-xl flex items-center justify-center transition-colors ${
                        playerEmoji === em
                          ? 'bg-light-primary-container border-light-primary'
                          : 'bg-white border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-bold text-light-on-surface-variant">
                  Reach 60%+ accuracy for an emoji reaction or 86%+ to write a message.
                </p>
              )}
            </div>

            {/* Confirmation Banner after clicking Submit Answers */}
            {manualConfirmed && (
              <div
                role="status"
                className="p-3.5 rounded-md bg-light-secondary-container text-light-on-secondary-container text-sm font-bold flex items-center justify-center gap-2 no-print"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your answers have been sent and recorded in the Hall of Fame.</span>
              </div>
            )}

            {/* Report Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={handleSaveToLeaderboard}
                disabled={saveState !== 'idle'}
                className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-label text-sm font-bold transition-colors ${
                  saveState === 'saved'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'btn-orange-primary'
                }`}
              >
                {saveState === 'saved' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Answers Sent!</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{saveState === 'saving' ? 'Sending...' : 'Submit Answers'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="btn-action flex-1 min-w-[160px] text-sm"
              >
                <Printer className="w-4 h-4 text-light-primary" />
                <span>Download / Print Report</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="btn-action flex-1 min-w-[140px] text-sm"
              >
                <RotateCcw className="w-4 h-4 text-light-secondary" />
                <span>Try Again</span>
              </button>
            </div>
          </article>
        </section>
      )}
    </div>
  );
}
