import type { CourseFilter, GradeId, NoticeItem, ResourceItem } from '../types';

export function formatCourseLabel(courseLabel: string): string {
  const raw = (courseLabel || '').trim();
  if (!raw) return '';
  if (raw.toLowerCase() === 'todos') return 'All';
  return raw
    .replace(/^5to\b/i, '5th')
    .replace(/^6to\b/i, '6th')
    .replace(/^7mo\b/i, '7th');
}

export function courseBelongsToGrade(courseLabel: string, grade: GradeId): boolean {
  const c = (courseLabel || '').toLowerCase().trim();
  if (!c || c === 'todos' || c === 'all') return true;
  if (grade === '5th') return c.startsWith('5to') || c.startsWith('5th');
  if (grade === '6th') return c.startsWith('6to') || c.startsWith('6th');
  if (grade === '7th') return c.startsWith('7mo') || c.startsWith('7th');
  return false;
}

export function matchesGrade(itemCourses: CourseFilter[], grade: GradeId): boolean {
  if (!itemCourses || itemCourses.length === 0) return true;
  return itemCourses.some((c) => courseBelongsToGrade(c, grade));
}

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const normalized = isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatSyncDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function filterNoticesForGrade(
  notices: NoticeItem[],
  grade: GradeId
): NoticeItem[] {
  return notices
    .filter((n) => matchesGrade(n.cursos, grade))
    .sort((a, b) => {
      if (a.fijado !== b.fijado) return a.fijado ? -1 : 1;
      return (b.fecha ?? '').localeCompare(a.fecha ?? '');
    });
}

export function getResourcePrimaryUrl(resource: ResourceItem): string | null {
  return resource.archivoUrl || resource.enlaceExterno || null;
}

export function getResourceFileBadge(resource: ResourceItem): string {
  const url = (
    resource.archivoNombre ||
    resource.archivoUrl ||
    resource.enlaceExterno ||
    ''
  ).toLowerCase();
  if (url.endsWith('.pdf') || url.includes('/pdf')) return 'PDF';
  if (url.endsWith('.doc') || url.endsWith('.docx')) return 'DOCX';
  if (
    url.endsWith('.png') ||
    url.endsWith('.jpg') ||
    url.endsWith('.jpeg') ||
    url.endsWith('.webp')
  ) {
    return 'Image';
  }
  if (url.includes('drive.google.com') || url.includes('docs.google.com')) return 'Google Drive';
  if (url.includes('canva.com')) return 'Canva';
  return 'Link';
}

export function printResource(resource: ResourceItem): void {
  const url = getResourcePrimaryUrl(resource);
  if (!url) return;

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

  window.open(url, '_blank', 'noopener,noreferrer');
}
