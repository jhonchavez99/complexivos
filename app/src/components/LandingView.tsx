import type { GradeId } from '../types';
import { GiftBoxIcon, NordicRibbonOverlay, WhiteBowIcon } from './FestiveChrome';

interface LandingViewProps {
  onOpenGrade: (grade: GradeId) => void;
  onOpenCoordinator: () => void;
}

const GRADE_CARDS: { grade: GradeId; label: string; img: string; alt: string }[] = [
  {
    grade: '5th',
    label: '5th Grade',
    img: './images/stitch/class-resources-1.png',
    alt: 'Ilustración navideña de 5th Grade',
  },
  {
    grade: '6th',
    label: '6th Grade',
    img: './images/stitch/class-resources-2.png',
    alt: 'Ilustración navideña de 6th Grade',
  },
  {
    grade: '7th',
    label: '7th Grade',
    img: './images/stitch/class-resources-3.png',
    alt: 'Ilustración navideña de 7th Grade',
  },
];

/** Exact Stitch Landing View: 3 Large Holiday Character Grade Buttons + Coordinator Pill */
export function LandingView({ onOpenGrade, onOpenCoordinator }: LandingViewProps) {
  return (
    <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-6 py-12 flex flex-col items-center justify-center gap-8 text-center fade-in">
      <div className="flex flex-col items-center gap-1 max-w-xl">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-light-on-surface">
          Portal Académico
        </h1>
        <p className="font-body text-base text-light-on-surface-variant">
          Elige tu grado para abrir tus clases, recursos y actividades.
        </p>
      </div>

      {/* 3 Large Holiday Character Grade Cards — Exact Stitch Layout */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl items-stretch"
        role="group"
        aria-label="Select your grade"
      >
        {GRADE_CARDS.map((card) => (
          <button
            key={card.grade}
            type="button"
            onClick={() => onOpenGrade(card.grade)}
            className="group gift-btn h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col items-center justify-between gap-4 hover:border-light-primary transition-colors"
          >
            <img
              src={card.img}
              alt={card.alt}
              className="comic-bw w-32 h-32 object-contain"
            />
            <span className="w-full relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-base font-bold group-hover:bg-light-primary group-hover:text-light-on-primary group-hover:border-light-primary transition-colors">
              <NordicRibbonOverlay compact />
              <GiftBoxIcon className="relative z-10 w-5 h-5" />
              <span className="relative z-10">{card.label}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Coordinator Review Pill Button — Exact Stitch Style */}
      <button
        type="button"
        onClick={onOpenCoordinator}
        className="group gift-btn relative inline-flex items-center justify-center gap-2 px-6 pr-10 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant font-label text-sm font-bold transition-colors hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          fact_check
        </span>
        <span>Coordinator Review</span>
        <WhiteBowIcon className="absolute right-3 w-4 h-4" />
      </button>
    </main>
  );
}
