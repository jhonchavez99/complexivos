import {
  GRADE_LABELS,
  type DetailViewId,
  type GradeId,
  type SpellingBeeWord,
} from '../types';
import { NordicRibbonOverlay, WhiteBowIcon } from './FestiveChrome';

interface GradeOverviewProps {
  grade: GradeId;
  maslowWords: SpellingBeeWord[];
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
 * - 7th Grade: Science, Social Studies, English (Song & Twister), Flyers A1 + Spelling Bee Trainer.
 */
export function GradeOverview({
  grade,
  maslowWords,
  onOpenDetail,
}: GradeOverviewProps) {
  const isSeventh = grade === '7th';

  const baseCards: {
    id: DetailViewId;
    title: string;
    subtitle: string;
    img: string;
  }[] = [
    {
      id: 'science',
      title: 'Science',
      subtitle: 'Topics & links',
      img: SCIENCE_IMG[grade],
    },
    {
      id: 'social',
      title: 'Social Studies',
      subtitle: 'Topics & links',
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
      title: 'Flyers A1',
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
                  : `${maslowWords.length} active words`}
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
    </div>
  );
}
