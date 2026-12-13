import { useState } from 'react';
import type { GradeId } from '../types';
import {
  MASLOW_WEEKLY_GRID,
  type ScheduleSubjectKey,
  type WeeklyCellData,
} from '../data/maslowCurriculum';

export type SubjectFilterKey = 'all' | 'english' | 'science' | 'social' | 'exam';

interface WeeklyScheduleTableProps {
  /** Optional grade to highlight (e.g. inside 5th / 6th / 7th Grade drawer) */
  highlightGrade?: GradeId;
  /** Currently active or simulated cell key `${day}-${block}` */
  activeCellKey?: string | null;
  /** Optional callback when a cell is clicked (for live simulation) */
  onSelectCell?: (cell: WeeklyCellData, block: number, time: string) => void;
  /** Show subject filter pills above the table */
  showSubjectFilters?: boolean;
  /** Compact padding for embedded panels */
  compact?: boolean;
}

const SUBJECT_FILTERS: { key: SubjectFilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'english', label: 'English' },
  { key: 'science', label: 'Science' },
  { key: 'social', label: 'Social Studies' },
  { key: 'exam', label: 'Exam Training' },
];

export function WeeklyScheduleTable({
  highlightGrade,
  activeCellKey,
  onSelectCell,
  showSubjectFilters = true,
  compact = false,
}: WeeklyScheduleTableProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilterKey>('all');
  const [gradeOnly, setGradeOnly] = useState<boolean>(Boolean(highlightGrade));

  const cellMatches = (cell: WeeklyCellData): boolean => {
    if (highlightGrade && gradeOnly && cell.grade !== highlightGrade) {
      return false;
    }
    if (subjectFilter !== 'all' && cell.subject !== subjectFilter) {
      return false;
    }
    return true;
  };

  const getCellBaseTone = (subject: ScheduleSubjectKey) => {
    if (subject === 'english') return 'font-bold text-light-primary hover:bg-light-primary-container';
    if (subject === 'science') return 'font-bold text-light-secondary hover:bg-light-secondary-container';
    if (subject === 'exam') return 'font-bold text-light-tertiary hover:bg-light-surface-container';
    if (subject === 'free') return 'text-light-on-surface-variant italic hover:bg-light-surface-container';
    return 'text-light-on-surface hover:bg-light-surface-container';
  };

  return (
    <div className="space-y-4">
      {(showSubjectFilters || highlightGrade) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {highlightGrade ? (
            <div
              className="inline-flex items-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1"
              role="group"
              aria-label="Filter schedule by grade"
            >
              <button
                type="button"
                onClick={() => setGradeOnly(true)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                  gradeOnly
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {highlightGrade} Grade Only
              </button>
              <button
                type="button"
                onClick={() => setGradeOnly(false)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                  !gradeOnly
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Full School Week
              </button>
            </div>
          ) : (
            <div />
          )}

          {showSubjectFilters && (
            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-light-background border border-light-outline-variant"
              role="group"
              aria-label="Filter schedule by subject"
            >
              {SUBJECT_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setSubjectFilter(f.key)}
                  className={`px-3 py-1.5 rounded-full font-label text-xs font-bold transition-colors ${
                    subjectFilter === f.key
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-light-outline-variant bg-light-background text-light-on-surface-variant font-label text-xs font-bold">
              <th className="py-3 px-2 text-center w-10">#</th>
              <th className="py-3 px-3 whitespace-nowrap">Time</th>
              <th className="py-3 px-3">Monday</th>
              <th className="py-3 px-3">Tuesday</th>
              <th className="py-3 px-3">Wednesday</th>
              <th className="py-3 px-3">Thursday</th>
              <th className="py-3 px-3">Friday</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant font-body text-sm">
            {MASLOW_WEEKLY_GRID.map((row, rowIdx) => {
              if (row.kind === 'break') {
                return (
                  <tr key={`break-${rowIdx}`} className="bg-light-background">
                    <td className="py-2.5 px-2 text-center font-label text-xs font-bold text-light-on-surface-variant">
                      —
                    </td>
                    <td className="py-2.5 px-3 font-label text-xs font-bold text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {row.time}
                    </td>
                    <td
                      colSpan={5}
                      className="py-2.5 px-3 text-center font-label text-xs font-bold text-light-secondary tracking-wide"
                    >
                      {row.label}
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={`block-${row.block}`} className="hover:bg-light-background/40 transition-colors">
                  <td className="py-2.5 px-2 text-center font-label text-sm font-bold text-light-on-surface tabular-nums">
                    {row.block}
                  </td>
                  <td className="py-2.5 px-3 text-light-on-surface-variant text-xs sm:text-sm tabular-nums whitespace-nowrap">
                    {row.time}
                  </td>
                  {row.cells.map((cell) => {
                    const key = `${cell.day}-${row.block}`;
                    const isSelected = activeCellKey === key;
                    const isMatch = cellMatches(cell);

                    const baseClass = isSelected
                      ? 'bg-light-primary text-light-on-primary font-bold shadow-sm'
                      : getCellBaseTone(cell.subject);

                    if (onSelectCell) {
                      return (
                        <td key={key} className={compact ? 'py-1.5 px-1.5' : 'py-2 px-2'}>
                          <button
                            type="button"
                            onClick={() => onSelectCell(cell, row.block, row.time)}
                            className={`w-full text-left px-2.5 py-2 rounded-md text-xs sm:text-sm transition-all cursor-pointer ${baseClass} ${
                              isMatch ? 'opacity-100' : 'opacity-25'
                            }`}
                          >
                            {cell.label}
                          </button>
                        </td>
                      );
                    }

                    return (
                      <td key={key} className={compact ? 'py-1.5 px-1.5' : 'py-2 px-2'}>
                        <div
                          className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm transition-opacity ${baseClass} ${
                            isMatch ? 'opacity-100' : 'opacity-25'
                          }`}
                        >
                          {cell.label}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
