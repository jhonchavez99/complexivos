import type {
  AttendanceStatus,
  DailyLogCourse,
  DailyLogStudentRow,
  StudentRosterItem,
} from '../types';

export const DAILY_LOG_COURSES: DailyLogCourse[] = [
  '5to A',
  '6to A',
  '6to B',
  '7mo A',
  '7mo B',
];

export const OFFICIAL_DAILY_LOG_ROSTERS: Record<DailyLogCourse, string[]> = {
  '5to A': [
    'Andrade Zurita, Elias Sebastian',
    'Diaz Lasso, Mathias José',
    'Escobar Asimbaya, Gael Alexander',
    'Espin Yanez, Kahlen Emilia',
    'Estevez Mafla, Daliet Charlotte',
    'Garcia Peña, Wilson Andrés',
    'Garzon Sánchez, Juan Fernando',
    'Guallpa Toapanta, Martin Leonel',
    'Leiva Orozco, Alexander Israel',
    'Moreno Franco, Alejandro Leif',
    'Paredes Bustillos, Sofía Mikaela',
    'Puente Ramirez, Paula Monserrat',
    'Velez Vargas, Jacob David',
  ],
  '6to A': [
    'Avila Diaz, Alesia Sarahi',
    'Bravo Leon, Emma Victoria',
    'Gallo Casamen, Isabel Alejandra',
    'Naranjo Patiño, Isaac Benjamin',
    'Proaño Lasso, Leonardo Daniel',
    'Riofrio Díaz, Ambar Doménica',
    'Salazar Quevedo, Erick Mathias',
    'Sandoval Romo, Emma Daniela',
    'Silva Olivares, Said Alejandro',
    'Simbaña Estevez, Julian Nicolas',
    'Suasnavas Oña, Jorge Sebastián',
  ],
  '6to B': [
    'Angulo Velasquez, Jordanna Dasu',
    'Bustamante Paladinez, Amelia Julieta',
    'Granizo Calahorrano, Emiliana Martina',
    'Jaramillo Fuertes, Victoria Danae',
    'Jiménez Chávez, Lukas Sebastian',
    'Leiva Orozco, Sofia Micaela',
    'Navarrete Chacon, Liam Nicolas',
    'Ramirez Salinas, José Ignacio',
    'Rosero Llumiquinga, Tomas Benjamin',
    'Sanchez Clavijo, Adam Mateo',
    'Taco Navarrete, Isaac Alejandro',
    'Taimal Espinosa, Joaquin Emiliano',
    'Zapata Guayasamin, Ivan Emiliano',
  ],
  '7mo A': [
    'Alarcón Almeida, Liam Jeremy',
    'Arcentales Garcés, Amelia Rafaela',
    'Borja Alvarez, Ana Paz',
    'Fierro Zambrano, Ismael Nicolás',
    'Huertas Lopez, Aldrick Samuel',
    'Loachamin Garcia, Thiago Nicholas',
    'Loachamin Loachamin, Johan Leonel',
    'Muñoz Alvear, Martina',
    'Muñoz Alvear, Paula',
    'Olalla Alban, Thiago David',
    'Pacheco Espinosa, Daniel Matias',
    'Quilumba Alvarez, Leonardo Ismael',
    'Quinga Iza, Dilan Francisco',
    'Sanchez Clavijo, Miguel Alejandro',
  ],
  '7mo B': [
    'Chacha Jaramillo, Nicky Mathieu',
    'Delgado Arias, Julian Fernando',
    'Gavilanes Garcia, Tadeo Fernando',
    'Loachamín Huertas, Juan Diego',
    'Loroña Quevedo, Derek Martín',
    'Morales Brito, Daffne Anthonela',
    'Ñacato Pachacama, Juan Elias',
    'Pachacama Suquillo, Molly Teresa',
    'Pitacuar Maza, Andrés Mauricio',
    'Quelal Galarraga, Santiago Nicolas',
    'Ruiz Montenegro, Valentina Alexandra',
    'Salcedo Veloz, Joaquin David',
    'Socasi Simbaña, Juan Pablo',
    'Tapia Guachamín, Juan Ignacio',
  ],
};

