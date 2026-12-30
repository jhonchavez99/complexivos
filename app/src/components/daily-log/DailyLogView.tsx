import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Code2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  HelpCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AttendanceStatus,
  ConductStatus,
  DailyLogActivityMeta,
  DailyLogCourse,
  DailyLogStudentRow,
  StudentRosterItem,
} from '../../types';
import { COORDINATOR_LINKS } from '../../data/maslowCurriculum';
import {
  createEmptyRosterRows,
  DAILY_LOG_COURSES,
  exportDailyLogToMarkdown,
  getCourseRosterForDailyLog,
  getTodayDmy,
  type ParsedDailyLogResult,
} from '../../utils/dailyLogMarkdown';
import {
  downloadTextFile,
  exportDailyLogToCsv,
  slugifyFilename,
} from '../../utils/dailyLogCsv';
import {
  deleteNotionDailyLogs,
  fetchNotionDailyLogs,
  loadLocalActivities,
  loadLocalDailyLogRows,
  removeLocalDailyLogRows,
  saveLocalActivities,
  saveLocalDailyLogRows,
  saveNotionDailyLogs,
} from '../../utils/dailyLogStorage';
import {
  ActivityModal,
  DeleteActivityModal,
  ImportMarkdownModal,
  TemplateInstructionsModal,
  ViewMarkdownModal,
} from './DailyLogModals';

interface DailyLogViewProps {
  students: StudentRosterItem[];
  notionBridgeUrl?: string;
}

function attendanceSelectClass(att: AttendanceStatus): string {
  if (att === 'Falta justificada') {
    return 'bg-light-tertiary text-light-on-tertiary border-light-tertiary';
  }
  if (att === 'Falta injustificada') {
    return 'bg-light-primary text-light-on-primary border-light-primary';
  }
  return 'bg-light-secondary text-light-on-secondary border-light-secondary';
}

function conductSelectClass(cond: ConductStatus): string {
  if (cond === 'Reporte') {
    return 'bg-light-tertiary text-light-on-tertiary border-light-tertiary';
  }
  return 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant';
}

