export const GRADES = ['5th', '6th', '7th'] as const;
export type GradeId = (typeof GRADES)[number];

export const GRADE_LABELS: Record<GradeId, string> = {
  '5th': '5th Grade',
  '6th': '6th Grade',
  '7th': '7th Grade',
};

export const COURSES = ['5to A', '5to B', '6to A', '6to B', '7mo A', '7mo B'] as const;
export type CourseId = (typeof COURSES)[number];
export type CourseFilter = CourseId | 'Todos' | string;

export const SUBJECTS = [
  'English',
  'Science',
  'Social Studies',
  'Flyers A1',
  'Exam Prep',
  'Spelling Bee',
] as const;
export type SubjectName = (typeof SUBJECTS)[number];

export type ScreenMode = 'landing' | 'grade' | 'coordinator' | 'teacher';

export type TeacherToolId = 'daily-log' | 'wheel' | 'schedule';

export type DailyLogCourse = '5to A' | '6to A' | '6to B' | '7mo A' | '7mo B';

export type AttendanceStatus = 'Presente' | 'Falta justificada' | 'Falta injustificada';

export type ConductStatus = 'Normal' | 'Reporte';

export interface DailyLogStudentRow {
  studentName: string;
  attendance: AttendanceStatus;
  absenceComment: string;
  conduct: ConductStatus;
  conductComment: string;
  grade: string;
  gradeComment: string;
  pageId?: string;
}

export interface DailyLogActivityMeta {
  id: string;
  course: DailyLogCourse;
  name: string;
  description?: string;
  sentDate: string; // DD/MM/YYYY
  gradedDate: string; // DD/MM/YYYY
  syncedWithNotion?: boolean;
}

export interface StudentRosterItem {
  id: string;
  name: string;
  course: '5th A' | '6th A' | '6th B' | '7th A' | '7th B' | string;
}

export type DetailViewId =
  | 'overview'
  | 'science'
  | 'social'
  | 'english'
  | 'flyers'
  | 'spelling-bee';

export type NoticeCategory =
  | 'Importante'
  | 'Tarea / Recordatorio'
  | 'Examen'
  | 'Evento'
  | 'General';

export interface NoticeItem {
  id: string;
  titulo: string;
  cursos: CourseFilter[];
  categoria: NoticeCategory;
  fecha: string | null;
  resumen: string;
  enlace: string | null;
  fijado: boolean;
}

export interface ResourceItem {
  id: string;
  titulo: string;
  cursos: CourseFilter[];
  materia: SubjectName | string;
  tipo: 'Imprimible' | 'Material Didactico' | 'Simulacro' | 'Video' | string;
  archivoUrl: string | null;
  archivoNombre: string | null;
  enlaceExterno: string | null;
  descripcion: string;
  fecha: string | null;
  esLocal: boolean;
}

export interface ClassPlanItem {
  id: string;
  curso: CourseId | string;
  materia: SubjectName | string;
  tema: string;
  estado: 'Completado' | 'En progreso' | 'Sin empezar' | string;
  libro: string;
  term?: 1 | 2 | 3;
  startWeek?: number;
  endWeek?: number;
  focus?: string;
  evidence?: string;
  notionUrl?: string;
}

export interface ContactItem {
  id: string;
  elemento: string;
  tipo: 'Contacto' | 'Horario' | 'Regla de Clase' | 'Enlace Útil' | string;
  detalle: string;
  enlace: string | null;
  orden: number;
}

export interface MonthlyRoutine {
  id?: string;
  order?: number;
  mes: string;
  isCurrent?: boolean;
  published?: boolean;
  cancion: string;
  artista: string;
  tongueTwister: string;
  youtubeUrl: string | null;
  letra: string;
  focus?: string;
  notionUrl?: string;
}

export interface SpellingBeeWord {
  id: string;
  num?: number;
  palabra: string;
  cursos: CourseFilter[];
  nivel: 'Basico' | 'Intermedio' | 'Avanzado' | string;
  categoria?: string;
  emoji?: string;
  significado: string;
  ejemplo: string;
  ejemploOculto?: string;
  variantesAceptadas?: string[];
  active?: boolean;
}

export interface PortalMeta {
  siteTitle: string;
  siteAccent: string;
  subtitle: string;
  spellingBeeUrl: string;
  spellingBeeSheetsUrl?: string;
  notionBridgeUrl?: string;
  contestDate?: string;
  lastSyncedAt: string;
  source: 'notion' | 'snapshot' | 'obsidian+notion';
}

export interface PortalData {
  meta: PortalMeta;
  avisos: NoticeItem[];
  recursos: ResourceItem[];
  planificacion: ClassPlanItem[];
  contacto: ContactItem[];
  rutinaMensual: MonthlyRoutine | null;
  rutinasMensuales?: MonthlyRoutine[];
  spellingBeeMaslow: SpellingBeeWord[];
  students?: StudentRosterItem[];
}
