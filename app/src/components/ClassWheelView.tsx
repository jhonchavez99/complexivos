import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { StudentRosterItem } from '../types';

interface ClassWheelViewProps {
  students: StudentRosterItem[];
}

type WheelCourseKey = '5th A' | '6th A' | '6th B' | '7th A' | '7th B';

const WHEEL_COURSES: WheelCourseKey[] = ['5th A', '6th A', '6th B', '7th A', '7th B'];

const FALLBACK_COURSES: Record<WheelCourseKey, string[]> = {
  '5th A': [
    'Andrade Zurita, Elias Sebastian',
    'Diaz Lasso, Mathias José',
    'Escobar Asimbaya, Gael Alexander',
    'Espin Yanez, Kahlen Emilia',
    'Estevez Mafla, Daliet Charlotte',
    'Garcia Peña, Wilson Andrés',
    'Garzon Sánchez, Juan Fernando',
    'Guallpa Toapanta, Martin Leonel',
    'Leiva Orozco, Alexander Israel',
    'Moreno Franco, Alejandro Leif',
    'Paredes Bustillos, Sofía Mikaela',
    'Puente Ramirez, Paula Monserrat',
    'Velez Vargas, Jacob David',
  ],
  '6th A': [
    'Avila Diaz, Alesia Sarahi',
    'Bravo Leon, Emma Victoria',
    'Gallo Casamen, Isabel Alejandra',
    'Naranjo Patiño, Isaac Benjamin',
    'Proaño Lasso, Leonardo Daniel',
    'Riofrio Díaz, Ambar Doménica',
    'Salazar Quevedo, Erick Mathias',
    'Sandoval Romo, Emma Daniela',
    'Silva Olivares, Said Alejandro',
    'Simbaña Estevez, Julian Nicolas',
    'Suasnavas Oña, Jorge Sebastián',
  ],
  '6th B': [
    'Angulo Velasquez, Jordanna Dasu',
    'Bustamante Paladinez, Amelia Julieta',
    'Granizo Calahorrano, Emiliana Martina',
    'Jaramillo Fuertes, Victoria Danae',
    'Jiménez Chávez, Lukas Sebastian',
    'Leiva Orozco, Sofia Micaela',
    'Navarrete Chacon, Liam Nicolas',
    'Ramirez Salinas, José Ignacio',
    'Rosero Llumiquinga, Tomas Benjamin',
    'Sanchez Clavijo, Adam Mateo',
    'Taco Navarrete, Isaac Alejandro',
    'Taimal Espinosa, Joaquin Emiliano',
    'Zapata Guayasamin, Ivan Emiliano',
  ],
  '7th A': [
    'Alarcón Almeida, Liam Jeremy',
    'Arcentales Garcés, Amelia Rafaela',
    'Borja Alvarez, Ana Paz',
    'Fierro Zambrano, Ismael Nicolás',
    'Huertas Lopez, Aldrick Samuel',
    'Loachamin Garcia, Thiago Nicholas',
    'Loachamin Loachamin, Johan Leonel',
    'Muñoz Alvear, Martina',
    'Muñoz Alvear, Paula',
    'Olalla Alban, Thiago David',
    'Pacheco Espinosa, Daniel Matias',
    'Quilumba Alvarez, Leonardo Ismael',
    'Quinga Iza, Dilan Francisco',
    'Sanchez Clavijo, Miguel Alejandro',
  ],
  '7th B': [
    'Chacha Jaramillo, Nicky Mathieu',
    'Delgado Arias, Julian Fernando',
    'Gavilanes Garcia, Tadeo Fernando',
    'Loachamín Huertas, Juan Diego',
    'Loroña Quevedo, Derek Martín',
    'Morales Brito, Daffne Anthonela',
    'Ñacato Pachacama, Juan Elias',
    'Pachacama Suquillo, Molly Teresa',
    'Pitacuar Maza, Andrés Mauricio',
    'Quelal Galarraga, Santiago Nicolas',
    'Ruiz Montenegro, Valentina Alexandra',
    'Salcedo Veloz, Joaquin David',
    'Socasi Simbaña, Juan Pablo',
    'Tapia Guachamín, Juan Ignacio',
  ],
};