export function DailyLogView({ students, notionBridgeUrl }: DailyLogViewProps) {
  const [course, setCourse] = useState<DailyLogCourse>('5to A');
  const [activities, setActivities] = useState<DailyLogActivityMeta[]>(() =>
    loadLocalActivities()
  );
  const [activeActivityId, setActiveActivityId] = useState<string>('');
  const [renamedFromById, setRenamedFromById] = useState<Record<string, string>>({});
  const [rows, setRows] = useState<DailyLogStudentRow[]>([]);
  const [dirty, setDirty] = useState(false);

  // Sync states
  const [loadingNotion, setLoadingNotion] = useState(false);
  const [savingNotion, setSavingNotion] = useState(false);
  const [syncBadge, setSyncBadge] = useState<'idle' | 'synced' | 'local-only'>('idle');
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);

  // Modals
  const [activityModalMode, setActivityModalMode] = useState<'create' | 'edit' | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [viewMdModalOpen, setViewMdModalOpen] = useState(false);

  const showToast = useCallback((text: string, tone: 'ok' | 'warn' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => setToast(null), 3800);
  }, []);

  const getRoster = useCallback(
    (targetCourse: DailyLogCourse) => getCourseRosterForDailyLog(targetCourse, students),
    [students]
  );

  // Activities filtered for selected course
  const courseActivities = useMemo(() => {
    const list = activities.filter((a) => a.course === course);
    if (list.length > 0) return list;
    return [
      {
        id: `act-init-${course}`,
        course,
        name: 'Registro general del día',
        sentDate: getTodayDmy(),
        gradedDate: getTodayDmy(),
      },
    ];
  }, [activities, course]);

  const currentActivity = useMemo(() => {
    return (
      courseActivities.find((a) => a.id === activeActivityId) || courseActivities[0]
    );
  }, [courseActivities, activeActivityId]);

  const canDeleteActivity = Boolean(
    currentActivity && activities.some((a) => a.id === currentActivity.id)
  );

  // Keep selected activity synced when switching courses
  useEffect(() => {
    if (!courseActivities.some((a) => a.id === activeActivityId)) {
      setActiveActivityId(courseActivities[0].id);
    }
  }, [courseActivities, activeActivityId]);

  // Load rows for (course, currentActivity) from local cache first
  const hydrateRowsForCurrent = useCallback(
    (targetCourse: DailyLogCourse, activityName: string) => {
      const rosterNames = getRoster(targetCourse);
      const local = loadLocalDailyLogRows(targetCourse, activityName);
      if (local && local.length > 0) {
        const byName = new Map(local.map((r) => [r.studentName, r]));
        setRows(
          rosterNames.map(
            (name) =>
              byName.get(name) || {
                studentName: name,
                attendance: 'Presente',
                absenceComment: '',
                conduct: 'Normal',
                conductComment: '',
                grade: '',
                gradeComment: '',
              }
          )
        );
      } else {
        setRows(createEmptyRosterRows(rosterNames));
      }
      setDirty(false);
    },
    [getRoster]
  );

  useEffect(() => {
    if (!currentActivity) return;
    hydrateRowsForCurrent(course, currentActivity.name);
    setSyncBadge(currentActivity.syncedWithNotion ? 'synced' : 'idle');
  }, [course, currentActivity?.id, currentActivity?.name, hydrateRowsForCurrent]);

  // Fetch activities & rows from Notion backend for the active course
  const syncFromNotion = useCallback(
    async (silent = false) => {
      if (!notionBridgeUrl) return;
      setLoadingNotion(true);
      const res = await fetchNotionDailyLogs(notionBridgeUrl, course);
      setLoadingNotion(false);

      if (!res.ok) {
        if (!silent) {
          showToast(
            'No se pudo leer Notion aún (revisa que Maslow Portal tenga acceso a Registro Diario). Usando borrador local.',
            'warn'
          );
        }
        return;
      }

      if (res.activities.length > 0) {
        setActivities((prev) => {
          const others = prev.filter((a) => a.course !== course);
          const merged = new Map<string, DailyLogActivityMeta>();
          for (const a of prev.filter((x) => x.course === course)) {
            merged.set(a.name.trim().toLowerCase(), a);
          }
          for (const remoteAct of res.activities) {
            const key = remoteAct.name.trim().toLowerCase();
            merged.set(key, {
              id: merged.get(key)?.id || `notion-${course}-${encodeURIComponent(key)}`,
              course,
              name: remoteAct.name,
              description:
                remoteAct.descripcionActividad || merged.get(key)?.description || '',
              sentDate: remoteAct.fechaEnvio || getTodayDmy(),
              gradedDate: remoteAct.fechaCalificacion || getTodayDmy(),
              syncedWithNotion: true,
            });
          }
          const next = [...Array.from(merged.values()), ...others];
          saveLocalActivities(next);
          return next;
        });

        // Hydrate rows for current activity if present in remote rows
        const activeName = currentActivity?.name.trim().toLowerCase();
        const remoteRowsForCurrent = res.rows.filter(
          (r) => r.actividad.trim().toLowerCase() === activeName
        );
        if (remoteRowsForCurrent.length > 0) {
          const rosterNames = getRoster(course);
          const byName = new Map(
            remoteRowsForCurrent.map((r) => [r.estudiante.trim().toLowerCase(), r])
          );
          const mergedRows: DailyLogStudentRow[] = rosterNames.map((name) => {
            const match = byName.get(name.trim().toLowerCase());
            if (!match) {
              return {
                studentName: name,
                attendance: 'Presente',
                absenceComment: '',
                conduct: 'Normal',
                conductComment: '',
                grade: '',
                gradeComment: '',
              };
            }
            return {
              pageId: match.pageId,
              studentName: name,
              attendance: match.asistencia || 'Presente',
              absenceComment: match.comentarioAsistencia || '',
              conduct: match.conducta || 'Normal',
              conductComment: match.reporteConducta || '',
              grade: match.calificacion === null ? '' : String(match.calificacion),
              gradeComment: match.comentarioCalificacion || '',
            };
          });
          setRows(mergedRows);
          saveLocalDailyLogRows(course, currentActivity.name, mergedRows);
          setSyncBadge('synced');
          setDirty(false);
        }
      }

      if (!silent) {
        showToast(`Sincronizado con Notion — ${course} (${res.activities.length} actividades)`);
      }
    },
    [notionBridgeUrl, course, currentActivity?.name, getRoster, showToast]
  );

  useEffect(() => {
    syncFromNotion(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course]);

  // Row updaters
  const updateRow = (idx: number, updater: (prev: DailyLogStudentRow) => DailyLogStudentRow) => {
    setRows((prev) => {
      const next = prev.map((r, i) => (i === idx ? updater(r) : r));
      if (currentActivity) {
        saveLocalDailyLogRows(course, currentActivity.name, next);
      }
      return next;
    });
    setDirty(true);
  };

  const handleSaveActivityModal = (data: {
    name: string;
    description: string;
    sentDmy: string;
    gradedDmy: string;
  }) => {
    if (activityModalMode === 'edit' && currentActivity) {
      const prevName = currentActivity.name;
      setActivities((prev) => {
        const next = prev.map((a) =>
          a.id === currentActivity.id
            ? {
                ...a,
                name: data.name,
                description: data.description,
                sentDate: data.sentDmy,
                gradedDate: data.gradedDmy,
              }
            : a
        );
        saveLocalActivities(next);
        return next;
      });
      if (prevName !== data.name) {
        setRenamedFromById((prev) => ({
          ...prev,
          [currentActivity.id]: prev[currentActivity.id] || prevName,
        }));
        saveLocalDailyLogRows(course, data.name, rows);
      }
      setDirty(true);
      showToast(`Actividad actualizada: ${data.name}`);
    } else {
      const newAct: DailyLogActivityMeta = {
        id: `act-${Date.now()}`,
        course,
        name: data.name,
        description: data.description,
        sentDate: data.sentDmy,
        gradedDate: data.gradedDmy,
        syncedWithNotion: false,
      };
      setActivities((prev) => {
        const next = [newAct, ...prev];
        saveLocalActivities(next);
        return next;
      });
      const empty = createEmptyRosterRows(getRoster(course));
      saveLocalDailyLogRows(course, newAct.name, empty);
      setActiveActivityId(newAct.id);
      setRows(empty);
      setSyncBadge('idle');
      setDirty(true);
      showToast(`Nueva actividad creada: ${data.name}`);
    }
    setActivityModalMode(null);
  };

  const handleConfirmDeleteActivity = async () => {
    if (!currentActivity || !canDeleteActivity) return;
    const target = currentActivity;
    const notionActivityName = renamedFromById[target.id] || target.name;

    setDeletingActivity(true);
    let notionRes: { ok: boolean; deleted?: number; error?: string } | null = null;
    if (notionBridgeUrl) {
      notionRes = await deleteNotionDailyLogs(notionBridgeUrl, {
        curso: course,
        actividad: notionActivityName,
      });
    }

    setActivities((prev) => {
      const next = prev.filter((a) => a.id !== target.id);
      saveLocalActivities(next);
      return next;
    });
    removeLocalDailyLogRows(course, target.name);
    if (notionActivityName !== target.name) {
      removeLocalDailyLogRows(course, notionActivityName);
    }
    setRenamedFromById((prev) => {
      if (!prev[target.id]) return prev;
      const copy = { ...prev };
      delete copy[target.id];
      return copy;
    });
    setDeletingActivity(false);
    setDeleteModalOpen(false);
    setDirty(false);

    if (!notionBridgeUrl) {
      showToast(`Actividad eliminada localmente: ${target.name}`);
    } else if (notionRes?.ok) {
      const count = notionRes.deleted ?? 0;
      showToast(
        count > 0
          ? `Actividad eliminada: ${target.name} (${count} registros archivados en Notion)`
          : `Actividad eliminada: ${target.name}`
      );
    } else {
      showToast(
        `Actividad eliminada localmente (${target.name}). No se pudo archivar en Notion.`,
        'warn'
      );
    }
  };

  const handleImportMarkdown = (parsed: ParsedDailyLogResult) => {
    setCourse(parsed.course);

    const existingAct = activities.find(
      (a) =>
        a.course === parsed.course &&
        a.name.trim().toLowerCase() === parsed.activityName.trim().toLowerCase()
    );

    const targetAct: DailyLogActivityMeta = existingAct
      ? {
          ...existingAct,
          description: parsed.activityDescription || existingAct.description || '',
          sentDate: parsed.sentDmy,
          gradedDate: parsed.gradedDmy,
        }
      : {
          id: `act-md-${Date.now()}`,
          course: parsed.course,
          name: parsed.activityName,
          description: parsed.activityDescription,
          sentDate: parsed.sentDmy,
          gradedDate: parsed.gradedDmy,
          syncedWithNotion: false,
        };

    setActivities((prev) => {
      const rest = prev.filter((a) => a.id !== targetAct.id);
      const next = [targetAct, ...rest];
      saveLocalActivities(next);
      return next;
    });
    setActiveActivityId(targetAct.id);
    setRows(parsed.rows);
    saveLocalDailyLogRows(parsed.course, targetAct.name, parsed.rows);
    setSyncBadge('local-only');
    setDirty(true);

    if (parsed.unmatchedNames.length > 0) {
      showToast(
        `Importado con ${parsed.unmatchedNames.length} nombre(s) sin coincidencia. Revisa antes de subir.`,
        'warn'
      );
    } else {
      showToast(
        `Markdown importado — ${parsed.course} · ${parsed.stats.absences} faltas, ${parsed.stats.conductReports} reportes, ${parsed.stats.lowGrades} notas < 7`
      );
    }
  };

  const markdownPreview = useMemo(() => {
    return exportDailyLogToMarkdown({
      course,
      activityName: currentActivity?.name || 'Registro',
      activityDescription: currentActivity?.description || '',
      sentDmy: currentActivity?.sentDate || getTodayDmy(),
      gradedDmy: currentActivity?.gradedDate || getTodayDmy(),
      rows,
    });
  }, [course, currentActivity, rows]);

  const handleExportMarkdown = () => {
    const file = `registro-diario-${slugifyFilename(course)}-${slugifyFilename(
      currentActivity?.name || 'actividad'
    )}.md`;
    downloadTextFile(file, markdownPreview, 'text/markdown;charset=utf-8');
    showToast(`Exportado ${file}`);
  };

  const handleExportCsv = () => {
    const csv = exportDailyLogToCsv({
      course,
      activityName: currentActivity?.name || 'Registro',
      activityDescription: currentActivity?.description || '',
      sentDmy: currentActivity?.sentDate || getTodayDmy(),
      gradedDmy: currentActivity?.gradedDate || getTodayDmy(),
      rows,
    });
    const file = `registro-diario-${slugifyFilename(course)}-${slugifyFilename(
      currentActivity?.name || 'actividad'
    )}.csv`;
    downloadTextFile(file, csv, 'text/csv;charset=utf-8');
    showToast(`Exportado ${file} (UTF-8 con BOM)`);
  };

  const handleSaveAndUpload = async () => {
    if (!currentActivity) return;
    saveLocalDailyLogRows(course, currentActivity.name, rows);
    saveLocalActivities(activities);

    if (!notionBridgeUrl) {
      setSyncBadge('local-only');
      setDirty(false);
      showToast(`Guardado localmente — ${course}`, 'warn');
      return;
    }

    setSavingNotion(true);
    const res = await saveNotionDailyLogs(notionBridgeUrl, {
      curso: course,
      actividad: currentActivity.name,
      previousActividad: renamedFromById[currentActivity.id] || currentActivity.name,
      descripcionActividad: currentActivity.description || '',
      fechaEnvio: currentActivity.sentDate,
      fechaCalificacion: currentActivity.gradedDate,
      rows,
    });
    setSavingNotion(false);

    if (res.ok) {
      setRenamedFromById((prev) => {
        if (!prev[currentActivity.id]) return prev;
        const copy = { ...prev };
        delete copy[currentActivity.id];
        return copy;
      });
      setActivities((prev) => {
        const next = prev.map((a) =>
          a.id === currentActivity.id ? { ...a, syncedWithNotion: true } : a
        );
        saveLocalActivities(next);
        return next;
      });
      setSyncBadge('synced');
      setDirty(false);
      showToast(
        `Guardado y subido a Notion — ${course} (${res.created} nuevos, ${res.updated} actualizados)`
      );
    } else {
      setSyncBadge('local-only');
      setDirty(false);
      showToast(
        'Guardado en este equipo. Para subir a Notion conecta "Maslow Portal" en la base Registro Diario.',
        'warn'
      );
    }
  };

  const summary = useMemo(() => {
    let absences = 0;
    let reports = 0;
    let lowGrades = 0;
    for (const r of rows) {
      if (r.attendance !== 'Presente') absences += 1;
      if (r.conduct === 'Reporte') reports += 1;
      if (r.grade.trim() !== '') {
        const n = Number(r.grade);
        if (!Number.isNaN(n) && n < 7) lowGrades += 1;
      }
    }
    return { absences, reports, lowGrades };
  }, [rows]);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 fade-in">
      {/* Header (Stitch Registro Diario) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              fact_check
            </span>
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface leading-tight">
              Registro Diario
            </h1>
            <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
              Asistencia, conducta y calificaciones con campos condicionales
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold hover:border-light-secondary hover:text-light-on-surface transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-light-secondary" />
            <span>Instrucciones / Plantilla</span>
          </button>

          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:border-light-secondary transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-light-secondary" />
            <span>Importar Markdown</span>
          </button>

          <a
            href={COORDINATOR_LINKS.notionDailyLogDb}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold hover:border-light-primary hover:text-light-primary transition-colors"
          >
            <span>Notion DB</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-label text-xs sm:text-sm font-bold self-start ${
            toast.tone === 'warn'
              ? 'bg-light-primary-container text-light-on-primary-container border border-light-primary/30'
              : 'bg-light-secondary-container text-light-on-secondary-container border border-light-secondary/30'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. TOP FILTER BAR (#F2EDE4 Stitch Card) */}
      <section
        aria-label="Filtros y actividad"
        className="bg-light-surface-container border border-light-outline-variant rounded-xl p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Course selector */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor="daily-filter-course"
              className="font-label text-sm font-bold text-light-on-surface"
            >
              Curso
            </label>
            <select
              id="daily-filter-course"
              value={course}
              onChange={(e) => setCourse(e.target.value as DailyLogCourse)}
              className="w-full px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-sm focus:outline-none focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              {DAILY_LOG_COURSES.map((c) => (
                <option key={c} value={c}>
                  {c} ({getRoster(c).length} estudiantes)
                </option>
              ))}
            </select>
          </div>

          {/* Activity selector + actions */}
          <div className="md:col-span-9 flex flex-col gap-1.5">
            <label
              htmlFor="daily-filter-activity"
              className="font-label text-sm font-bold text-light-on-surface"
            >
              Actividad / Tarea
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                id="daily-filter-activity"
                value={currentActivity?.id || ''}
                onChange={(e) => setActiveActivityId(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-sm focus:outline-none focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary"
              >
                {courseActivities.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setActivityModalMode('edit')}
                title="Editar nombre o fechas de la actividad"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs sm:text-sm font-bold hover:border-light-secondary transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>

              <button
                type="button"
                disabled={!canDeleteActivity}
                onClick={() => setDeleteModalOpen(true)}
                title="Eliminar la actividad seleccionada"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-xs sm:text-sm font-bold hover:bg-light-primary-container hover:border-light-primary disabled:opacity-40 transition-colors shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>

              <button
                type="button"
                onClick={() => setActivityModalMode('create')}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-on-primary font-label text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva actividad</span>
              </button>
            </div>

            {/* Dates & Notion sync badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold tabular-nums">
                Enviada: {currentActivity?.sentDate || getTodayDmy()}
              </span>
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-xs font-bold tabular-nums">
                Calificada: {currentActivity?.gradedDate || getTodayDmy()}
              </span>
              <button
                type="button"
                onClick={() => syncFromNotion(false)}
                disabled={loadingNotion}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary font-label text-xs font-bold hover:border-light-secondary disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${loadingNotion ? 'animate-spin' : ''}`} />
                <span>{loadingNotion ? 'Cargando...' : 'Recargar Notion'}</span>
              </button>
              {dirty && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
                  Cambios sin subir
                </span>
              )}
            </div>

            {currentActivity?.description?.trim() && (
              <div className="mt-2 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 flex items-start justify-between gap-3">
                <p className="font-body text-xs sm:text-sm text-light-on-surface leading-relaxed whitespace-pre-line">
                  <strong className="font-label text-light-on-surface-variant">
                    Descripción de la tarea:
                  </strong>{' '}
                  {currentActivity.description.trim()}
                </p>
                <button
                  type="button"
                  onClick={() => setActivityModalMode('edit')}
                  className="text-xs font-label font-bold text-light-secondary hover:underline shrink-0"
                >
                  Editar
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. SIMPLIFIED STUDENT LIST (#FFFFFF Card with #E5DFD5 dividers) */}
      <section
        aria-label="Lista simplificada de estudiantes"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden"
      >
        <div className="hidden md:grid md:grid-cols-[2.4fr_1.6fr_1.2fr_0.9fr] gap-4 px-6 py-3.5 bg-light-surface-container-low border-b border-light-outline-variant">
          <span className="font-label text-sm font-bold text-light-on-surface-variant">
            Estudiante
          </span>
          <span className="font-label text-sm font-bold text-light-on-surface-variant">
            Asistencia
          </span>
          <span className="font-label text-sm font-bold text-light-on-surface-variant">
            Conducta
          </span>
          <span className="font-label text-sm font-bold text-light-on-surface-variant text-right">
            Calificación
          </span>
        </div>

        <div className="divide-y divide-light-outline-variant">
          {rows.map((student, idx) => {
            const showAbsenceField = student.attendance !== 'Presente';
            const showConductField = student.conduct === 'Reporte';
            const gradeNum = student.grade.trim() === '' ? null : Number(student.grade);
            const isLowGrade = gradeNum !== null && !Number.isNaN(gradeNum) && gradeNum < 7;

            return (
              <div key={student.studentName} className="px-5 sm:px-6 py-4 flex flex-col gap-2.5">
                <div className="grid grid-cols-1 md:grid-cols-[2.4fr_1.6fr_1.2fr_0.9fr] gap-2.5 md:gap-4 items-center">
                  <div className="font-headline text-base font-bold text-light-inverse-surface">
                    {student.studentName}
                  </div>

                  <div>
                    <label htmlFor={`dl-att-${idx}`} className="sr-only">
                      Asistencia de {student.studentName}
                    </label>
                    <select
                      id={`dl-att-${idx}`}
                      value={student.attendance}
                      onChange={(e) => {
                        const nextAtt = e.target.value as AttendanceStatus;
                        updateRow(idx, (r) => ({
                          ...r,
                          attendance: nextAtt,
                          absenceComment: nextAtt === 'Presente' ? '' : r.absenceComment,
                        }));
                      }}
                      className={`w-full px-3.5 py-1.5 rounded-full border font-label text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${attendanceSelectClass(
                        student.attendance
                      )}`}
                    >
                      <option value="Presente">Presente</option>
                      <option value="Falta justificada">Falta justificada</option>
                      <option value="Falta injustificada">Falta injustificada</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`dl-cond-${idx}`} className="sr-only">
                      Conducta de {student.studentName}
                    </label>
                    <select
                      id={`dl-cond-${idx}`}
                      value={student.conduct}
                      onChange={(e) => {
                        const nextCond = e.target.value as ConductStatus;
                        updateRow(idx, (r) => ({
                          ...r,
                          conduct: nextCond,
                          conductComment: nextCond === 'Normal' ? '' : r.conductComment,
                        }));
                      }}
                      className={`w-full px-3.5 py-1.5 rounded-full border font-label text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary ${conductSelectClass(
                        student.conduct
                      )}`}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Reporte">Reporte</option>
                    </select>
                  </div>

                  <div className="flex items-center md:justify-end">
                    <label htmlFor={`dl-grade-${idx}`} className="sr-only">
                      Calificación de {student.studentName}
                    </label>
                    <input
                      id={`dl-grade-${idx}`}
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={student.grade}
                      placeholder="— / 10"
                      onChange={(e) => {
                        const valStr = e.target.value;
                        const valNum = valStr.trim() === '' ? null : Number(valStr);
                        const nowLow = valNum !== null && !Number.isNaN(valNum) && valNum < 7;
                        updateRow(idx, (r) => {
                          const prevLow =
                            r.grade.trim() !== '' &&
                            !Number.isNaN(Number(r.grade)) &&
                            Number(r.grade) < 7;
                          let nextComment = r.gradeComment;
                          if (nowLow && !prevLow && !r.gradeComment.trim()) {
                            nextComment = 'No llevó tarea';
                          } else if (!nowLow && prevLow && r.gradeComment === 'No llevó tarea') {
                            nextComment = '';
                          }
                          return { ...r, grade: valStr, gradeComment: nextComment };
                        });
                      }}
                      className={`w-24 px-3 py-1.5 rounded-full border font-label text-sm font-bold text-center tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        isLowGrade
                          ? 'bg-light-primary-container border-light-primary text-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-secondary'
                      }`}
                    />
                  </div>
                </div>

                {(showAbsenceField || showConductField || isLowGrade) && (
                  <div className="flex flex-col gap-2 pl-3 md:pl-4 pt-1 border-l-2 border-light-outline-variant">
                    {showAbsenceField && (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                        <span
                          className={`font-label text-xs font-bold shrink-0 ${
                            student.attendance === 'Falta justificada'
                              ? 'text-light-tertiary'
                              : 'text-light-primary'
                          }`}
                        >
                          Justificación de falta:
                        </span>
                        <input
                          type="text"
                          value={student.absenceComment}
                          onChange={(e) =>
                            updateRow(idx, (r) => ({ ...r, absenceComment: e.target.value }))
                          }
                          placeholder="Escribe el comentario o justificación de los padres..."
                          className="flex-1 px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm focus:outline-none focus:bg-light-surface-container-lowest focus:border-light-tertiary"
                        />
                      </div>
                    )}

                    {showConductField && (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                        <span className="font-label text-xs font-bold text-light-tertiary shrink-0">
                          Detalle de conducta:
                        </span>
                        <input
                          type="text"
                          value={student.conductComment}
                          onChange={(e) =>
                            updateRow(idx, (r) => ({ ...r, conductComment: e.target.value }))
                          }
                          placeholder="Describe brevemente el reporte de conducta..."
                          className="flex-1 px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm focus:outline-none focus:bg-light-surface-container-lowest focus:border-light-tertiary"
                        />
                      </div>
                    )}

                    {isLowGrade && (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                        <span className="font-label text-xs font-bold text-light-primary shrink-0">
                          Motivo de nota (&lt; 7):
                        </span>
                        <input
                          type="text"
                          value={student.gradeComment}
                          onChange={(e) =>
                            updateRow(idx, (r) => ({ ...r, gradeComment: e.target.value }))
                          }
                          placeholder="Ej. No llevó tarea"
                          className="flex-1 px-3.5 py-1.5 rounded-full bg-light-primary-container/50 border border-light-primary text-light-on-surface font-body text-sm focus:outline-none focus:bg-light-surface-container-lowest"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. BOTTOM ACTION BAR (#F2EDE4 Stitch Card) */}
      <section
        aria-label="Acciones de registro"
        className="bg-light-surface-container border border-light-outline-variant rounded-xl px-5 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-body text-sm font-bold text-light-on-surface-variant">
            Mostrando {course} · {rows.length} estudiantes
          </p>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-light-outline-variant font-label text-xs font-bold text-light-tertiary tabular-nums">
            Faltas: {summary.absences}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-light-outline-variant font-label text-xs font-bold text-light-on-surface tabular-nums">
            Conducta: {summary.reports}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-light-outline-variant font-label text-xs font-bold text-light-primary tabular-nums">
            &lt;7: {summary.lowGrades}
          </span>
          {syncBadge === 'synced' && (
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Guardado en Notion</span>
            </span>
          )}
          {syncBadge === 'local-only' && (
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
              <span>Guardado local</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs sm:text-sm font-bold hover:border-light-secondary transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-light-secondary" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs sm:text-sm font-bold hover:border-light-secondary transition-colors"
          >
            <Download className="w-4 h-4 text-light-on-surface" />
            <span>Exportar .md</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMdModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-on-primary font-label text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity"
          >
            <Code2 className="w-4 h-4" />
            <span>Ver Markdown</span>
          </button>

          <button
            type="button"
            disabled={savingNotion}
            onClick={handleSaveAndUpload}
            className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-xs sm:text-sm font-bold hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{savingNotion ? 'Subiendo...' : 'Guardar y subir registros'}</span>
          </button>
        </div>
      </section>

      {/* Modals */}
      <ActivityModal
        open={activityModalMode !== null}
        mode={activityModalMode || 'create'}
        initialName={currentActivity?.name}
        initialDescription={currentActivity?.description}
        initialSentDmy={currentActivity?.sentDate}
        initialGradedDmy={currentActivity?.gradedDate}
        onSave={handleSaveActivityModal}
        onClose={() => setActivityModalMode(null)}
      />

      <DeleteActivityModal
        open={deleteModalOpen}
        course={course}
        activityName={currentActivity?.name || ''}
        deleting={deletingActivity}
        onConfirm={handleConfirmDeleteActivity}
        onClose={() => setDeleteModalOpen(false)}
      />

      <ImportMarkdownModal
        open={importModalOpen}
        defaultCourse={course}
        getRoster={getRoster}
        onImport={handleImportMarkdown}
        onClose={() => setImportModalOpen(false)}
      />

      <TemplateInstructionsModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
      />

      <ViewMarkdownModal
        open={viewMdModalOpen}
        markdown={markdownPreview}
        onDownload={handleExportMarkdown}
        onClose={() => setViewMdModalOpen(false)}
      />
    </div>
  );
}
