import { useState } from 'react';
import { Calendar, ChevronDown, Clock, ExternalLink, Info } from 'lucide-react';
import {
  GRADE_LABELS,
  type DetailViewId,
  type GradeId,
  type NoticeItem,
  type SpellingBeeWord,
} from '../types';
import { MASLOW_PARENT_GUIDELINES, MASLOW_SCHEDULES } from '../data/maslowCurriculum';
import { formatShortDate } from '../utils/format';
import { NordicRibbonOverlay, WhiteBowIcon } from './FestiveChrome';

interface GradeOverviewProps {
  grade: GradeId;
  maslowWords: SpellingBeeWord[];
  notices: NoticeItem[];
  onOpenDetail: (view: DetailViewId) => void;
}

const GRADE_HERO_IMG: Record<GradeId, string> = {
  '5th': './images/stitch/class-resources-14.png',
  '6th': './images/stitch/class-resources-15.png',
  '7th': './images/stitch/class-resources-16.png',
};

const SCIENCE_IMG: Record<GradeId, string> = {
  '5th': './images/stitch/class-resources-12.png',
  '6th': './images/stitch/class-resources-10.png',
  '7th': './images/stitch/class-resources-5.png',
};

const SOCIAL_IMG: Record<GradeId, string> = {
  '5th': './images/stitch/class-resources-13.png',
  '6th': './images/stitch/class-resources-11.png',
  '7th': './images/stitch/class-resources-6.png',
};

/**
 * Exact Stitch Grade Resources View:
 * - 5th & 6th Grade: Science & Social Studies only (no Song of the Month, no Tongue Twister).
 * - 7th Grade: Science, Social Studies, English (Song & Twister), Flyers A1/A2 + Spelling Bee Trainer.
 * - Optional collapsible Schedule & Parent Updates drawer keeps overview minimal until opened.
 */
export function GradeOverview({
  grade,
  maslowWords,
  notices,
  onOpenDetail,
}: GradeOverviewProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const isSeventh = grade === '7th';
  const schedule = MASLOW_SCHEDULES[grade];

  const baseCards: {
    id: DetailViewId;
    title: string;
    subtitle: string;
    img: string;
  }[] = [
    {
      id: 'science',
      title: 'Science',
      subtitle: 'Topics, syllabus & links',
      img: SCIENCE_IMG[grade],
    },
    {
      id: 'social',
      title: 'Social Studies',
      subtitle: 'Topics, syllabus & links',
      img: SOCIAL_IMG[grade],
    },
  ];

  const seventhExtraCards: {
    id: DetailViewId;
    title: string;
    subtitle: string;
    img: string;
  }[] = [
    {
      id: 'english',
      title: 'English',
      subtitle: 'Topics, Song & Twister',
      img: './images/stitch/class-resources-7.png',
    },
    {
      id: 'flyers',
      title: 'Flyers A1 / A2',
      subtitle: 'Exam prep & printables',
      img: './images/stitch/class-resources-8.png',
    },
  ];

  const cards = isSeventh ? [...baseCards, ...seventhExtraCards] : baseCards;

  return (
    <div className="flex flex-col gap-8 fade-in">
      <section className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <img
          src={GRADE_HERO_IMG[grade]}
          alt={GRADE_LABELS[grade]}
          className="comic-bw w-20 h-20 object-contain shrink-0"
        />
        <h1 className="font-display text-3xl md:text-4xl font-bold text-light-on-surface">
          {GRADE_LABELS[grade]}
        </h1>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onOpenDetail(card.id)}
            className="group relative overflow-hidden h-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex items-center gap-6 transition-colors hover:bg-light-primary hover:border-light-primary"
          >
            <NordicRibbonOverlay />
            <img
              src={card.img}
              alt={card.title}
              className="comic-bw relative z-10 w-20 h-20 object-contain rounded-md shrink-0"
            />
            <header className="relative z-10 flex flex-col gap-1 pr-8">
              <h2 className="font-headline text-lg font-bold text-light-on-surface group-hover:text-light-on-primary transition-colors">
                {card.title}
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant group-hover:text-light-on-primary transition-colors">
                {card.subtitle}
              </p>
            </header>
          </button>
        ))}
      </section>

      {/* Spelling Bee Trainer Banner (7th Grade — Maslow) */}
      {isSeventh && (
        <article className="w-full bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-6">
            <img
              src="./images/stitch/class-resources-9.png"
              alt="Spelling Bee Trainer"
              className="comic-bw w-20 h-20 object-contain rounded-md shrink-0"
            />
            <header className="flex flex-col gap-1">
              <h2 className="font-headline text-2xl font-bold text-light-on-surface">
                Spelling Bee Trainer
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                {maslowWords.length === 0
                  ? 'Maslow word list — coming soon'
                  : `${maslowWords.length} active words · 15s / word`}
              </p>
            </header>
          </div>

          <footer className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenDetail('spelling-bee')}
              className="group gift-btn relative inline-flex items-center justify-center gap-2 px-9 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-base font-bold transition-colors hover:opacity-95"
            >
              <span>Start Practicing</span>
              <WhiteBowIcon className="absolute right-3 w-5 h-5" />
            </button>
          </footer>
        </article>
      )}

      {/* Minimalist Collapsible Schedule & Parent Updates */}
      <section className="saas-card overflow-hidden">
        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          aria-expanded={infoOpen}
          className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-light-background transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-light-primary shrink-0" />
            <span className="font-headline text-base font-bold text-light-on-surface">
              Schedule &amp; Parent Updates ({GRADE_LABELS[grade]})
            </span>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-light-on-surface-variant transition-transform duration-200 ${
              infoOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {infoOpen && (
          <div className="px-6 pb-6 pt-3 border-t border-light-outline-variant space-y-6">
            {/* Weekly Class Schedule */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-light-secondary" />
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  Weekly Class Schedule
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {schedule.map((slot, idx) => (
                  <div
                    key={`${slot.day}-${slot.time}-${slot.course}-${idx}`}
                    className="p-3 rounded-md bg-light-background border border-light-outline-variant flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-light-primary">
                        {slot.day} · {slot.time}
                      </div>
                      <div className="text-sm font-bold text-light-on-surface">
                        {slot.subject}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-light-outline-variant text-[11px] font-bold text-light-on-surface-variant shrink-0">
                      {slot.course}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Grade Notices */}
            {notices.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  Notices &amp; Homework
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {notices.map((n) => (
                    <div
                      key={n.id}
                      className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-[11px] font-bold">
                          {n.fecha ? formatShortDate(n.fecha) : 'Update'}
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
                      <h4 className="text-sm font-bold text-light-on-surface">{n.titulo}</h4>
                      <p className="text-xs text-light-on-surface-variant leading-relaxed">
                        {n.resumen}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Term Guidelines */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-light-primary" />
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  School Guidelines &amp; Key Dates
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MASLOW_PARENT_GUIDELINES.map((g) => (
                  <div
                    key={g.id}
                    className="p-3.5 rounded-md bg-light-background border border-light-outline-variant space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-light-on-surface">{g.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[10px] font-bold shrink-0">
                        {g.badge}
                      </span>
                    </div>
                    <p className="text-xs text-light-on-surface-variant leading-relaxed">
                      {g.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
