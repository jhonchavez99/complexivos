import { useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import {
  GRADE_LABELS,
  type ClassPlanItem,
  type GradeId,
  type MonthlyRoutine,
  type NoticeItem,
  type ResourceItem,
} from '../types';
import { FlyersTab } from './FlyersTab';
import { InteractiveLyricsCard } from './InteractiveLyricsCard';
import { ResourcesTab } from './ResourcesTab';

interface EnglishDetailProps {
  grade: GradeId;
  routine: MonthlyRoutine | null;
  classPlans: ClassPlanItem[];
  notices: NoticeItem[];
}

export function EnglishDetailView({
  grade,
  routine,
  classPlans,
  notices,
}: EnglishDetailProps) {
  const getStatusBadge = (estado: string) => {
    const lower = estado.toLowerCase();
    if (lower.includes('completado')) {
      return {
        label: 'Completado',
        className: 'bg-light-secondary-container text-light-on-secondary-container',
      };
    }
    if (lower.includes('progreso')) {
      return {
        label: 'En progreso',
        className: 'bg-light-primary-container text-light-on-primary-container',
      };
    }
    return {
      label: 'Sin empezar',
      className: 'bg-light-surface-container text-light-on-surface-variant',
    };
  };

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Interactive Snowman Lyrics + Tongue Twister */}
      {routine && <InteractiveLyricsCard routine={routine} />}

      {/* Class Topics Table for this Grade */}
      <section className="saas-card p-6 sm:p-8 flex flex-col gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-light-on-surface">
            Temas de Clase — {GRADE_LABELS[grade]}
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            Unidades y contenidos activos sincronizados desde Notion.
          </p>
        </div>

        {classPlans.length === 0 ? (
          <p className="text-sm text-light-on-surface-variant">
            Los temas aparecerán aquí una vez se publiquen en Notion.
          </p>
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
                        {plan.curso} · {plan.materia}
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

      {/* Grade Notices */}
      {notices.length > 0 && (
        <section className="saas-card p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold text-light-on-surface">
            Avisos para Padres
          </h2>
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
                      <span>Abrir enlace</span>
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
    </div>
  );
}

interface FlyersAndResourcesProps {
  grade: GradeId;
  resources: ResourceItem[];
}

export function FlyersAndResourcesView({ grade, resources }: FlyersAndResourcesProps) {
  const [subTab, setSubTab] = useState<'flyers' | 'recursos'>('flyers');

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
          Exámenes Flyers A1
        </button>
        <button
          type="button"
          onClick={() => setSubTab('recursos')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            subTab === 'recursos'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Recursos Imprimibles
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
