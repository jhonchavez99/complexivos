import type {
  ClassPlanItem,
  MonthlyRoutine,
  SpellingBeeWord,
  StudentRosterItem,
} from '../../types';

export interface PracticeWordResult {
  word: string;
  typed: string;
  isCorrect: boolean;
  timeSpent: string;
  lifelines: string;
}

export interface PracticeCheckpoint {
  studentName: string;
  studentSurname: string;
  course: string;
  category: string;
  practiceList: SpellingBeeWord[];
  practiceIndex: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  mistakeCount: number;
  results: PracticeWordResult[];
  usedLifelines: { replay: boolean; example: boolean; def: boolean };
  attemptDate: string;
  refreshCount: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  course: string;
  streak: number;
  accuracy: number;
  avgTime: number;
  correctCount: number;
  totalWords: number;
  lifelinesUsed: number;
  wordDetails?: string;
  timestamp: string;
}

export interface PlayerWallMessage {
  id: string;
  name: string;
  course: string;
  accuracy: number;
  content: string;
  kind: 'message' | 'emoji';
  timestamp: string;
}

export const CHECKPOINT_KEY = 'maslow_bee_checkpoint_v1';
export const LEADERBOARD_KEY = 'maslow_bee_leaderboard_v1';
export const RAW_LEADERBOARD_KEY = 'maslow_bee_raw_runs_v1';
export const MESSAGES_KEY = 'maslow_bee_messages_v1';

export const WALL_EMOJIS = ['🎉', '🔥', '👏', '⭐', '💪', '🏆', '😊', '❄️'] as const;

export interface SpellingMonthPreset {
  id: string;
  label: string;
  from: string;
  to: string;
}

export const SPELLING_MONTH_PRESETS: SpellingMonthPreset[] = [
  { id: 'all', label: 'All Dates', from: '', to: '' },
  { id: '2026-12', label: 'Dec', from: '2026-12-01', to: '2026-12-31' },
  { id: '2027-01', label: 'Jan', from: '2027-01-01', to: '2027-01-31' },
  { id: '2027-02', label: 'Feb', from: '2027-02-01', to: '2027-02-28' },
  { id: '2027-03', label: 'Mar', from: '2027-03-01', to: '2027-03-31' },
  { id: '2027-04', label: 'Apr', from: '2027-04-01', to: '2027-04-30' },
  { id: '2027-05', label: 'May', from: '2027-05-01', to: '2027-05-31' },
  { id: '2027-06', label: 'Jun', from: '2027-06-01', to: '2027-06-30' },
  { id: '2027-07', label: 'Jul', from: '2027-07-01', to: '2027-07-31' },
];

export function toEcuadorDateYmd(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Guayaquil',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function formatShortRunDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guayaquil',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(5, 10);
  }
}

export function matchesDateWindow(
  iso: string | undefined,
  fromDate: string,
  toDate: string
): boolean {
  if (!fromDate && !toDate) return true;
  const ymd = toEcuadorDateYmd(iso);
  if (!ymd) return false;
  if (fromDate && ymd < fromDate) return false;
  if (toDate && ymd > toDate) return false;
  return true;
}

export function filterLeaderboardByDateRange(
  rawEntries: LeaderboardEntry[],
  fromDate: string,
  toDate: string
): LeaderboardEntry[] {
  const filtered = rawEntries.filter((e) => matchesDateWindow(e.timestamp, fromDate, toDate));
  return sortLeaderboard(filtered);
}

export function filterMessagesByDateRange(
  rawMessages: PlayerWallMessage[],
  fromDate: string,
  toDate: string
): PlayerWallMessage[] {
  return rawMessages
    .filter((m) => matchesDateWindow(m.timestamp, fromDate, toDate))
    .slice(0, 12);
}