const COURSE_TO_ENGLISH_MAP: Record<DailyLogCourse, string> = {
  '5to A': '5th A',
  '6to A': '6th A',
  '6to B': '6th B',
  '7mo A': '7th A',
  '7mo B': '7th B',
};

export const DAILY_LOG_MARKDOWN_TEMPLATE = `# Registro Diario — [Curso]
**Actividad:** [Nombre de la actividad]
**Fecha de envío:** DD/MM/AAAA
**Fecha de calificación:** DD/MM/AAAA
**Descripción de la tarea:** [Explicación de qué debía hacer y cómo completarlo]

## Faltas
- **[Nombre del estudiante]** | [Falta justificada / Falta injustificada] | [Comentario]

## Mala conducta
- **[Nombre del estudiante]** | [Detalle del reporte]

## Calificaciones menores a 7
- **[Nombre del estudiante]** | [Nota]/10 | [Comentario, por defecto: No llevó tarea]`;

export const DAILY_LOG_AI_PROMPT = `Convierte mis notas de clase al siguiente formato Markdown ESTRICTO para importarlo en mi plataforma de Registro Diario.

Reglas:
- Devuelve únicamente el bloque Markdown, sin explicaciones adicionales.
- Curso válido: 5to A, 6to A, 6to B, 7mo A o 7mo B.
- Fechas en formato DD/MM/AAAA.
- Si una sección no tiene casos, escribe: - Sin novedades
- En "Faltas", usa exactamente "Falta justificada" o "Falta injustificada".
- En "Calificaciones menores a 7", si no menciono motivo, escribe: No llevó tarea.

Plantilla:
${DAILY_LOG_MARKDOWN_TEMPLATE}

Mis notas:
[PEGA AQUÍ TUS NOTAS RÁPIDAS]`;

export function normalizeText(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sortedTokenKey(raw: string): string {
  return normalizeText(raw)
    .split(' ')
    .filter(Boolean)
    .sort()
    .join(' ');
}

export function normalizeCourseLabel(raw: string): DailyLogCourse | null {
  const n = normalizeText(raw).replace(/\s+/g, '');
  if (n.includes('5toa') || n.includes('5tha') || n === '5a') return '5to A';
  if (n.includes('6toa') || n.includes('6tha') || n === '6a') return '6to A';
  if (n.includes('6tob') || n.includes('6thb') || n === '6b') return '6to B';
  if (n.includes('7moa') || n.includes('7tha') || n === '7a') return '7mo A';
  if (n.includes('7mob') || n.includes('7thb') || n === '7b') return '7mo B';
  return null;
}

export function isoToDmy(iso: string): string {
  const s = String(iso || '').trim();
  if (!s) return '';
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
    const [d, m, y] = s.split('/');
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
  }
  const match = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return s;
}

export function dmyToIso(dmy: string): string {
  const s = String(dmy || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const match = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
  }
  return '';
}

export function getTodayDmy(): string {
  try {
    const iso = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Guayaquil',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    return isoToDmy(iso);
  } catch {
    return isoToDmy(new Date().toISOString().slice(0, 10));
  }
}

export function getCourseRosterForDailyLog(
  course: DailyLogCourse,
  liveStudents?: StudentRosterItem[]
): string[] {
  const base = [...(OFFICIAL_DAILY_LOG_ROSTERS[course] || [])];
  if (!Array.isArray(liveStudents) || liveStudents.length === 0) return base;

  const targetEn = COURSE_TO_ENGLISH_MAP[course];
  const existingTokenKeys = new Set(base.map((name) => sortedTokenKey(name)));

  for (const stu of liveStudents) {
    if (!stu?.name) continue;
    const normCourse = normalizeCourseLabel(stu.course);
    if (normCourse !== course && stu.course !== targetEn) continue;
    const tk = sortedTokenKey(stu.name);
    if (!existingTokenKeys.has(tk)) {
      base.push(stu.name.trim());
      existingTokenKeys.add(tk);
    }
  }

  return base.sort((a, b) => a.localeCompare(b, 'es'));
}

