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

/** Exact Stitch Grade Resources View with Nordic-Ribbon Hover Cards + Spelling Bee Banner */
export function GradeOverview({
  grade,
  maslowWords,
  onOpenDetail,
}: GradeOverviewProps) {
  const cards: {
    id: DetailViewId;
    title: string;
    subtitle: string;
    img: string;
    alt: string;
  }[] = [
    {
      id: 'science',
      title: 'Science',
      subtitle: 'Temas de clase y enlaces de material didáctico',
      img: SCIENCE_IMG[grade],
      alt: 'Ilustración de Science',
    },
    {
      id: 'social',
      title: 'Social Studies',
      subtitle: 'Unidades activas, mapas y material didáctico',
      img: SOCIAL_IMG[grade],
      alt: 'Ilustración de Social Studies',
    },
    {
      id: 'english',
      title: 'English & Song of the Month',
      subtitle: 'Temas, letra interactiva de Snowman (Sia) y Tongue Twister',
      img: './images/stitch/class-resources-7.png',
      alt: 'Ilustración de English',
    },
    {
      id: 'flyers',
      title: 'Flyers A1 & Recursos',
      subtitle: 'Exámenes internacionales Flyers A1 y material imprimible',
      img: './images/stitch/class-resources-8.png',
      alt: 'Ilustración de Flyers A1 y Recursos',
    },
  ];

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Exact Stitch Grade Header */}
      <section className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <img
          src={GRADE_HERO_IMG[grade]}
          alt={`Ilustración de ${GRADE_LABELS[grade]}`}
          className="comic-bw w-20 h-20 object-contain shrink-0"
        />
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-light-on-surface">
            {GRADE_LABELS[grade]} Class Resources
          </h1>
          <p className="font-body text-base text-light-on-surface-variant">
            Elige una materia para ver temas de clase, material didáctico y práctica interactiva.
          </p>
        </div>
      </section>

      {/* Exact Stitch 2-Column Nordic-Ribbon Subject Cards */}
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
              alt={card.alt}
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

      {/* Exact Stitch Red-Bordered Highlight Banner: Spelling Bee Trainer — Maslow */}
      <article className="w-full bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="flex items-center gap-6">
          <img
            src="./images/stitch/class-resources-9.png"
            alt="Ilustración de Spelling Bee"
            className="comic-bw w-20 h-20 object-contain rounded-md shrink-0"
          />
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Spelling Bee Trainer — Maslow
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              {maslowWords.length === 0
                ? 'Espacio interactivo listo para cargar las palabras de Maslow desde Notion'
                : `${maslowWords.length} palabras activas — escucha, deletrea y domina toda la lista`}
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
    </div>
  );
}
