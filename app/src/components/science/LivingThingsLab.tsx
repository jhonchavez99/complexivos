import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { NordicRibbonOverlay } from '../FestiveChrome';

type ModuleKey = 'kingdoms' | 'water' | 'impact' | 'equilibrium';

const UNIT3_TABS: { key: ModuleKey; label: string; badge: string; icon: string }[] = [
  { key: 'kingdoms', label: 'Five Kingdoms', badge: 'The Five Kingdoms', icon: 'pets' },
  { key: 'water', label: 'Water & Photosynthesis', badge: 'Water & Photosynthesis', icon: 'eco' },
  { key: 'impact', label: 'Water & Human Impact', badge: 'Water Sources & Human Impact', icon: 'water_drop' },
  { key: 'equilibrium', label: 'Sustainability & Project', badge: 'Equilibrium & Sustainability', icon: 'park' },
];

const KINGDOMS = [
  {
    id: 'monera',
    name: '1. Monera Kingdom',
    short: 'Monera',
    cell: 'Unicellular',
    nutrition: 'Heterotrophs',
    repro: 'Asexual (copies genetic material)',
    desc: 'Simple, unicellular organisms known as bacteria. They live on almost any surface on Earth with liquid and many perform vital, beneficial roles in ecosystems.',
    extra: 'Landscape Painted: Microscopic soil bacteria!',
    clipPath: 'circle(11% at 46% 68%)',
  },
  {
    id: 'fungi',
    name: '2. Fungi Kingdom',
    short: 'Fungi',
    cell: 'Unicellular & Multicellular',
    nutrition: 'Heterotrophs',
    repro: 'Asexual & sexual',
    desc: 'Includes unicellular yeasts and multicellular mushrooms. Their main feature is breaking down and decomposing other organisms.',
    extra: 'Landscape Painted: Forest mushrooms under the pines!',
    clipPath: 'circle(14% at 17% 63%)',
  },
  {
    id: 'animal',
    name: '3. Animal Kingdom',
    short: 'Animal',
    cell: 'Multicellular',
    nutrition: 'Heterotrophs (herbivores, carnivores, omnivores)',
    repro: 'Mostly sexual (some asexual)',
    desc: 'All are multicellular organisms that consume other living things to survive. Divided into vertebrates and invertebrates.',
    extra: 'Landscape Painted: Woodland animals, birds, and forest friends!',
    clipPath: 'polygon(22% 46%, 64% 46%, 64% 70%, 94% 70%, 94% 94%, 20% 94%)',
  },
  {
    id: 'protist',
    name: '4. Protist Kingdom',
    short: 'Protist',
    cell: 'Unicellular & Multicellular',
    nutrition: 'Autotrophs & heterotrophs',
    repro: 'Asexual & sexual',
    desc: 'Includes algae and protozoa. Some are unicellular producers while others move using flagella or amoeboid movement.',
    extra: 'Landscape Painted: Winter pond algae & protozoa!',
    clipPath: 'ellipse(22% 14% at 75% 60%)',
  },
  {
    id: 'plant',
    name: '5. Plant Kingdom',
    short: 'Plant',
    cell: 'Multicellular (cell wall & vacuoles)',
    nutrition: 'Autotrophs (main ecosystem producers)',
    repro: 'Mainly sexual',
    desc: 'Classified into flowering and non-flowering plants, and into non-vascular (no xylem) and vascular (with xylem) plants.',
    extra: 'Landscape Painted: Winter pine trees!',
    clipPath: 'polygon(0% 0%, 100% 0%, 100% 54%, 68% 54%, 68% 42%, 34% 42%, 34% 62%, 0% 62%)',
  },
];

const PHOTO_STEPS = [
  {
    title: '1. Roots',
    desc: 'Roots absorb water and minerals from the soil.',
    pos: { left: '31%', top: '80%' },
  },
  {
    title: '2. Xylem',
    desc: 'Water and minerals travel up the stem through the xylem.',
    pos: { left: '37%', top: '64%' },
  },
  {
    title: '3. Leaves, Stomata & Chlorophyll',
    desc: 'In the leaves, carbon dioxide enters through stomata and chlorophyll absorbs solar energy.',
    pos: { left: '34%', top: '47%' },
  },
  {
    title: '4. Glucose & Oxygen',
    desc: 'Light energy combines water, minerals, and carbon dioxide to produce glucose and release oxygen.',
    pos: { left: '22%', top: '20%' },
  },
  {
    title: '5. Phloem',
    desc: 'Phloem transports glucose to the rest of the plant for growth.',
    pos: { left: '26%', top: '56%' },
  },
];