export function createEmptyRosterRows(names: string[]): DailyLogStudentRow[] {
  return names.map((studentName) => ({
    studentName,
    attendance: 'Presente',
    absenceComment: '',
    conduct: 'Normal',
    conductComment: '',
    grade: '',
    gradeComment: '',
  }));
}

function matchStudentInRoster(rawName: string, roster: string[]): string | null {
  const normQuery = normalizeText(rawName);
  if (!normQuery) return null;

  // 1. Exact normalized match
  const exact = roster.find((name) => normalizeText(name) === normQuery);
  if (exact) return exact;

  // 2. Exact token-set match (handles "First Last" vs "Last, First")
  const queryTokenKey = sortedTokenKey(rawName);
  const tokenExact = roster.find((name) => sortedTokenKey(name) === queryTokenKey);
  if (tokenExact) return tokenExact;

  // 3. Unique subset match (all query tokens appear in student's full name)
  const queryTokens = normQuery.split(' ').filter(Boolean);
  if (queryTokens.length >= 2) {
    const subsetMatches = roster.filter((name) => {
      const targetTokens = new Set(normalizeText(name).split(' ').filter(Boolean));
      return queryTokens.every((t) => targetTokens.has(t));
    });
    if (subsetMatches.length === 1) return subsetMatches[0];
  }

  // 4. Single-token fallback only if unique
  if (queryTokens.length === 1 && queryTokens[0].length >= 4) {
    const singleMatches = roster.filter((name) =>
      normalizeText(name).split(' ').includes(queryTokens[0])
    );
    if (singleMatches.length === 1) return singleMatches[0];
  }

  return null;
}

export function exportDailyLogToMarkdown(params: {
  course: DailyLogCourse;
  activityName: string;
  activityDescription?: string;
  sentDmy: string;
  gradedDmy: string;
  rows: DailyLogStudentRow[];
}): string {
  const { course, activityName, activityDescription, sentDmy, gradedDmy, rows } = params;
  const descClean = (activityDescription || '').trim();

  const absences = rows
    .filter((r) => r.attendance !== 'Presente')
    .map((r) => {
      const comment = r.absenceComment.trim() || 'Sin comentario';
      return `- **${r.studentName}** | ${r.attendance} | ${comment}`;
    });

  const conductIssues = rows
    .filter((r) => r.conduct === 'Reporte')
    .map((r) => {
      const detail = r.conductComment.trim() || 'Reporte registrado';
      return `- **${r.studentName}** | ${detail}`;
    });

  const lowGrades = rows
    .filter((r) => {
      if (r.grade.trim() === '') return false;
      const num = Number(r.grade);
      return !Number.isNaN(num) && num < 7;
    })
    .map((r) => {
      const comment = r.gradeComment.trim() || 'No llevó tarea';
      return `- **${r.studentName}** | ${r.grade.trim()}/10 | ${comment}`;
    });

  return [
    `# Registro Diario — ${course}`,
    `**Actividad:** ${activityName || 'Sin actividad'}`,
    `**Fecha de envío:** ${isoToDmy(sentDmy) || getTodayDmy()}`,
    `**Fecha de calificación:** ${isoToDmy(gradedDmy) || getTodayDmy()}`,
    `**Descripción de la tarea:** ${descClean || 'Sin descripción registrada'}`,
    '',
    '## Faltas',
    absences.length > 0 ? absences.join('\n') : '- Sin novedades',
    '',
    '## Mala conducta',
    conductIssues.length > 0 ? conductIssues.join('\n') : '- Sin novedades',
    '',
    '## Calificaciones menores a 7',
    lowGrades.length > 0 ? lowGrades.join('\n') : '- Sin novedades',
  ].join('\n');
}

