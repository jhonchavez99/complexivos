import type { DailyLogCourse, DailyLogStudentRow } from '../types';
import { isoToDmy } from './dailyLogMarkdown';

const CSV_HEADERS = [
  'Curso',
  'Actividad',
  'Descripcion_Actividad',
  'Fecha_Envio',
  'Fecha_Calificacion',
  'Estudiante',
  'Asistencia',
  'Comentario_Asistencia',
  'Conducta',
  'Reporte_Conducta',
  'Calificacion',
  'Comentario_Calificacion',
] as const;

function escapeCsvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportDailyLogToCsv(params: {
  course: DailyLogCourse;
  activityName: string;
  activityDescription?: string;
  sentDmy: string;
  gradedDmy: string;
  rows: DailyLogStudentRow[];
}): string {
  const { course, activityName, activityDescription, sentDmy, gradedDmy, rows } = params;
  const sent = isoToDmy(sentDmy);
  const graded = isoToDmy(gradedDmy);
  const desc = (activityDescription || '').trim();

  const lines = [CSV_HEADERS.join(',')];

  for (const r of rows) {
    const gradeNum = r.grade.trim() !== '' ? Number(r.grade) : null;
    const gradeComment =
      gradeNum !== null && !Number.isNaN(gradeNum) && gradeNum < 7
        ? r.gradeComment.trim() || 'No llevó tarea'
        : r.gradeComment.trim();

    lines.push(
      [
        course,
        activityName,
        desc,
        sent,
        graded,
        r.studentName,
        r.attendance,
        r.attendance === 'Presente' ? '' : r.absenceComment.trim(),
        r.conduct,
        r.conduct === 'Normal' ? '' : r.conductComment.trim(),
        r.grade.trim(),
        gradeComment,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // UTF-8 BOM (\uFEFF) preserves accents and ñ in Excel and Google Sheets
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugifyFilename(raw: string): string {
  return String(raw || 'registro')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}