const WATER_USES = [
  'As a habitat',
  'Dissolve & transport molecules',
  'Produce energy',
  'Move in the environment',
  'Perform body functions',
  'Absorb food',
];

const IMPACTS = [
  {
    id: 'deforestation',
    label: 'Deforestation',
    penalty: 18,
    desc: 'Cutting down forests reduces the soil’s ability to retain and filter rainwater.',
  },
  {
    id: 'mining',
    label: 'Mining',
    penalty: 20,
    desc: 'Can release toxic substances and heavy metals into rivers and groundwater.',
  },
  {
    id: 'urbanization',
    label: 'Urbanization',
    penalty: 15,
    desc: 'Concrete prevents rainwater from soaking underground and increases wastewater.',
  },
  {
    id: 'runoff',
    label: 'Agricultural runoff',
    penalty: 18,
    desc: 'Washes fertilizers and pesticides from farms into nearby lakes and rivers.',
  },
  {
    id: 'pollution',
    label: 'Water pollution & littering',
    penalty: 20,
    desc: 'Trash and waste directly contaminate the freshwater that living things need.',
  },
  {
    id: 'groundwater',
    label: 'Overuse of groundwater',
    penalty: 15,
    desc: 'Pumping too much groundwater drains underground reserves faster than rain refills them.',
  },
];

const CONTENT_REVIEW_ITEMS = [
  { title: 'Plant (Plant Kingdom)', info: 'Multicellular · Autotroph · Sexual reproduction (vascular & non-vascular).' },
  { title: 'Cheetah (Animal Kingdom)', info: 'Multicellular · Heterotroph (carnivore) · Sexual reproduction · Vertebrate.' },
  { title: 'Protozoan (Protist Kingdom)', info: 'Unicellular · Heterotroph or Autotroph · Asexual / Sexual reproduction.' },
  { title: 'Fungi (Fungi Kingdom)', info: 'Unicellular (yeast) or Multicellular (mushrooms) · Heterotroph (decomposer) · Asexual & Sexual.' },
  { title: 'Bacteria (Monera Kingdom)', info: 'Unicellular · Heterotroph · Asexual reproduction.' },
];

