import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ExternalLink,
  FlaskConical,
  Globe2,
  Printer,
  Volume2,
} from 'lucide-react';
import {
  GRADE_LABELS,
  type ClassPlanItem,
  type GradeId,
  type ResourceItem,
} from '../types';
import {
  MASLOW_SCIENCE_BOOKS,
  MASLOW_SCIENCE_UNITS,
  MASLOW_SOCIAL_CEFR,
  MASLOW_SOCIAL_UNITS,
} from '../data/maslowCurriculum';
import { speakUK } from '../data/wordDictionary';
import { HumanBodyLab } from './science/HumanBodyLab';
import { LivingThingsLab } from './science/LivingThingsLab';
import {
  courseBelongsToGrade,
  formatCourseLabel,
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  matchesGrade,
  printResource,
} from '../utils/format';

interface ScienceSocialTabProps {
  selectedGrade: GradeId;
  classPlans: ClassPlanItem[];
  resources: ResourceItem[];
  initialArea?: 'All' | 'Science' | 'Social Studies';
}

type AreaFilter = 'All' | 'Science' | 'Social Studies';

export function ScienceSocialTab({
  selectedGrade,
  classPlans,
  resources,
  initialArea = 'All',
}: ScienceSocialTabProps) {
  const [areaFilter, setAreaFilter] = useState<AreaFilter>(initialArea);
  const [scienceLabUnit, setScienceLabUnit] = useState<'u2' | 'u3'>('u2');
  const [syllabusOpen, setSyllabusOpen] = useState(false);

  const filteredPlans = useMemo(() => {
    return classPlans.filter((plan) => {
      const isTargetArea = plan.materia === 'Science' || plan.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'All' && plan.materia !== areaFilter) return false;
      return courseBelongsToGrade(plan.curso, selectedGrade);
    });
  }, [classPlans, areaFilter, selectedGrade]);

  const filteredLinks = useMemo(() => {
    return resources.filter((item) => {
      const isTargetArea = item.materia === 'Science' || item.materia === 'Social Studies';
      if (!isTargetArea) return false;
      if (areaFilter !== 'All' && item.materia !== areaFilter) return false;
      return matchesGrade(item.cursos, selectedGrade);
    });
  }, [resources, areaFilter, selectedGrade]);

  const heading = areaFilter === 'All' ? 'Science & Social Studies' : areaFilter;
  const scienceUnits = MASLOW_SCIENCE_UNITS[selectedGrade];
  const socialUnits = MASLOW_SOCIAL_UNITS[selectedGrade];
  const socialMeta = MASLOW_SOCIAL_CEFR[selectedGrade];

  return (
    <div className="space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
          {heading} — {GRADE_LABELS[selectedGrade]}
        </h1>

        <div className="inline-flex items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1 self-start sm:self-auto">
          {(['Science', 'Social Studies', 'All'] as const).map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setAreaFilter(area)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                areaFilter === area
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Science Labs (7th Grade Stitch Animations & Content) */}
      {selectedGrade === '7th' && (areaFilter === 'Science' || areaFilter === 'All') && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1">
              <button
                type="button"
                onClick={() => setScienceLabUnit('u2')}
                className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors ${
                  scienceLabUnit === 'u2'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Unit 2 · Human Body Systems
              </button>
              <button
                type="button"
                onClick={() => setScienceLabUnit('u3')}
                className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-bold transition-colors ${
                  scienceLabUnit === 'u3'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Unit 3 · Living Things &amp; Water
              </button>
            </div>
          </div>

          {scienceLabUnit === 'u2' ? <HumanBodyLab /> : <LivingThingsLab />}
        </section>
      )}

      {/* Study Links & Printables */}
      <section className="space-y-4">
        <h2 className="font-headline text-2xl font-bold text-light-on-surface">
          Materials &amp; Links
        </h2>

        {filteredLinks.length === 0 ? (
          <div className="saas-card p-8 text-center text-sm font-bold text-light-on-surface-variant">
            No links posted yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLinks.map((item) => {
              const url = getResourcePrimaryUrl(item);
              const badge = getResourceFileBadge(item);
              const isScience = item.materia === 'Science';

              return (
                <article key={item.id} className="saas-card p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          isScience
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        {isScience ? (
                          <FlaskConical className="w-3 h-3" />
                        ) : (
                          <Globe2 className="w-3 h-3" />
                        )}
                        {badge}
                      </span>
                      {item.fecha && (
                        <time className="text-xs text-light-on-surface-variant">
                          {formatShortDate(item.fecha)}
                        </time>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-light-on-surface">{item.titulo}</h3>
                    {item.descripcion && (
                      <p className="text-sm text-light-on-surface-variant">{item.descripcion}</p>
                    )}
                  </div>

                  {url && (
                    <div className="pt-4 border-t border-light-outline-variant flex flex-wrap gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-orange-primary flex-1 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => printResource(item)}
                        className="btn-action text-xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-light-primary" />
                        <span>Print</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Class Topics */}
      <section className="space-y-4">
        <h2 className="font-headline text-2xl font-bold text-light-on-surface">
          Current Class Topics
        </h2>

        {filteredPlans.length === 0 ? (
          <div className="saas-card p-6 text-center text-sm text-light-on-surface-variant">
            No topics posted yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <div key={plan.id} className="saas-card p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-background border border-light-outline-variant text-light-on-surface">
                      {formatCourseLabel(plan.curso)} · {plan.materia}
                    </span>
                    <span className="text-xs font-bold text-light-secondary">
                      {plan.estado === 'Completado'
                        ? 'Completed'
                        : plan.estado === 'En progreso'
                        ? 'In Progress'
                        : 'Upcoming'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-light-on-surface">{plan.tema}</h3>
                </div>
                {plan.libro && (
                  <div className="pt-3 border-t border-light-outline-variant flex items-center gap-2 text-xs text-light-on-surface-variant">
                    <BookOpen className="w-3.5 h-3.5 text-light-primary shrink-0" />
                    <span>{plan.libro}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Expandable Full Year Curriculum Map */}
      <section className="saas-card overflow-hidden">
        <button
          type="button"
          onClick={() => setSyllabusOpen((v) => !v)}
          aria-expanded={syllabusOpen}
          className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-light-background transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-light-primary shrink-0" />
            <span className="font-headline text-base font-bold text-light-on-surface">
              Full Year Syllabus &amp; Vocabulary ({GRADE_LABELS[selectedGrade]})
            </span>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-light-on-surface-variant transition-transform duration-200 ${
              syllabusOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {syllabusOpen && (
          <div className="px-6 pb-6 pt-4 border-t border-light-outline-variant space-y-6">
            {/* Science Syllabus */}
            {(areaFilter === 'All' || areaFilter === 'Science') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-lg font-bold text-light-on-surface">
                    Science — {MASLOW_SCIENCE_BOOKS[selectedGrade]}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
                    {scienceUnits.length} units
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {scienceUnits.map((u) => (
                    <div
                      key={`sci-u-${u.unit}`}
                      className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-bold">
                          Unit {u.unit}
                        </span>
                        <h4 className="text-sm font-bold text-light-on-surface">{u.title}</h4>
                      </div>
                      <p className="text-xs text-light-on-surface-variant">{u.topics}</p>
                      <p className="text-xs font-bold text-light-on-surface">
                        Project: <span className="font-normal text-light-on-surface-variant">{u.project}</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {u.keyVocab.map((word) => (
                          <button
                            key={word}
                            type="button"
                            onClick={() => speakUK(word, 0.88)}
                            title="Listen"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-light-outline-variant text-[11px] font-bold text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors"
                          >
                            <Volume2 className="w-3 h-3 text-light-primary" />
                            <span>{word}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Social Studies Scope & Sequence */}
            {(areaFilter === 'All' || areaFilter === 'Social Studies') && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-headline text-lg font-bold text-light-on-surface">
                    Social Studies — Scope &amp; Sequence
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
                    CEFR {socialMeta.cefr}
                  </span>
                </div>
                <p className="text-xs font-bold text-light-on-surface-variant">
                  {socialMeta.outcome}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {socialUnits.map((u) => (
                    <div
                      key={`ss-u-${u.unit}`}
                      className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-[11px] font-bold">
                          Term {u.term} · Unit {u.unit}
                        </span>
                        <span className="text-[11px] font-bold text-light-on-surface-variant">
                          {u.strand}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-light-on-surface">{u.title}</h4>
                      <p className="text-xs text-light-on-surface-variant">
                        {u.essentialKnowledge}
                      </p>
                      <p className="text-xs font-bold text-light-secondary">
                        Evidence: {u.evidence}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
