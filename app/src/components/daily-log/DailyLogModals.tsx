import { useEffect, useState, type ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  FileText,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DAILY_LOG_AI_PROMPT,
  DAILY_LOG_MARKDOWN_TEMPLATE,
  dmyToIso,
  isoToDmy,
  parseDailyLogMarkdown,
  type ParsedDailyLogResult,
} from '../../utils/dailyLogMarkdown';
import type { DailyLogCourse } from '../../types';

/* ----------------------------------------------------------------------------
 * Modal 1: Create or Edit Activity
 * ---------------------------------------------------------------------------- */
interface ActivityModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialName?: string;
  initialDescription?: string;
  initialSentDmy?: string;
  initialGradedDmy?: string;
  onSave: (data: {
    name: string;
    description: string;
    sentDmy: string;
    gradedDmy: string;
  }) => void;
  onClose: () => void;
}

export function ActivityModal({
  open,
  mode,
  initialName = '',
  initialDescription = '',
  initialSentDmy = '',
  initialGradedDmy = '',
  onSave,
  onClose,
}: ActivityModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [sentIso, setSentIso] = useState(dmyToIso(initialSentDmy) || todayIso);
  const [gradedIso, setGradedIso] = useState(dmyToIso(initialGradedDmy) || todayIso);

  useEffect(() => {
    if (!open) return;
    setName(mode === 'edit' ? initialName : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setSentIso(dmyToIso(initialSentDmy) || todayIso);
    setGradedIso(dmyToIso(initialGradedDmy) || todayIso);
  }, [open, mode, initialName, initialDescription, initialSentDmy, initialGradedDmy, todayIso]);

  if (!open || typeof document === 'undefined') return null;

  const handleSubmit = () => {
    const cleanName = name.trim();
    if (!cleanName) return;
    onSave({
      name: cleanName,
      description: description.trim(),
      sentDmy: isoToDmy(sentIso),
      gradedDmy: isoToDmy(gradedIso),
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-activity-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[1px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
              Gestión de actividades
            </span>
            <h2
              id="daily-activity-modal-title"
              className="font-headline text-2xl font-bold text-light-on-surface"
            >
              {mode === 'edit' ? 'Editar actividad' : 'Nueva actividad'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="daily-activity-name"
              className="font-label text-sm font-bold text-light-on-surface"
            >
              Nombre de la actividad
            </label>
            <input
              id="daily-activity-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
              placeholder="Ej. Taller: Photosynthesis Diagram"
              className="w-full px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm focus:outline-none focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="daily-activity-sent"
                className="font-label text-sm font-bold text-light-on-surface"
              >
                Fecha de envío
              </label>
              <input
                id="daily-activity-sent"
                type="date"
                value={sentIso}
                onChange={(e) => setSentIso(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm tabular-nums focus:outline-none focus:border-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="daily-activity-graded"
                className="font-label text-sm font-bold text-light-on-surface"
              >
                Fecha de calificación
              </label>
              <input
                id="daily-activity-graded"
                type="date"
                value={gradedIso}
                onChange={(e) => setGradedIso(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm tabular-nums focus:outline-none focus:border-light-secondary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="daily-activity-description"
              className="font-label text-sm font-bold text-light-on-surface"
            >
              Descripción e instrucciones de la tarea
            </label>
            <textarea
              id="daily-activity-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explica qué debía hacer el estudiante y cómo completarlo (se incluye en reportes a padres, Markdown y CSV)..."
              className="w-full px-4 py-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-sm leading-relaxed resize-y focus:outline-none focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold hover:text-light-on-surface transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-full bg-light-inverse-surface text-light-on-primary font-label text-sm font-bold hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {mode === 'edit' ? 'Guardar cambios' : 'Crear actividad'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ----------------------------------------------------------------------------
 * Modal 2: Importar Markdown (Pegar texto o subir .md)
 * ---------------------------------------------------------------------------- */
interface ImportMarkdownModalProps {
  open: boolean;
  defaultCourse: DailyLogCourse;
  getRoster: (course: DailyLogCourse) => string[];
  onImport: (parsed: ParsedDailyLogResult) => void;
  onClose: () => void;
}

export function ImportMarkdownModal({
  open,
  defaultCourse,
  getRoster,
  onImport,
  onClose,
}: ImportMarkdownModalProps) {
  const [rawText, setRawText] = useState('');
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (open) {
      setFileError('');
    }
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const preview = rawText.trim()
    ? parseDailyLogMarkdown(rawText, defaultCourse, getRoster)
    : null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      }
    };
    reader.onerror = () => setFileError('No se pudo leer el archivo .md.');
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleConfirm = () => {
    if (!preview) return;
    onImport(preview);
    setRawText('');
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-md-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[1px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-label text-xs font-bold uppercase tracking-wider text-light-secondary">
              Modo respaldo / IA
            </span>
            <h2
              id="import-md-title"
              className="font-headline text-2xl font-bold text-light-on-surface"
            >
              Importar Markdown
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-sm text-light-on-surface-variant">
            Pega el bloque Markdown o sube un archivo <code>.md</code> con la plantilla estándar.
          </p>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container border border-light-outline-variant font-label text-xs font-bold text-light-on-surface hover:border-light-secondary cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-light-secondary" />
            <span>Subir archivo .md</span>
            <input
              type="file"
              accept=".md,.markdown,.txt"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {fileError && (
          <p className="text-xs font-bold text-light-primary">{fileError}</p>
        )}

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          rows={10}
          placeholder={DAILY_LOG_MARKDOWN_TEMPLATE}
          aria-label="Texto Markdown para importar"
          className="w-full rounded-xl bg-light-background border border-light-outline-variant p-4 font-mono text-xs sm:text-sm text-light-on-surface focus:outline-none focus:border-light-secondary focus-visible:ring-2 focus-visible:ring-light-secondary"
        />

        {preview && (
          <div className="rounded-xl bg-light-surface-container border border-light-outline-variant p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2 font-label font-bold text-light-on-surface">
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                {preview.course}
              </span>
              <span>{preview.activityName}</span>
              <span className="text-light-on-surface-variant font-normal">
                · Envío: {preview.sentDmy} · Calif.: {preview.gradedDmy}
              </span>
            </div>
            {preview.activityDescription && (
              <p className="text-xs text-light-on-surface-variant whitespace-pre-line">
                <strong className="text-light-on-surface">Descripción:</strong>{' '}
                {preview.activityDescription}
              </p>
            )}
            <div className="flex flex-wrap gap-3 font-bold">
              <span className="text-light-tertiary">
                Faltas detectadas: {preview.stats.absences}
              </span>
              <span className="text-light-on-surface">
                Conducta: {preview.stats.conductReports}
              </span>
              <span className="text-light-primary">
                Notas &lt; 7: {preview.stats.lowGrades}
              </span>
            </div>
            {preview.unmatchedNames.length > 0 && (
              <p className="text-xs font-bold text-light-primary">
                No coinciden con la lista de {preview.course}:{' '}
                {preview.unmatchedNames.join(', ')}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold hover:text-light-on-surface"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!preview}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-sm font-bold hover:opacity-95 disabled:opacity-40 transition-opacity"
          >
            <FileText className="w-4 h-4" />
            <span>Cargar en pantalla</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ----------------------------------------------------------------------------
 * Modal 3: Instrucciones / Plantilla + Prompt para IA
 * ---------------------------------------------------------------------------- */
interface TemplateModalProps {
  open: boolean;
  onClose: () => void;
}

export function TemplateInstructionsModal({ open, onClose }: TemplateModalProps) {
  const [copiedKey, setCopiedKey] = useState<'none' | 'template' | 'prompt'>('none');

  if (!open || typeof document === 'undefined') return null;

  const handleCopy = (text: string, key: 'template' | 'prompt') => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey('none'), 2200);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[1px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-label text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
              PLANTILLA_REGISTRO.md
            </span>
            <h2
              id="template-modal-title"
              className="font-headline text-2xl font-bold text-light-on-surface"
            >
              Instrucciones / Plantilla
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="list-decimal list-inside space-y-1.5 font-body text-sm text-light-on-surface">
          <li>
            Copia la <strong>plantilla Markdown</strong> (o el <strong>prompt para IA</strong> si
            prefieres pasar tus notas rápidas a ChatGPT, Gemini o Claude).
          </li>
          <li>
            Los estudiantes que no aparezcan en <strong>Faltas</strong> quedan como{' '}
            <strong>Presente</strong> y los que no estén en <strong>Mala conducta</strong> quedan en{' '}
            <strong>Normal</strong>.
          </li>
          <li>
            Si una calificación es menor a <strong>7</strong> y no tiene comentario, se asigna{' '}
            <strong>&ldquo;No llevó tarea&rdquo;</strong> automáticamente.
          </li>
          <li>
            Pulsa <strong>Importar Markdown</strong> para revisar en pantalla y luego{' '}
            <strong>Guardar y subir registros</strong> para sincronizar con Notion.
          </li>
        </ol>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-sm font-bold text-light-on-surface">
              Plantilla exacta de Markdown
            </span>
            <button
              type="button"
              onClick={() => handleCopy(DAILY_LOG_MARKDOWN_TEMPLATE, 'template')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-xs font-bold hover:opacity-95"
            >
              {copiedKey === 'template' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'template' ? '¡Copiada!' : 'Copiar plantilla'}</span>
            </button>
          </div>
          <pre className="w-full overflow-x-auto rounded-lg bg-light-inverse-surface text-light-on-primary p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {DAILY_LOG_MARKDOWN_TEMPLATE}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => handleCopy(DAILY_LOG_AI_PROMPT, 'prompt')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-xs sm:text-sm font-bold hover:border-light-secondary transition-colors"
          >
            {copiedKey === 'prompt' ? (
              <Check className="w-4 h-4 text-light-secondary" />
            ) : (
              <Sparkles className="w-4 h-4 text-light-primary" />
            )}
            <span>
              {copiedKey === 'prompt' ? '¡Prompt copiado!' : 'Copiar prompt listo para IA'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-on-primary font-label text-sm font-bold hover:opacity-90"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ----------------------------------------------------------------------------
 * Modal 4: Ver Markdown (Stitch Dark Surface #292524)
 * ---------------------------------------------------------------------------- */
interface ViewMarkdownModalProps {
  open: boolean;
  markdown: string;
  onDownload: () => void;
  onClose: () => void;
}

export function ViewMarkdownModal({
  open,
  markdown,
  onDownload,
  onClose,
}: ViewMarkdownModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open || typeof document === 'undefined') return null;

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(markdown).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-md-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-light-inverse-surface text-light-on-primary rounded-xl p-6 flex flex-col gap-4 border border-light-outline shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="view-md-title" className="font-headline text-2xl font-bold text-light-on-primary">
            Resumen en Markdown
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Markdown"
            className="w-9 h-9 rounded-full border border-light-outline flex items-center justify-center text-light-on-primary hover:opacity-80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="w-full max-h-96 overflow-y-auto rounded-lg bg-light-on-background/40 border border-light-outline p-4 font-mono text-xs sm:text-sm text-light-on-primary leading-relaxed whitespace-pre-wrap">
          {markdown}
        </pre>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-light-outline text-light-on-primary font-label text-sm font-bold hover:opacity-85"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-light-outline text-light-on-primary font-label text-sm font-bold hover:opacity-85"
          >
            <Download className="w-4 h-4" />
            <span>Descargar .md</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-sm font-bold hover:opacity-95"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ----------------------------------------------------------------------------
 * Modal 5: Confirmar eliminación de actividad / tarea
 * ---------------------------------------------------------------------------- */
interface DeleteActivityModalProps {
  open: boolean;
  course: DailyLogCourse;
  activityName: string;
  deleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteActivityModal({
  open,
  course,
  activityName,
  deleting,
  onConfirm,
  onClose,
}: DeleteActivityModalProps) {
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-activity-modal-title"
      onClick={() => {
        if (!deleting) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[1px] p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-xs font-bold uppercase tracking-wider text-light-primary">
                Confirmar eliminación
              </span>
              <h2
                id="delete-activity-modal-title"
                className="font-headline text-2xl font-bold text-light-on-surface"
              >
                Eliminar tarea
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-body text-sm text-light-on-surface leading-relaxed">
          ¿Seguro que deseas eliminar «<strong>{activityName}</strong>» de{' '}
          <strong>{course}</strong>? Se borrará de esta pantalla y sus filas en Notion se
          moverán a la papelera.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold hover:text-light-on-surface disabled:opacity-40 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? 'Eliminando...' : 'Eliminar tarea'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
