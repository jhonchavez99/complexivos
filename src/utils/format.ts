import type { CourseFilter, CourseId, NoticeItem, ResourceItem } from '../types';

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const normalized = isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-EC', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatSyncDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('es-EC', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function matchesCourse(
  itemCourses: CourseFilter[],
  selectedCourse: CourseId
): boolean {
  if (!itemCourses || itemCourses.length === 0) return true;
  return itemCourses.includes('Todos') || itemCourses.includes(selectedCourse);
}

export function filterNoticesForCourse(
  notices: NoticeItem[],
  course: CourseId
): NoticeItem[] {
  return notices
    .filter((n) => matchesCourse(n.cursos, course))
    .sort((a, b) => {
      if (a.fijado !== b.fijado) return a.fijado ? -1 : 1;
      return (b.fecha ?? '').localeCompare(a.fecha ?? '');
    });
}

export function getResourcePrimaryUrl(resource: ResourceItem): string | null {
  return resource.archivoUrl || resource.enlaceExterno || null;
}

export function getResourceFileBadge(resource: ResourceItem): string {
  const url = (resource.archivoNombre || resource.archivoUrl || resource.enlaceExterno || '').toLowerCase();
  if (url.endsWith('.pdf') || url.includes('/pdf')) return 'PDF';
  if (url.endsWith('.doc') || url.endsWith('.docx')) return 'DOCX';
  if (url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.webp')) {
    return 'Imagen';
  }
  if (url.includes('drive.google.com') || url.includes('docs.google.com')) return 'Google Drive';
  if (url.includes('canva.com')) return 'Canva';
  return 'Material';
}

export function printResource(resource: ResourceItem): void {
  const url = getResourcePrimaryUrl(resource);
  if (!url) return;

  // Same-origin cached PDFs or images can be printed seamlessly in an invisible iframe
  if (resource.esLocal || url.startsWith('./') || url.startsWith('/')) {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.src = url;
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      window.setTimeout(() => {
        iframe.remove();
      }, 60_000);
    };
    document.body.appendChild(iframe);
    return;
  }

  // External hosts (Google Drive, external PDFs) open in a clean tab ready to print
  window.open(url, '_blank', 'noopener,noreferrer');
}