const PALETTE = [
  { bg: '#A62626', text: '#FFFFFF' },
  { bg: '#1F5E3B', text: '#FFFFFF' },
  { bg: '#B45309', text: '#FFFFFF' },
  { bg: '#FDECEC', text: '#7A1616' },
  { bg: '#E6F2EC', text: '#144028' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createWedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

function getSegmentColor(index: number, total: number) {
  let paletteIdx = index % PALETTE.length;
  if (total > 1 && index === total - 1 && paletteIdx === 0) {
    paletteIdx = 2;
  }
  return PALETTE[paletteIdx];
}

function formatWheelLabel(opt: string, maxChars: number): string {
  let displayOpt = opt;
  if (opt.includes(',')) {
    const parts = opt.split(',');
    const firstSurname = parts[0].trim().split(/\s+/)[0] || '';
    const firstName = (parts[1] || '').trim().split(/\s+/)[0] || '';
    if (firstName && firstSurname) displayOpt = `${firstName} ${firstSurname}`;
  }
  return displayOpt.length > maxChars ? `${displayOpt.slice(0, maxChars - 1)}…` : displayOpt;
}

export function ClassWheelView({ students }: ClassWheelViewProps) {
  const courseLists = useMemo(() => {
    const map = {} as Record<WheelCourseKey, string[]>;
    for (const c of WHEEL_COURSES) {
      const live = students
        .filter((s) => s.course.trim().toLowerCase() === c.toLowerCase())
        .map((s) => s.name.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
      map[c] = live.length > 0 ? live : FALLBACK_COURSES[c];
    }
    return map;
  }, [students]);

  const [selectedCourse, setSelectedCourse] = useState<WheelCourseKey>('5th A');
  const [optionsText, setOptionsText] = useState<string>(() => courseLists['5th A'].join('\n'));
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const [winnerIndex, setWinnerIndex] = useState<number>(-1);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!winnerName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWinnerName(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [winnerName]);

  const options = useMemo(
    () =>
      optionsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [optionsText]
  );

  const total = options.length;
  const sliceAngle = total > 0 ? 360 / total : 360;
  const fontSize = total <= 8 ? 16 : total <= 14 ? 13 : total <= 22 ? 11 : 9.5;
  const maxChars = total <= 8 ? 18 : total <= 14 ? 16 : 14;

  const handleLoadCourse = () => {
    if (isSpinning) return;
    setOptionsText((courseLists[selectedCourse] || []).join('\n'));
  };

  const handleClearList = () => {
    if (isSpinning) return;
    setOptionsText('');
  };

  const handleSpin = () => {
    if (isSpinning || options.length === 0) return;

    setIsSpinning(true);
    setWinnerName(null);

    const extraSpins = 5 + Math.floor(Math.random() * 4);
    const randomOffset = Math.random() * 360;
    const targetRotation = rotation + extraSpins * 360 + randomOffset;
    setRotation(targetRotation);

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      const normalized = ((360 - (targetRotation % 360)) + 360) % 360;
      const idx = Math.floor(normalized / sliceAngle) % options.length;
      setWinnerIndex(idx);
      setWinnerName(options[idx]);
    }, 4250);
  };

  const handleRemoveWinner = () => {
    if (winnerIndex >= 0 && winnerIndex < options.length) {
      const next = [...options];
      next.splice(winnerIndex, 1);
      setOptionsText(next.join('\n'));
    }
    setWinnerName(null);
    setWinnerIndex(-1);
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Clean Minimal Header (Projector-ready) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              casino
            </span>
          </div>
          <div className="flex flex-col">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-light-on-surface text-balance">
              Class Wheel
            </h1>
            <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
              Randomly select a student or topic for class participation.
            </p>
          </div>
        </div>

        <span className="px-4 py-2 rounded-full bg-light-surface-container border border-light-outline-variant font-label text-sm font-bold text-light-on-surface tabular-nums">
          {total === 1 ? '1 option' : `${total} options`}
        </span>
      </div>

      {/* Main Two-Column Classroom Layout (65% Wheel / 35% Control Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-[65fr_35fr] gap-8 items-start">
        {/* LEFT COLUMN (65%): Nervous Illustration + Protagonist Wheel & Primary Spin Action */}
        <section aria-label="Interactive wheel" className="flex flex-col items-center justify-center gap-6 py-2">
          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-6">
            {/* Nervous Character Illustration */}
            <div
              className={`w-36 sm:w-44 shrink-0 flex items-center justify-center self-center sm:self-end sm:pb-6 ${
                isSpinning ? 'is-nervous' : ''
              }`}
            >
              <img
                src="./images/stitch/wheel-1.png"
                alt="Waiting nervously for the wheel result"
                className="w-full h-auto object-contain block"
              />
            </div>

            {/* Wheel Stage */}
            <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center">
              {/* Fixed Top Pointer (#292524) */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none" aria-hidden="true">
                <svg width="44" height="48" viewBox="0 0 44 48" fill="none">
                  <path
                    d="M22 46L4 10C2.5 7 4.7 3 8 3H36C39.3 3 41.5 7 40 10L22 46Z"
                    fill="#292524"
                    stroke="#FDFBF7"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Circular Wheel SVG */}
              <svg
                viewBox="0 0 500 500"
                className="w-full h-full select-none"
                role="img"
                aria-label="Classroom participation wheel"
              >
                <circle cx="250" cy="250" r="244" fill="#F2EDE4" stroke="#E5DFD5" strokeWidth="4" />

                <g
                  style={{
                    transformOrigin: '250px 250px',
                    transform: `rotate(${rotation}deg)`,
                    transition: 'transform 4.2s cubic-bezier(0.12, 0.85, 0.18, 1)',
                    willChange: 'transform',
                  }}
                >
                  {total === 0 ? (
                    <>
                      <circle cx="250" cy="250" r="236" fill="#F2EDE4" stroke="#E5DFD5" strokeWidth="2" />
                      <text
                        x="250"
                        y="185"
                        textAnchor="middle"
                        fill="#57534E"
                        fontFamily='"Comic Neue", sans-serif'
                        fontSize="18"
                        fontWeight="700"
                      >
                        Add options to spin
                      </text>
                    </>
                  ) : total === 1 ? (
                    <>
                      <circle cx="250" cy="250" r="236" fill="#A62626" stroke="#FDFBF7" strokeWidth="2.5" />
                      <text
                        x="250"
                        y="130"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontFamily='"Comic Neue", sans-serif'
                        fontSize="20"
                        fontWeight="700"
                      >
                        {formatWheelLabel(options[0], 20)}
                      </text>
                    </>
                  ) : (
                    options.map((opt, i) => {
                      const startAngle = i * sliceAngle;
                      const endAngle = startAngle + sliceAngle;
                      const color = getSegmentColor(i, total);
                      const midAngle = startAngle + sliceAngle / 2;
                      return (
                        <g key={`${opt}-${i}`}>
                          <path
                            d={createWedgePath(250, 250, 236, startAngle, endAngle)}
                            fill={color.bg}
                            stroke="#FDFBF7"
                            strokeWidth="2.5"
                          />
                          <g transform={`rotate(${midAngle - 90} 250 250)`}>
                            <text
                              x="466"
                              y="250"
                              textAnchor="end"
                              dominantBaseline="central"
                              fill={color.text}
                              fontFamily='"Comic Neue", sans-serif'
                              fontSize={String(fontSize)}
                              fontWeight="700"
                            >
                              {formatWheelLabel(opt, maxChars)}
                            </text>
                          </g>
                        </g>
                      );
                    })
                  )}
                </g>

                {/* Center Hub */}
                <circle cx="250" cy="250" r="30" fill="#292524" stroke="#FDFBF7" strokeWidth="4" />
                <circle cx="250" cy="250" r="10" fill="#FDFBF7" />
              </svg>
            </div>
          </div>

          {/* Primary Pill Button: Spin Wheel */}
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning || total === 0}
            className="inline-flex items-center justify-center gap-2 px-10 py-4 rounded-full bg-light-primary text-light-on-primary font-label text-xl font-bold transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <span
              className={`material-symbols-outlined text-[24px] ${isSpinning ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              autorenew
            </span>
            <span>{isSpinning ? 'Spinning...' : 'Spin Wheel'}</span>
          </button>
        </section>

        {/* RIGHT COLUMN (35%): Control Panel (#F2EDE4 Card) */}
        <aside
          aria-label="Wheel control panel"
          className="bg-light-surface-container border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5"
        >
          {/* Section 1: Load Course */}
          <section className="flex flex-col gap-2.5">
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Load Course
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Pick a course to fill the wheel automatically.
            </p>
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5 pt-1">
              <label htmlFor="wheel-course-select" className="sr-only">
                Select course
              </label>
              <select
                id="wheel-course-select"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value as WheelCourseKey)}
                className="flex-1 px-4 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold focus:outline-none focus:border-light-secondary focus:ring-2 focus:ring-light-secondary-container"
              >
                {WHEEL_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleLoadCourse}
                disabled={isSpinning}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-sm font-bold transition-opacity hover:opacity-95 disabled:opacity-50 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  group_add
                </span>
                <span>Load Students</span>
              </button>
            </div>
          </section>

          <hr className="border-light-outline-variant" />

          {/* Section 2: Wheel Options */}
          <section className="flex flex-col gap-2.5">
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Wheel Options
            </h2>

            <label htmlFor="wheel-options-textarea" className="sr-only">
              List of names or options
            </label>
            <textarea
              id="wheel-options-textarea"
              rows={10}
              value={optionsText}
              disabled={isSpinning}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder="Type one name or option per line..."
              className="w-full px-4 py-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-base leading-relaxed resize-y focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-container disabled:opacity-70"
            />

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={handleClearList}
                disabled={isSpinning}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-on-primary font-label text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  delete_sweep
                </span>
                <span>Clear List</span>
              </button>
            </div>
          </section>
        </aside>
      </div>

      {/* Winner Popup Modal */}
      {winnerName &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wheel-winner-name"
            onClick={() => setWinnerName(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-light-on-surface/45 backdrop-blur-[2px] p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-inverse-surface text-light-on-primary rounded-xl p-8 flex flex-col items-center text-center gap-5 border border-light-outline shadow-2xl"
            >
              <div className="w-full max-w-[260px] rounded-lg overflow-hidden border border-light-outline bg-light-background p-1">
                <img
                  src="./images/stitch/wheel-2.jpg"
                  alt="Celebrating the selected student"
                  className="w-full aspect-[4/3] object-cover rounded-md block"
                />
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-sm font-bold text-light-inverse-primary uppercase tracking-wider">
                  Your Turn to Participate!
                </span>
                <h3
                  id="wheel-winner-name"
                  className="font-display text-3xl sm:text-4xl font-bold text-light-on-primary text-balance"
                >
                  {winnerName}
                </h3>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full pt-1">
                <button
                  type="button"
                  onClick={() => setWinnerName(null)}
                  className="px-6 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-sm font-bold transition-opacity hover:opacity-90"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleRemoveWinner}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-bold transition-opacity hover:opacity-95"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_remove
                  </span>
                  <span>Remove from Wheel</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