export function LivingThingsLab() {
  const [activeTab, setActiveTab] = useState<ModuleKey>('kingdoms');
  const [reviewOpen, setReviewOpen] = useState(false);

  // Module 1: Five Kingdoms
  const [activeKingdom, setActiveKingdom] = useState(0);
  const [paintedKingdoms, setPaintedKingdoms] = useState<number[]>([0]);

  // Module 2: Photosynthesis
  const [photoStepIdx, setPhotoStepIdx] = useState(0);

  // Module 3: Water Impact Simulator
  const [activeImpacts, setActiveImpacts] = useState<string[]>([]);
  const [selectedImpactId, setSelectedImpactId] = useState<string | null>(null);

  // Module 4: Map Before vs After
  const [mapMode, setMapMode] = useState<'before' | 'after'>('after');

  const currentTabMeta = UNIT3_TABS.find((t) => t.key === activeTab)!;
  const kingdom = KINGDOMS[activeKingdom];

  const handleSelectKingdom = (idx: number) => {
    setActiveKingdom(idx);
    setPaintedKingdoms((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const handleToggleImpact = (id: string) => {
    setSelectedImpactId(id);
    setActiveImpacts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const riverHealth = Math.max(
    0,
    100 -
      activeImpacts.reduce((sum, id) => {
        const found = IMPACTS.find((x) => x.id === id);
        return sum + (found ? found.penalty : 0);
      }, 0)
  );

  const selectedImpact = selectedImpactId ? IMPACTS.find((x) => x.id === selectedImpactId) : null;
  const photoStep = PHOTO_STEPS[photoStepIdx];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-light-on-surface">
            Unit 3 · Living Things, Water &amp; Environment
          </h2>
          <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
            Explore the Five Kingdoms, step through the photosynthesis lab, simulate water impact, and build a sustainable map.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReviewOpen(true)}
          className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors shrink-0 self-start sm:self-auto"
        >
          <NordicRibbonOverlay compact />
          <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
            quiz
          </span>
          <span className="relative z-10">Content Review</span>
        </button>
      </div>

      {/* Module Selector */}
      <section aria-label="Unit 3 Modules" className="saas-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-label text-sm font-bold text-light-on-surface-variant">
            Interactive Modules · Term 2 CLIL
          </h3>
          <span className="px-3 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-xs font-bold">
            {currentTabMeta.badge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Unit 3 Modules">
          {UNIT3_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`group relative overflow-hidden inline-flex items-center gap-1.5 px-4 pr-8 py-2 rounded-full border font-label text-sm font-bold transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary'
                }`}
              >
                <NordicRibbonOverlay compact />
                <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                  {tab.icon}
                </span>
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MODULE 1: FIVE KINGDOMS */}
      {activeTab === 'kingdoms' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 saas-card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
                Painted: {paintedKingdoms.length} / 5 Kingdoms
              </span>
              <button
                type="button"
                onClick={() => {
                  setPaintedKingdoms([0]);
                  setActiveKingdom(0);
                }}
                className="px-3 py-1 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface font-label text-xs font-bold"
              >
                Reset Landscape
              </button>
            </div>

            <div className="relative rounded-lg border border-light-outline-variant bg-light-surface-container-low overflow-hidden">
              <img
                src="./images/stitch/science-u3-1.jpg"
                alt="Winter habitat showing the Five Kingdoms"
                className="w-full h-auto block select-none"
                style={{ filter: 'grayscale(100%) opacity(0.85)' }}
              />
              {KINGDOMS.map((k, idx) => (
                <img
                  key={k.id}
                  src="./images/stitch/science-u3-1.jpg"
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-300 ${
                    paintedKingdoms.includes(idx) ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ clipPath: k.clipPath }}
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {KINGDOMS.map((k, idx) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => handleSelectKingdom(idx)}
                  className={`px-3 py-1.5 rounded-full border font-label text-xs font-bold transition-colors ${
                    idx === activeKingdom
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : paintedKingdoms.includes(idx)
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {k.short}
                </button>
              ))}
            </div>

            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
              <span className="font-label text-xs font-bold text-light-secondary">
                Investigate · Stage 1
              </span>
              <p className="font-body text-sm text-light-on-surface-variant">
                Create a local map marking natural, industrial, agricultural, and urban zones, and observe living organisms with magnifying glasses or microscopes.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-6 saas-card p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold">
                Kingdom {activeKingdom + 1} of 5
              </span>
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                {kingdom.cell}
              </span>
            </div>
            <h3 className="font-headline text-2xl font-bold text-light-on-surface">{kingdom.name}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3">
                <span className="font-label text-xs font-bold text-light-primary">Nutrition</span>
                <p className="font-body text-sm text-light-on-surface">{kingdom.nutrition}</p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3">
                <span className="font-label text-xs font-bold text-light-primary">Reproduction</span>
                <p className="font-body text-sm text-light-on-surface">{kingdom.repro}</p>
              </div>
            </div>
            <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
              {kingdom.desc}
            </p>
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4">
              <p className="font-body text-sm font-bold text-light-on-surface">{kingdom.extra}</p>
            </div>
          </aside>
        </section>
      )}

      {/* MODULE 2: WATER & PHOTOSYNTHESIS */}
      {activeTab === 'water' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 saas-card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-headline text-base font-bold text-light-on-surface">
                Winter Pine Tree Photosynthesis Lab
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPhotoStepIdx((i) => (i - 1 + PHOTO_STEPS.length) % PHOTO_STEPS.length)}
                  aria-label="Previous Phase"
                  className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="px-3 py-1 rounded-full bg-light-surface-container font-label text-xs font-bold text-light-on-surface tabular-nums">
                  {photoStepIdx + 1} / 5
                </span>
                <button
                  type="button"
                  onClick={() => setPhotoStepIdx((i) => (i + 1) % PHOTO_STEPS.length)}
                  aria-label="Next Phase"
                  className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary flex items-center justify-center transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="comic-card relative rounded-lg border border-light-outline-variant bg-light-surface-container-low overflow-hidden">
              <img
                src="./images/stitch/science-u3-2.jpg"
                alt="Watering a winter pine tree in sunlight"
                className="comic-card-art w-full h-auto block select-none"
              />
              {PHOTO_STEPS.map((step, i) => {
                const active = i === photoStepIdx;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setPhotoStepIdx(i)}
                    aria-label={step.title}
                    style={step.pos}
                    className={`photo-node absolute w-7 h-7 rounded-full border-2 border-light-surface-container-lowest font-label text-xs font-bold flex items-center justify-center shadow ${
                      active
                        ? 'bg-light-primary text-light-on-primary scale-110'
                        : 'bg-light-surface-container-lowest text-light-on-surface opacity-85'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {WATER_USES.map((use) => (
                <span
                  key={use}
                  className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-xs font-bold text-light-on-surface"
                >
                  {use}
                </span>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 comic-card saas-card p-6 flex flex-col gap-4">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <img
                src="./images/stitch/science-u3-2.jpg"
                alt="Pine tree photosynthesis diagram"
                className="comic-card-art w-full h-44 object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
                Phase {photoStepIdx + 1} of 5
              </span>
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                Use arrows to step
              </span>
            </div>
            <h3 className="font-headline text-2xl font-bold text-light-on-surface">{photoStep.title}</h3>
            <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
              {photoStep.desc}
            </p>
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
              <span className="font-label text-xs font-bold text-light-secondary">
                Investigate · Stage 2 (Water Diary)
              </span>
              <p className="font-body text-sm text-light-on-surface-variant">
                Identify how organisms on your local map use water and keep a daily water diary of your personal water use.
              </p>
            </div>
          </aside>
        </section>
      )}

      {/* MODULE 3: WATER SOURCES & HUMAN IMPACT */}
      {activeTab === 'impact' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 saas-card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-headline text-xl font-bold text-light-on-surface">
                Water Sources &amp; Human Impact Simulator
              </h3>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold tabular-nums">
                River Health: {riverHealth}%
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-150 ${
                  riverHealth >= 65 ? 'bg-light-secondary' : 'bg-light-primary'
                }`}
                style={{ width: `${riverHealth}%` }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                Toggle negative environmental impacts to see how they affect freshwater:
              </span>
              <div className="flex flex-wrap gap-2">
                {IMPACTS.map((imp) => {
                  const on = activeImpacts.includes(imp.id);
                  return (
                    <button
                      key={imp.id}
                      type="button"
                      onClick={() => handleToggleImpact(imp.id)}
                      className={`px-3 py-1.5 rounded-full border font-label text-xs font-bold transition-colors ${
                        on
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {imp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
                <span className="font-label text-xs font-bold text-light-primary">Rivers &amp; Lakes</span>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Main source of drinking water; dams create reservoirs for water and electricity but alter habitats.
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
                <span className="font-label text-xs font-bold text-light-primary">Groundwater</span>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Limited underground freshwater; overusing it depletes future reserves.
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
                <span className="font-label text-xs font-bold text-light-primary">Treatment Plant</span>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Cleans city wastewater before it is released back into rivers.
                </p>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 saas-card p-6 flex flex-col gap-4">
            <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold self-start">
              Impact Details
            </span>
            <h3 className="font-headline text-2xl font-bold text-light-on-surface">
              {selectedImpact ? selectedImpact.label : 'Limited Freshwater'}
            </h3>
            <p className="font-body text-base text-light-on-surface-variant leading-relaxed">
              {selectedImpact
                ? selectedImpact.desc
                : 'Freshwater is limited and hard to decontaminate. Click any impact factor on the left to simulate how it affects the river.'}
            </p>
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 space-y-1">
              <span className="font-label text-xs font-bold text-light-secondary">Investigate · Stage 3</span>
              <p className="font-body text-sm text-light-on-surface-variant">
                Investigate where your daily tap water comes from and where local wastewater goes, then add both to your map.
              </p>
            </div>
          </aside>
        </section>
      )}

      {/* MODULE 4: SUSTAINABILITY & FINAL PROJECT */}
      {activeTab === 'equilibrium' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 saas-card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-headline text-xl font-bold text-light-on-surface">
                Ecological Equilibrium &amp; Sustainability
              </h3>
              <div className="inline-flex rounded-full border border-light-outline-variant bg-light-surface-container-low p-1 gap-1">
                {(['before', 'after'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMapMode(m)}
                    className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                      mapMode === m
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    {m === 'before' ? 'Initial Map' : 'Sustainable Map'}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`rounded-lg border border-light-outline-variant p-4 flex flex-col gap-1 ${
                mapMode === 'before' ? 'bg-light-error-container' : 'bg-light-secondary-container'
              }`}
            >
              <span
                className={`font-headline text-base font-bold ${
                  mapMode === 'before' ? 'text-light-on-error-container' : 'text-light-on-secondary-container'
                }`}
              >
                {mapMode === 'before'
                  ? 'Initial Map (Before Improvements)'
                  : 'Redesigned Sustainable Map (Stage 4 & Finale)'}
              </span>
              <p
                className={`font-body text-sm ${
                  mapMode === 'before' ? 'text-light-on-error-container' : 'text-light-on-secondary-container'
                }`}
              >
                {mapMode === 'before'
                  ? 'Urban and industrial zones without wastewater treatment, deforestation near the river, and habitat loss.'
                  : 'Includes national parks, rainwater harvesting, wastewater treatment, recycling, and local bioindicator monitoring.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="comic-card rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex flex-col">
                <img
                  src="./images/stitch/science-u3-3.jpg"
                  alt="Students planting a pine sapling"
                  className="comic-card-art w-full h-36 object-cover"
                />
                <div className="p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-primary">Sustainable Use</span>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Responsibly manage forests, mountains, and water to protect future generations.
                  </p>
                </div>
              </div>

              <div className="comic-card rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex flex-col">
                <img
                  src="./images/stitch/science-u3-4.jpg"
                  alt="Observing wildlife in a protected nature park"
                  className="comic-card-art w-full h-36 object-cover"
                />
                <div className="p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-primary">
                    Biodiversity Protection
                  </span>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Support national parks and nature reserves to keep wildlife habitats safe.
                  </p>
                </div>
              </div>

              <div className="comic-card rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex flex-col">
                <img
                  src="./images/stitch/science-u3-5.jpg"
                  alt="Collecting rainwater and sorting recycling"
                  className="comic-card-art w-full h-36 object-cover"
                />
                <div className="p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-primary">
                    Conservation Practices
                  </span>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Proper land management, rainwater harvesting, water treatment, and recycling.
                  </p>
                </div>
              </div>

              <div className="comic-card rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex flex-col">
                <img
                  src="./images/stitch/science-u3-bioindicators.jpg"
                  alt="Inspecting fish and frogs in a clean stream"
                  className="comic-card-art w-full h-36 object-cover"
                />
                <div className="p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-primary">Bioindicators</span>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Observe local organisms that alert us to imbalances in the ecosystem.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 saas-card p-6 flex flex-col gap-4">
            <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold self-start">
              Investigate · Finale
            </span>
            <h3 className="font-headline text-xl font-bold text-light-on-surface">
              Final Project &amp; Class Vote
            </h3>
            <p className="font-body text-sm text-light-on-surface-variant">
              Compare your initial map with your redesigned sustainable map, present your proposals using persuasive language, and vote for the most sustainable idea.
            </p>
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1">
              <span className="font-label text-xs font-bold text-light-secondary">
                Interacting with Nature
              </span>
              <p className="font-body text-sm text-light-on-surface">
                Describe scenes of people caring for the environment: responsible greenhouse farming and beach cleanups.
              </p>
            </div>
          </aside>
        </section>
      )}

      {/* Content Review Drawer */}
      {reviewOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Content Review"
            onClick={() => setReviewOpen(false)}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-end bg-light-on-surface/35 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-xs font-bold text-light-primary">
                    Unit 3 · Key Vocabulary
                  </span>
                  <h3 className="font-headline text-xl font-bold text-light-on-surface">Content Review</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewOpen(false)}
                  aria-label="Close Content Review"
                  className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant">
                Click each organism to review its classification using: asexual, sexual, autotroph, heterotroph, multicellular, unicellular.
              </p>
              <div className="flex flex-col gap-2">
                {CONTENT_REVIEW_ITEMS.map((item, idx) => (
                  <details
                    key={item.title}
                    className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3"
                    open={idx === 0}
                  >
                    <summary className="font-label text-sm font-bold text-light-on-surface cursor-pointer">
                      {item.title}
                    </summary>
                    <p className="font-body text-sm text-light-on-surface-variant pt-1">{item.info}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
