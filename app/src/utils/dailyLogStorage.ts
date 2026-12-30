import type {
  AttendanceStatus,
  ConductStatus,
  DailyLogActivityMeta,
  DailyLogCourse,
  DailyLogStudentRow,
} from '../types';
import { getTodayDmy, isoToDmy } from './dailyLogMarkdown';

const ACTIVITIES_STORAGE_KEY = 'maslow_daily_log_activities_v1';
const ROWS_STORAGE_PREFIX = 'maslow_daily_log_rows_v1_';

export const DEFAULT_DAILY_LOG_ACTIVITIES: DailyLogActivityMeta[] = [
  {
    id: 'act-default-1',
    course: '5to A',
    name: 'Tarea: Vocabulary Unit 3',
    sentDate: '22/12/2026',
    gradedDate: '29/12/2026',
  },
  {
    id: 'act-default-2',
    course: '6to A',
    name: 'Classwork: Living Things & Kingdoms',
    sentDate: '18/12/2026',
    gradedDate: '23/12/2026',
  },
  {
    id: 'act-default-3',
    course: '6to B',
    name: 'Classwork: Living Things & Kingdoms',
    sentDate: '18/12/2026',
    gradedDate: '23/12/2026',
  },
  {
    id: 'act-default-4',
    course: '7mo A',
    name: 'Quiz: Human Body Systems',
    sentDate: '15/12/2026',
    gradedDate: '19/12/2026',
  },
  {
    id: 'act-default-5',
    course: '7mo B',
    name: 'Lectura y Comprensión — Flyers A2',
    sentDate: '10/12/2026',
    gradedDate: '16/12/2026',
  },
];

function rowsStorageKey(course: DailyLogCourse, activityName: string): string {
  return `${ROWS_STORAGE_PREFIX}${course}__${activityName.trim().toLowerCase()}`;
}

export function loadLocalActivities(): DailyLogActivityMeta[] {
  try {
    const raw = localStorage.getItem(ACTIVITIES_STORAGE_KEY);
    if (raw === null) return DEFAULT_DAILY_LOG_ACTIVITIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return DEFAULT_DAILY_LOG_ACTIVITIES;
  } catch {
    return DEFAULT_DAILY_LOG_ACTIVITIES;
  }
}

export function saveLocalActivities(activities: DailyLogActivityMeta[]): void {
  try {
    localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities.slice(0, 200)));
  } catch {
    // Ignore storage errors
  }
}

export function loadLocalDailyLogRows(
  course: DailyLogCourse,
  activityName: string
): DailyLogStudentRow[] | null {
  try {
    const raw = localStorage.getItem(rowsStorageKey(course, activityName));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalDailyLogRows(
  course: DailyLogCourse,
  activityName: string,
  rows: DailyLogStudentRow[]
): void {
  try {
    localStorage.setItem(rowsStorageKey(course, activityName), JSON.stringify(rows));
  } catch {
    // Ignore storage errors
  }
}

export function removeLocalDailyLogRows(
  course: DailyLogCourse,
  activityName: string
): void {
  try {
    localStorage.removeItem(rowsStorageKey(course, activityName));
  } catch {
    // Ignore storage errors
  }
}

export interface NotionDailyLogRow {
  pageId: string;
  curso: DailyLogCourse;
  actividad: string;
  descripcionActividad?: string;
  fechaEnvio: string;
  fechaCalificacion: string;
  estudiante: string;
  asistencia: AttendanceStatus;
  comentarioAsistencia: string;
  conducta: ConductStatus;
  reporteConducta: string;
  calificacion: number | null;
  comentarioCalificacion: string;
  updatedAt?: string;
}

export interface NotionDailyLogActivitySummary {
  name: string;
  curso: DailyLogCourse;
  descripcionActividad?: string;
  fechaEnvio: string;
  fechaCalificacion: string;
  count: number;
}

export interface FetchDailyLogsResult {
  ok: boolean;
  notionConfigured?: boolean;
  activities: NotionDailyLogActivitySummary[];
  rows: NotionDailyLogRow[];
  error?: string;
}

export async function fetchNotionDailyLogs(
  bridgeUrl: string | undefined,
  course?: DailyLogCourse,
  activity?: string
): Promise<FetchDailyLogsResult> {
  if (!bridgeUrl) return { ok: false, activities: [], rows: [], error: 'Bridge URL missing' };
  const cleanBase = bridgeUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (course) params.set('course', course);
  if (activity) params.set('activity', activity);
  const qs = params.toString() ? `?${params.toString()}` : '';

  try {
    const res = await fetch(`${cleanBase}/daily-logs${qs}`, { cache: 'no-cache' });
    const data = (await res.json()) as FetchDailyLogsResult;
    if (!res.ok || data.ok === false) {
      return {
        ok: false,
        notionConfigured: data.notionConfigured,
        activities: [],
        rows: [],
        error: data.error || `HTTP ${res.status}`,
      };
    }
    return {
      ok: true,
      notionConfigured: true,
      activities: Array.isArray(data.activities) ? data.activities : [],
      rows: Array.isArray(data.rows) ? data.rows : [],
    };
  } catch (err) {
    return {
      ok: false,
      activities: [],
      rows: [],
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function saveNotionDailyLogs(
  bridgeUrl: string | undefined,
  payload: {
    curso: DailyLogCourse;
    actividad: string;
    previousActividad?: string;
    descripcionActividad?: string;
    fechaEnvio: string;
    fechaCalificacion: string;
    rows: DailyLogStudentRow[];
  }
): Promise<{ ok: boolean; created?: number; updated?: number; error?: string }> {
  if (!bridgeUrl) return { ok: false, error: 'Bridge URL missing' };
  const cleanBase = bridgeUrl.replace(/\/+$/, '');

  try {
    const res = await fetch(`${cleanBase}/daily-logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        curso: payload.curso,
        actividad: payload.actividad,
        previousActividad: payload.previousActividad || payload.actividad,
        descripcionActividad: (payload.descripcionActividad || '').trim(),
        fechaEnvio: isoToDmy(payload.fechaEnvio) || getTodayDmy(),
        fechaCalificacion: isoToDmy(payload.fechaCalificacion) || getTodayDmy(),
        rows: payload.rows.map((r) => ({
          pageId: r.pageId,
          estudiante: r.studentName,
          asistencia: r.attendance,
          comentarioAsistencia: r.attendance === 'Presente' ? '' : r.absenceComment.trim(),
          conducta: r.conduct,
          reporteConducta: r.conduct === 'Normal' ? '' : r.conductComment.trim(),
          calificacion: r.grade.trim() === '' ? null : Number(r.grade),
          comentarioCalificacion: r.gradeComment.trim(),
        })),
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      created?: number;
      updated?: number;
      error?: string;
    };
    if (!res.ok || data.ok === false) {
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    return { ok: true, created: data.created ?? 0, updated: data.updated ?? 0 };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function deleteNotionDailyLogs(
  bridgeUrl: string | undefined,
  payload: { curso: DailyLogCourse; actividad: string }
): Promise<{ ok: boolean; deleted?: number; error?: string }> {
  if (!bridgeUrl) return { ok: false, error: 'Bridge URL missing' };
  const cleanBase = bridgeUrl.replace(/\/+$/, '');

  try {
    const res = await fetch(`${cleanBase}/daily-logs-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        curso: payload.curso,
        actividad: payload.actividad.trim(),
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      deleted?: number;
      error?: string;
    };
    if (!res.ok || data.ok === false) {
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    return { ok: true, deleted: data.deleted ?? 0 };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}
