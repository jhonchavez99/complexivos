import { useState } from 'react';
import { BookOpen, ChevronDown, ExternalLink } from 'lucide-react';
import {
  GRADE_LABELS,
  type ClassPlanItem,
  type GradeId,
  type MonthlyRoutine,
  type NoticeItem,
  type ResourceItem,
} from '../types';
import { MASLOW_ENGLISH_7TH_UNITS } from '../data/maslowCurriculum';
import { FlyersTab } from './FlyersTab';
import { InteractiveLyricsCard } from './InteractiveLyricsCard';
import { ResourcesTab } from './ResourcesTab';
import { formatCourseLabel } from '../utils/format';

interface EnglishDetailProps {
  grade: GradeId;
  routine: MonthlyRoutine | null;
  routines?: MonthlyRoutine[];
  classPlans: ClassPlanItem[];
  notices: NoticeItem[];
}

export function EnglishDetailView({
  grade,
  routine,
  routines,
  classPlans,
  notices,
}: EnglishDetailProps) {
  const [bookMapOpen, setBookMapOpen] = useState(false);
  const getStatusBadge = (estado: string) => {
    const lower = estado.toLowerCase();
    if (lower.includes('completado') || lower.includes('completed')) {
      return {
        label: 'Completed',
        className: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (lower.includes('progreso') || lower.includes('progress')) {
      return {
        label: 'In Progress',
        className: 'bg-light-primary-container text-light-on-primary-container',
      };
    }
    return {
      label: 'Upcoming',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Song of the Month & Tongue Twister Archive (7th Grade ONLY) */}
      {grade === '7th' && (routine || (routines && routines.length > 0)) && (
        <InteractiveLyricsCard routine={routine} routines={routines} />
      )}

      {/* Class Topics */}
      <section className="saas-card p-6 sm:p-8 flex flex-col gap-5">
        <h2 className="font-display text-2xl font-bold text-light-on-surface">
          Class Topics — {GRADE_LABELS[grade]}
        </h2>

        {classPlans.length === 0 ? (
          <p className="text-sm text-light-on-surface-variant">No topics posted yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classPlans.map((plan) => {
              const badge = getStatusBadge(plan.estado);
              return (
                <div
                  key={plan.id}
                  className="p-5 rounded-md bg-light-background border border-light-outline-variant flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-light-on-surface">
                        {formatCourseLabel(plan.curso)} · {plan.materia}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-light-on-surface">{plan.tema}</h3>
                  </div>
                  {plan.libro && (
                    <div className="pt-2 border-t border-light-outline-variant flex items-center gap-1.5 text-xs text-light-on-surface-variant">
                      <BookOpen className="w-3.5 h-3.5 text-light-primary shrink-0" />
                      <span>{plan.libro}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Notices */}
      {notices.length > 0 && (
        <section className="saas-card p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold text-light-on-surface">Notices</h2>
          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
                    {n.categoria}
                  </span>
                  {n.enlace && (
                    <a
                      href={n.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-light-primary hover:underline"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <h3 className="text-base font-bold text-light-on-surface">{n.titulo}</h3>
                {n.resumen && (
                  <p className="text-sm text-light-on-surface-variant">{n.resumen}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {/* Collapsible Full 7th Grade Book Syllabus */}
      {grade === '7th' && (
        <section className="saas-card overflow-hidden">
          <button
            type="button"
            onClick={() => setBookMapOpen((v) => !v)}
            aria-expanded={bookMapOpen}
            className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-light-background transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-light-primary shrink-0" />
              <span className="font-headline text-base font-bold text-light-on-surface">
                7th Grade Book Syllabus (Intro – Unit 8)
              </span>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-light-on-surface-variant transition-transform duration-200 ${
                bookMapOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {bookMapOpen && (
            <div className="px-6 pb-6 pt-4 border-t border-light-outline-variant grid grid-cols-1 md:grid-cols-2 gap-3">
              {MASLOW_ENGLISH_7TH_UNITS.map((u) => (
                <div
                  key={u.unit}
                  className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-[11px] font-bold">
                      {u.unit}
                    </span>
                    <h3 className="text-sm font-bold text-light-on-surface">{u.title}</h3>
                  </div>
                  <p className="text-xs font-bold text-light-secondary">{u.grammar}</p>
                  <p className="text-xs text-light-on-surface-variant">{u.vocabulary}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

interface FlyersAndResourcesProps {
  grade: GradeId;
  resources: ResourceItem[];
}

export function FlyersAndResourcesView({ grade, resources }: FlyersAndResourcesProps) {
  const [subTab, setSubTab] = useState<'flyers' | 'resources'>('flyers');

  return (
    <div className="space-y-6 fade-in">
      <div className="inline-flex items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1">
        <button
          type="button"
          onClick={() => setSubTab('flyers')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            subTab === 'flyers'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Flyers A1
        </button>
        <button
          type="button"
          onClick={() => setSubTab('resources')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            subTab === 'resources'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Printables
        </button>
      </div>

      {subTab === 'flyers' ? (
        <FlyersTab selectedGrade={grade} resources={resources} />
      ) : (
        <ResourcesTab selectedGrade={grade} resources={resources} />
      )}
    </div>
  );
}