export function loadCheckpoint(): PracticeCheckpoint | null {
  try {
    const raw = localStorage.getItem(CHECKPOINT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PracticeCheckpoint;
    if (!parsed || !Array.isArray(parsed.practiceList) || parsed.practiceList.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCheckpoint(data: PracticeCheckpoint): void {
  try {
    localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable
  }
}

export function clearCheckpoint(): void {
  try {
    localStorage.removeItem(CHECKPOINT_KEY);
  } catch {
    // Ignore
  }
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const bestByStudent = new Map<string, LeaderboardEntry>();
  for (const item of entries) {
    if (!item || !item.name) continue;
    const key = `${item.name.trim().toLowerCase()}__${(item.course || '').trim().toLowerCase()}`;
    const existing = bestByStudent.get(key);
    if (!existing) {
      bestByStudent.set(key, item);
      continue;
    }
    const isBetter =
      item.streak > existing.streak ||
      (item.streak === existing.streak && item.accuracy > existing.accuracy) ||
      (item.streak === existing.streak &&
        item.accuracy === existing.accuracy &&
        item.avgTime < existing.avgTime);
    if (isBetter) {
      bestByStudent.set(key, item);
    }
  }

  return Array.from(bestByStudent.values()).sort((a, b) => {
    if (b.streak !== a.streak) return b.streak - a.streak;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return a.avgTime - b.avgTime;
  });
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortLeaderboard(parsed) : [];
  } catch {
    return [];
  }
}

export function loadRawLeaderboardRuns(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(RAW_LEADERBOARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore
  }
  return loadLeaderboard();
}

export function saveLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const currentRaw = loadRawLeaderboardRuns();
  const nextRaw = [entry, ...currentRaw.filter((e) => e.id !== entry.id)].slice(0, 500);
  try {
    localStorage.setItem(RAW_LEADERBOARD_KEY, JSON.stringify(nextRaw));
  } catch {
    // Ignore
  }
  const next = sortLeaderboard(nextRaw);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadPlayerMessages(): PlayerWallMessage[] {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function savePlayerMessage(msg: PlayerWallMessage): PlayerWallMessage[] {
  const current = loadPlayerMessages();
  const next = [msg, ...current].slice(0, 12);
  try {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export async function postResultToOptionalSheets(
  endpointUrl: string | undefined,
  entry: LeaderboardEntry,
  wallMessage: PlayerWallMessage | null,
  results: PracticeWordResult[],
  existingPageId?: string | null
): Promise<{ ok: boolean; pageId?: string }> {
  if (!endpointUrl) return { ok: false };
  const cleanBase = endpointUrl.replace(/\/+$/, '');
  const isNotionBridge = !cleanBase.includes('script.google.com');
  const targetUrl = isNotionBridge ? `${cleanBase}/spelling-result` : cleanBase;

  try {
    const payload = {
      ...(existingPageId && isNotionBridge ? { pageId: existingPageId } : {}),
      studentName: entry.name,
      grade: entry.course,
      correctCount: entry.correctCount,
      totalWords: entry.totalWords,
      accuracy: entry.accuracy,
      bestStreak: entry.streak,
      avgTime: entry.avgTime.toFixed(1),
      lifelinesUsed: entry.lifelinesUsed,
      playerMessage: wallMessage?.kind === 'message' ? wallMessage.content : '',
      playerEmoji: wallMessage?.kind === 'emoji' ? wallMessage.content : '',
      wallEntryType: wallMessage?.kind || 'none',
      wordDetails: results
        .map((r, i) => `${i + 1}. ${r.word}: ${r.isCorrect ? 'OK' : 'X'} (${r.timeSpent}s)`)
        .join(', '),
    };
    const res = await fetch(targetUrl, {
      method: 'POST',
      redirect: 'follow',
      cache: 'no-cache',
      headers: {
        'Content-Type': isNotionBridge ? 'application/json' : 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    try {
      const json = (await res.json()) as { ok?: boolean; pageId?: string };
      return { ok: json.ok !== false, pageId: json.pageId || existingPageId || undefined };
    } catch {
      return { ok: true, pageId: existingPageId || undefined };
    }
  } catch {
    return { ok: false };
  }
}

export async function fetchNotionSpellingResults(
  notionBridgeUrl: string | undefined
): Promise<{
  ok: boolean;
  notionConfigured?: boolean;
  entries: LeaderboardEntry[];
  rawEntries: LeaderboardEntry[];
  messages: PlayerWallMessage[];
  rawMessages: PlayerWallMessage[];
} | null> {
  if (!notionBridgeUrl) return null;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanBase}/spelling-results`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      notionConfigured?: boolean;
      entries?: LeaderboardEntry[];
      messages?: PlayerWallMessage[];
    };
    if (data.ok === false || data.notionConfigured === false) return null;
    const rawEntries = Array.isArray(data.entries) ? data.entries : [];
    const rawMessages = Array.isArray(data.messages) ? data.messages : [];
    return {
      ok: true,
      notionConfigured: true,
      entries: sortLeaderboard(rawEntries),
      rawEntries,
      messages: rawMessages.slice(0, 12),
      rawMessages,
    };
  } catch {
    return null;
  }
}

export async function fetchNotionMonthlyRoutines(
  notionBridgeUrl: string | undefined
): Promise<MonthlyRoutine[] | null> {
  if (!notionBridgeUrl) return null;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  if (cleanBase.includes('script.google.com')) return null;
  try {
    const res = await fetch(`${cleanBase}/monthly-routines`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      routines?: MonthlyRoutine[];
    };
    if (data.ok && Array.isArray(data.routines) && data.routines.length > 0) {
      return data.routines;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchNotionStudents(
  notionBridgeUrl: string | undefined
): Promise<StudentRosterItem[] | null> {
  if (!notionBridgeUrl) return null;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  if (cleanBase.includes('script.google.com')) return null;
  try {
    const res = await fetch(`${cleanBase}/students`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      students?: StudentRosterItem[];
    };
    if (Array.isArray(data.students) && data.students.length > 0) {
      return data.students;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchNotionSpellingWords(
  notionBridgeUrl: string | undefined
): Promise<SpellingBeeWord[] | null> {
  if (!notionBridgeUrl) return null;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  if (cleanBase.includes('script.google.com')) return null;
  try {
    const res = await fetch(`${cleanBase}/spelling-words`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      words?: SpellingBeeWord[];
    };
    if (data.ok && Array.isArray(data.words) && data.words.length > 0) {
      return data.words;
    }
    return null;
  } catch {
    return null;
  }
}

export async function toggleNotionSpellingWord(
  notionBridgeUrl: string | undefined,
  pageId: string,
  active: boolean
): Promise<boolean> {
  if (!notionBridgeUrl || !pageId || pageId.startsWith('maslow-')) return false;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  if (cleanBase.includes('script.google.com')) return false;
  try {
    const res = await fetch(`${cleanBase}/spelling-word-update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId, active }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchNotionClassPlanning(
  notionBridgeUrl: string | undefined
): Promise<ClassPlanItem[] | null> {
  if (!notionBridgeUrl) return null;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  if (cleanBase.includes('script.google.com')) return null;
  try {
    const res = await fetch(`${cleanBase}/class-planning`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      plans?: ClassPlanItem[];
    };
    if (data.ok && Array.isArray(data.plans) && data.plans.length > 0) {
      return data.plans;
    }
    return null;
  } catch {
    return null;
  }
}

export async function syncClassStatusToNotion(
  notionBridgeUrl: string | undefined,
  pageId: string,
  statusEs: 'Completado' | 'En progreso' | 'Sin empezar'
): Promise<boolean> {
  if (!notionBridgeUrl || !pageId || pageId.startsWith('plan-')) return false;
  const cleanBase = notionBridgeUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanBase}/class-progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId, status: statusEs }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