export interface ParsedDailyLogResult {
  course: DailyLogCourse;
  activityName: string;
  activityDescription: string;
  sentDmy: string;
  gradedDmy: string;
  rows: DailyLogStudentRow[];
  unmatchedNames: string[];
  stats: {
    absences: number;
    conductReports: number;
    lowGrades: number;
  };
}

function cleanBulletName(raw: string): string {
  return raw.replace(/\*\*/g, '').replace(/^[-*•]\s*/, '').trim();
}

function isEmptyPlaceholder(line: string): boolean {
  const n = normalizeText(line);
  return (
    !n ||
    n === 'sin novedades' ||
    n === 'ninguna' ||
    n === 'ninguno' ||
    n === 'n a' ||
    n === 'na' ||
    n === 'no hubo' ||
    n.startsWith('nombre del estudiante')
  );
}

export function parseDailyLogMarkdown(
  markdownText: string,
  fallbackCourse: DailyLogCourse,
  getRoster: (course: DailyLogCourse) => string[]
): ParsedDailyLogResult {
  // Strip optional markdown code fences
  const stripped = String(markdownText || '')
    .replace(/\r\n/g, '\n')
    .replace(/^```(?:markdown|md)?\s*\n?/i, '')
    .replace(/\n?```\s*$/i, '')
    .trim();

  const lines = stripped.split('\n');

  let course: DailyLogCourse = fallbackCourse;
  let activityName = '';
  let activityDescription = '';
  let sentDmy = '';
  let gradedDmy = '';
  let readingDescription = false;

  // Pass 1: Extract header metadata (including multiline description)
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^##\s+/i.test(line) || line === '---') {
      readingDescription = false;
      continue;
    }

    if (readingDescription) {
      if (/^\*\*[^*]+:\*\*/.test(line) || /^#\s+/.test(line)) {
        readingDescription = false;
      } else {
        activityDescription = activityDescription
          ? `${activityDescription}\n${rawLine.trimEnd()}`
          : rawLine.trimEnd();
        continue;
      }
    }

    if (!line) continue;

    const titleMatch = line.match(/^#\s*Registro\s+Diario\s*[—–-]\s*(.+)$/i);
    if (titleMatch) {
      const detected = normalizeCourseLabel(titleMatch[1]);
      if (detected) course = detected;
      continue;
    }

    const actMatch = line.match(/^\*\*Actividad:\*\*\s*(.+)$/i);
    if (actMatch) {
      activityName = actMatch[1].trim();
      continue;
    }

    const descMatch = line.match(/^\*\*Descripci[oó]n(?:\s+de\s+la\s+tarea|\s+e\s+instrucciones(?:\s+de\s+la\s+tarea)?)?:\*\*\s*(.*)$/i);
    if (descMatch) {
      const firstLine = descMatch[1].trim();
      activityDescription = firstLine;
      readingDescription = true;
      continue;
    }

    // Handle combined pipe line: **Fecha de envío:** 22/12/2026 | **Fecha de calificación:** 29/12/2026
    const sentMatch = line.match(/\*\*Fecha de env[ií]o:\*\*\s*([0-9/-]+)/i);
    if (sentMatch) {
      sentDmy = isoToDmy(sentMatch[1].trim());
    }
    const gradedMatch = line.match(/\*\*Fecha de calificaci[oó]n:\*\*\s*([0-9/-]+)/i);
    if (gradedMatch) {
      gradedDmy = isoToDmy(gradedMatch[1].trim());
    }
  }

  const normalizedDesc = activityDescription.trim();
  const cleanDescription =
    normalizeText(normalizedDesc) === 'sin descripcion registrada' ||
    normalizedDesc === '[Explicación de qué debía hacer y cómo completarlo]'
      ? ''
      : normalizedDesc;

  const roster = getRoster(course);
  const rows = createEmptyRosterRows(roster);
  const rowByName = new Map(rows.map((r) => [r.studentName, r]));
  const unmatchedNames: string[] = [];

  let activeSection: 'none' | 'faltas' | 'conducta' | 'notas' = 'none';
  let absencesCount = 0;
  let conductCount = 0;
  let lowGradesCount = 0;

  // Pass 2: Extract section bullets
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === '---') continue;

    if (/^##\s+/i.test(line)) {
      const heading = normalizeText(line.replace(/^##\s+/, ''));
      if (heading.includes('falta') || heading.includes('asistencia')) {
        activeSection = 'faltas';
      } else if (heading.includes('conducta')) {
        activeSection = 'conducta';
      } else if (heading.includes('calificacion') || heading.includes('nota')) {
        activeSection = 'notas';
      } else {
        activeSection = 'none';
      }
      continue;
    }

    if (activeSection === 'none' || !/^[-*•]\s+/.test(line)) continue;

    const bulletBody = line.replace(/^[-*•]\s+/, '').trim();
    if (isEmptyPlaceholder(bulletBody)) continue;

    // Split by pipe `|` (standard template), with em-dash fallback for legacy snippets
    const parts = bulletBody.includes('|')
      ? bulletBody.split('|').map((p) => p.trim())
      : bulletBody.split(/\s+[—–]\s+/).map((p) => p.trim());

    const rawStudentName = cleanBulletName(parts[0] || '');
    if (!rawStudentName || isEmptyPlaceholder(rawStudentName)) continue;

    const matchedName = matchStudentInRoster(rawStudentName, roster);
    if (!matchedName) {
      unmatchedNames.push(rawStudentName);
      continue;
    }
    const row = rowByName.get(matchedName);
    if (!row) continue;

    if (activeSection === 'faltas') {
      const typeRaw = normalizeText((parts[1] || '').replace(/\*/g, ''));
      const status: AttendanceStatus = typeRaw.includes('injust')
        ? 'Falta injustificada'
        : 'Falta justificada';
      row.attendance = status;
      row.absenceComment = (parts.slice(2).join(' | ') || '').replace(/^\*+|\*+$/g, '').trim();
      if (row.absenceComment.toLowerCase() === 'sin comentario') row.absenceComment = '';
      absencesCount += 1;
    } else if (activeSection === 'conducta') {
      row.conduct = 'Reporte';
      row.conductComment = (parts.slice(1).join(' | ') || '').replace(/^\*+|\*+$/g, '').trim();
      if (row.conductComment.toLowerCase() === 'reporte registrado') row.conductComment = '';
      conductCount += 1;
    } else if (activeSection === 'notas') {
      const gradePart = (parts[1] || '').replace(/\*/g, '').trim();
      const numMatch = gradePart.match(/(\d+(?:[.,]\d+)?)/);
      const parsedGrade = numMatch ? numMatch[1].replace(',', '.') : '';
      const rawComment = (parts.slice(2).join(' | ') || '').trim();
      if (parsedGrade !== '') {
        row.grade = parsedGrade;
        const num = Number(parsedGrade);
        if (!Number.isNaN(num) && num < 7) {
          row.gradeComment = rawComment || 'No llevó tarea';
          lowGradesCount += 1;
        } else {
          row.gradeComment = rawComment;
        }
      }
    }
  }

  return {
    course,
    activityName: activityName || 'Actividad importada',
    activityDescription: cleanDescription,
    sentDmy: sentDmy || getTodayDmy(),
    gradedDmy: gradedDmy || getTodayDmy(),
    rows,
    unmatchedNames,
    stats: {
      absences: absencesCount,
      conductReports: conductCount,
      lowGrades: lowGradesCount,
    },
  };
}
