import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GRADE_LABELS,
  type GradeId,
  type SpellingBeeWord,
  type StudentRosterItem,
} from '../types';
import { MASLOW_7TH_SPELLING_WORDS } from '../data/maslowSpellingBee';
import { MASLOW_STUDENTS } from '../data/maslowStudents';
import { LeaderboardView } from './spelling-bee/LeaderboardView';
import { PracticeView, type PracticeStage } from './spelling-bee/PracticeView';
import { RulesView } from './spelling-bee/RulesView';
import {
  fetchNotionSpellingResults,
  fetchNotionStudents,
  loadLeaderboard,
  loadPlayerMessages,
  loadRawLeaderboardRuns,
  RAW_LEADERBOARD_KEY,
  sortLeaderboard,
  type LeaderboardEntry,
  type PlayerWallMessage,
} from './spelling-bee/storage';
import { VocabularyView } from './spelling-bee/VocabularyView';
import { WordGuideView } from './spelling-bee/WordGuideView';

type BeeTabId = 'home' | 'vocabulary' | 'guide' | 'rules';

interface SpellingBeeTabProps {
  selectedGrade: GradeId;
  maslowWords: SpellingBeeWord[];
  students?: StudentRosterItem[];
  sheetsUrl?: string;
  contestDate?: string;
  onBack: () => void;
}

const BEE_TABS: { id: BeeTabId; label: string }[] = [
  { id: 'home', label: 'Hall of Fame' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'guide', label: 'Word Guide' },
  { id: 'rules', label: 'Rules' },
];

export function SpellingBeeTab({
  selectedGrade,
  maslowWords,
  students,
  sheetsUrl,
  contestDate,
  onBack,
}: SpellingBeeTabProps) {
  const [activeTab, setActiveTab] = useState<BeeTabId>('home');
  const [practiceStage, setPracticeStage] = useState<PracticeStage>('setup');
  const [practiceFocusLocked, setPracticeFocusLocked] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [rawLeaderboard, setRawLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadRawLeaderboardRuns()
  );
  const [messages, setMessages] = useState<PlayerWallMessage[]>(() => loadPlayerMessages());
  const [rawMessages, setRawMessages] = useState<PlayerWallMessage[]>(() => loadPlayerMessages());
  const [liveStudents, setLiveStudents] = useState<StudentRosterItem[] | null>(null);

  const activeWords = useMemo(
    () => (maslowWords.length > 0 ? maslowWords : MASLOW_7TH_SPELLING_WORDS),
    [maslowWords]
  );

  const activeStudents = useMemo(() => {
    if (liveStudents && liveStudents.length > 0) return liveStudents;
    if (students && students.length > 0) return students;
    return MASLOW_STUDENTS;
  }, [liveStudents, students]);

  const refreshBoard = useCallback(() => {
    const localEntries = loadLeaderboard();
    const localRaw = loadRawLeaderboardRuns();
    const localMsgs = loadPlayerMessages();
    setLeaderboard(localEntries);
    setRawLeaderboard(localRaw);
    setMessages(localMsgs);
    setRawMessages(localMsgs);

    if (sheetsUrl && !sheetsUrl.includes('script.google.com')) {
      fetchNotionSpellingResults(sheetsUrl).then((remote) => {
        if (!remote) return;
        const sorted = sortLeaderboard(remote.entries);
        setLeaderboard(sorted);
        setRawLeaderboard(remote.rawEntries);
        setMessages(remote.messages.slice(0, 12));
        setRawMessages(remote.rawMessages);
        try {
          localStorage.setItem('maslow_bee_leaderboard_v1', JSON.stringify(sorted));
          localStorage.setItem(
            RAW_LEADERBOARD_KEY,
            JSON.stringify(remote.rawEntries.slice(0, 500))
          );
          localStorage.setItem('maslow_bee_messages_v1', JSON.stringify(remote.messages.slice(0, 12)));
        } catch {
          // ignore
        }
      });
    }
  }, [sheetsUrl]);

  useEffect(() => {
    refreshBoard();
  }, [refreshBoard]);

  useEffect(() => {
    let active = true;
    if (sheetsUrl && !sheetsUrl.includes('script.google.com')) {
      fetchNotionStudents(sheetsUrl).then((remote) => {
        if (active && remote && remote.length > 0) {
          setLiveStudents(remote);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [sheetsUrl]);

  const handleTabChange = (tab: BeeTabId) => {
    if (practiceFocusLocked && tab !== 'home') return;
    setActiveTab(tab);
    if (tab === 'home') refreshBoard();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col relative z-10 fade-in">
      {/* Stitch Holiday Header Bar for Spelling Bee Trainer */}
      <header className="relative z-20 w-full border-b border-light-outline-variant bg-light-surface-container-lowest no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <button
            type="button"
            disabled={practiceFocusLocked}
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:text-light-on-surface hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>{GRADE_LABELS[selectedGrade]}</span>
          </button>

          <nav aria-label="Spelling Bee sections" className="md:mx-auto">
            <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1">
              {BEE_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={practiceFocusLocked && tab.id !== 'home'}
                    onClick={() => handleTabChange(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3.5 sm:px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="hidden md:block w-28" aria-hidden="true" />
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'home' && (
          <div className="space-y-8">
            {/* Main Screen: Hall of Fame FIRST when on setup, then Practice Setup right below */}
            {practiceStage === 'setup' && (
              <LeaderboardView
                entries={leaderboard}
                rawEntries={rawLeaderboard}
                messages={messages}
                rawMessages={rawMessages}
                contestDateIso={contestDate}
                onRefresh={refreshBoard}
              />
            )}

            <PracticeView
              words={activeWords}
              students={activeStudents}
              leaderboard={leaderboard}
              sheetsUrl={sheetsUrl}
              onFocusModeChange={setPracticeFocusLocked}
              onStageChange={setPracticeStage}
              onLeaderboardUpdated={refreshBoard}
            />
          </div>
        )}

        {activeTab === 'vocabulary' && <VocabularyView words={activeWords} />}

        {activeTab === 'guide' && <WordGuideView words={activeWords} />}

        {activeTab === 'rules' && <RulesView />}
      </main>
    </div>
  );
}
