import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { NordicRibbonOverlay } from '../FestiveChrome';

type SystemKey = 'digestive' | 'circulatory' | 'respiratory' | 'excretory';

interface OrganDetail {
  title: string;
  eyebrow: string;
  image: string;
  body: string;
}

interface DigestiveStep extends OrganDetail {
  id: string;
  num: number;
}

interface QAItem {
  q: string;
  a: string;
}

const SYSTEM_TABS: { key: SystemKey; label: string; badge: string; icon: string; overview: string }[] = [
  {
    key: 'digestive',
    label: 'Digestive',
    badge: 'Digestive System',
    icon: 'bakery_dining',
    overview:
      'Breaks down the food we take in and works with other systems to extract the nutrients and expel undigested waste. Digestion begins in our mouth as soon as we start eating.',
  },
  {
    key: 'circulatory',
    label: 'Circulatory',
    badge: 'Circulatory System',
    icon: 'favorite',
    overview:
      'Delivers nutrients and oxygen to all the cells and tissues in the body. It has three main parts: the blood, the blood vessels, and the heart.',
  },
  {
    key: 'respiratory',
    label: 'Respiratory',
    badge: 'Respiratory System',
    icon: 'air',
    overview:
      "The body's gas exchange center. It brings oxygen into the body and lets carbon dioxide out. Closely connected to the excretory system, which eliminates waste and keeps us cool.",
  },
  {
    key: 'excretory',
    label: 'Excretory',
    badge: 'Excretory System',
    icon: 'water_drop',
    overview: 'As our body uses energy, it produces toxins that need to be removed.',
  },
];

const DIGESTIVE_STEPS: DigestiveStep[] = [
  {
    id: 'mouth',
    num: 1,
    eyebrow: 'Step 1 of 5',
    title: 'Mouth',
    image: './images/stitch/science-u2-1.jpg',
    body: 'Saliva production begins when we smell food. Teeth crush food as we chew. Food is shaped into a ball by the tongue.',
  },
  {
    id: 'esophagus',
    num: 2,
    eyebrow: 'Step 2 of 5',
    title: 'Esophagus',
    image: './images/stitch/science-u2-2.jpg',
    body: 'Food is passed into the esophagus when we swallow. The epiglottis stops food going down the windpipe. Muscles contract to send the food down to the stomach.',
  },
  {
    id: 'stomach',
    num: 3,
    eyebrow: 'Step 3 of 5',
    title: 'Stomach',
    image: './images/stitch/science-u2-3.jpg',
    body: 'Made of strong muscles. Food is broken down into small pieces here. Gastric juices mix with the food.',
  },
  {
    id: 'small_intestine',
    num: 4,
    eyebrow: 'Step 4 of 5',
    title: 'Small Intestine',
    image: './images/stitch/science-u2-4.jpg',
    body: 'When it is liquid, food is passed here. It is mixed with bile from the liver and pancreatic fluid from the pancreas. Breaks the mixture down into different types of nutrients. Absorption occurs, and nutrients are passed into the blood.',
  },
  {
    id: 'large_intestine',
    num: 5,
    eyebrow: 'Step 5 of 5',
    title: 'Large Intestine',
    image: './images/stitch/science-u2-5.jpg',
    body: 'Undigested waste continues through here. Water reabsorption into the blood occurs. Solid waste passes through the rectum and leaves our body through the anus.',
  },
];

const SYSTEM_ORGANS: Record<Exclude<SystemKey, 'digestive'>, Record<string, OrganDetail>> = {
  circulatory: {
    heart_main: {
      title: 'Heart',
      eyebrow: 'Main Pump',
      image: './images/stitch/science-u2-6.jpg',
      body: 'A muscular organ with four chambers that pumps blood around the body.',
    },
    circ_lungs: {
      title: 'Lungs (Gas Exchange)',
      eyebrow: 'Pulmonary Loop',
      image: './images/stitch/science-u2-lungs.jpg',
      body: 'Blood flows from the heart to the lungs to expel carbon dioxide and pick up fresh oxygen.',
    },
    circ_intestine: {
      title: 'Small Intestine Pickup',
      eyebrow: 'Systemic Loop',
      image: './images/stitch/science-u2-4.jpg',
      body: 'Oxygenated blood flows past the small intestine to pick up absorbed nutrients and deliver them to cells.',
    },
  },
  respiratory: {
    lungs: {
      title: 'Lungs',
      eyebrow: 'Gas Exchange Center',
      image: './images/stitch/science-u2-lungs.jpg',
      body: 'Two spongy organs shaped like upside-down trees that inflate with oxygen and deflate to push out carbon dioxide.',
    },
    trachea: {
      title: 'Trachea',
      eyebrow: 'Airway',
      image: './images/stitch/science-u2-7.jpg',
      body: 'The windpipe that carries air between your nose/mouth and your lungs.',
    },
    bronchi: {
      title: 'Bronchi',
      eyebrow: 'Main Branches',
      image: './images/stitch/science-u2-bronchi.jpg',
      body: 'Two main tubes that branch off from the trachea into the left and right lungs.',
    },
    bronchioles: {
      title: 'Bronchioles',
      eyebrow: 'Tiny Airways',
      image: './images/stitch/science-u2-bronchioles.jpg',
      body: 'Smaller branching tubes inside the lungs that lead directly to tiny air sacs called alveoli.',
    },
    diaphragm: {
      title: 'Diaphragm',
      eyebrow: 'Breathing Muscle',
      image: './images/stitch/science-u2-diaphragm.jpg',
      body: 'A large dome-shaped muscle under the lungs. It contracts and lowers when you inhale, and relaxes and rises when you exhale.',
    },
  },
  excretory: {
    kidneys: {
      title: 'Kidneys',
      eyebrow: 'Urinary Filter',
      image: './images/stitch/science-u2-kidneys.jpg',
      body: 'Blood passes through the renal arteries into the kidneys, where it is filtered to produce urine (waste mixed with water).',
    },
    ureters: {
      title: 'Ureters',
      eyebrow: 'Transport Tubes',
      image: './images/stitch/science-u2-ureters.jpg',
      body: 'Two thin tubes that carry urine from the kidneys down to the bladder.',
    },
    bladder: {
      title: 'Bladder',
      eyebrow: 'Storage Organ',
      image: './images/stitch/science-u2-bladder.jpg',
      body: 'A muscular sac that stores urine until it is ready to leave the body.',
    },
    urethra: {
      title: 'Urethra',
      eyebrow: 'Exit Path',
      image: './images/stitch/science-u2-urethra.jpg',
      body: 'The tube through which urine exits the body.',
    },
    sweat_gland: {
      title: 'Skin & Sweat Glands',
      eyebrow: 'Cooling System',
      image: './images/stitch/science-u2-sweat.jpg',
      body: 'Sweat glands in the skin excrete sweat (a mixture of water and salts) through pores. As sweat evaporates, it cools our body down.',
    },
  },
};

const MINI_QUESTIONS: Record<SystemKey, QAItem[]> = {
  digestive: [
    { q: 'Why is saliva necessary?', a: 'Saliva moistens food so it is easy to swallow and starts breaking down starches right in your mouth.' },
    { q: 'What do gastric juices do?', a: 'Gastric juices are strong digestive liquids in the stomach that mix with food to break it down into tiny pieces.' },
    { q: 'Which organ stores bile?', a: 'The gallbladder stores bile produced by the liver until it is needed in the small intestine.' },
  ],
  circulatory: [
    { q: 'Why do you hear two sounds when listening to your heart?', a: 'The two "lub-dub" sounds are made by the heart valves snapping shut to keep blood flowing in one direction.' },
  ],
  respiratory: [
    { q: 'How many alveoli are in each lung?', a: 'There are more than 300 million tiny alveoli in each lung, giving plenty of space for gas exchange!' },
  ],
  excretory: [
    { q: 'Where does urine travel next and where is it stored?', a: 'Urine travels from the kidneys down the ureters and is stored in the bladder before exiting through the urethra.' },
    { q: 'Why is it important to drink lots of water?', a: 'Water helps your kidneys filter toxins smoothly and replaces water lost through urine and sweat.' },
  ],
};

const REFLECT_QUESTIONS: Record<SystemKey, QAItem[]> = {
  digestive: [
    { q: 'What is the role of bacteria in digestion?', a: 'Helpful bacteria in our large intestine help break down remaining food and produce important vitamins like Vitamin K.' },
    { q: 'Why should we chew our food well before swallowing?', a: 'Chewing breaks food into smaller pieces so saliva and gastric juices can digest it faster and more easily.' },
  ],
  circulatory: [
    { q: 'How do doctors check heart health with an ECG, and what is a heart transplant?', a: 'An ECG records the heart’s electrical beats. When a heart is too damaged, a transplant replaces it with a healthy donor heart.' },
    { q: 'Why does your heart beat faster when you run?', a: 'Your muscles need extra oxygen and nutrients, so your heart pumps faster to deliver them quickly.' },
  ],
  respiratory: [
    { q: 'What are hiccups?', a: 'Hiccups happen when your diaphragm suddenly contracts involuntarily, pulling air in quickly and making your vocal cords snap shut.' },
    { q: 'Which part of the nervous system controls breathing?', a: 'The brainstem automatically controls your breathing rate—even while you sleep!' },
  ],
  excretory: [
    { q: 'How do the urinary system and skin work together?', a: 'Both remove liquid waste and salts from your body while helping regulate your water balance and temperature.' },
  ],
};

const CIRCULATORY_SUBVIEWS = {
  heart: {
    desc: 'Click a sub-view to inspect the Heart, Blood Vessels, or Blood:',
    items: [
      { label: 'Atrium', info: 'Upper chambers that receive blood coming into the heart.' },
      { label: 'Ventricle', info: 'Lower muscular chambers that pump blood out to the lungs and body.' },
      { label: 'Valve', info: 'One-way flaps that keep blood from flowing backward (making the "lub-dub" sound).' },
    ],
  },
  vessels: {
    desc: 'Three types of vessels carry blood in a continuous loop:',
    items: [
      { label: 'Arteries', info: 'Carry blood with oxygen away from the heart.' },
      { label: 'Capillaries', info: 'Connect arteries and veins and allow gas & nutrient exchange.' },
      { label: 'Veins', info: 'Carry blood with carbon dioxide back to the heart.' },
    ],
  },
  blood: {
    desc: 'Red liquid transporting oxygen, carbon dioxide, and nutrients:',
    items: [
      { label: 'Red Blood Cell', info: 'Carries oxygen from the lungs to all body cells.' },
      { label: 'White Blood Cell', info: 'Fights germs and protects the body.' },
      { label: 'Platelet', info: 'Helps blood clot to stop bleeding.' },
      { label: 'Plasma', info: 'Liquid part that carries nutrients and waste.' },
    ],
  },
} as const;

export function HumanBodyLab() {
  const [activeSystem, setActiveSystem] = useState<SystemKey>('digestive');
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [reflectOpen, setReflectOpen] = useState(false);

  // Per-system state
  const [digestivePlaying, setDigestivePlaying] = useState(true);
  const [digestiveStepIdx, setDigestiveStepIdx] = useState(0);
  const [selectedOrganKey, setSelectedOrganKey] = useState<string>('heart_main');
  const [circLoop, setCircLoop] = useState<'pulmonary' | 'systemic'>('pulmonary');
  const [circSubView, setCircSubView] = useState<'heart' | 'vessels' | 'blood'>('heart');
  const [respMode, setRespMode] = useState<'inhalation' | 'exhalation'>('inhalation');
  const [respZoomAlveoli, setRespZoomAlveoli] = useState(false);
  const [excretoryMode, setExcretoryMode] = useState<'urinary' | 'skin'>('urinary');
  const [activeMiniQ, setActiveMiniQ] = useState<QAItem | null>(null);

  // SVG animation refs
  const digTrackRef = useRef<SVGPathElement | null>(null);
  const foodParticleRef = useRef<SVGGElement | null>(null);
  const digProgressRef = useRef(0);
  const digStepRef = useRef(0);
  const digPlayingRef = useRef(true);

  const pulmBlueRef = useRef<SVGPathElement | null>(null);
  const pulmRedRef = useRef<SVGPathElement | null>(null);
  const systBlueRef = useRef<SVGPathElement | null>(null);
  const systRedRef = useRef<SVGPathElement | null>(null);
  const bloodP1Ref = useRef<SVGCircleElement | null>(null);
  const bloodP2Ref = useRef<SVGCircleElement | null>(null);

  const respLeftRef = useRef<SVGPathElement | null>(null);
  const respRightRef = useRef<SVGPathElement | null>(null);
  const respGas1Ref = useRef<SVGCircleElement | null>(null);
  const respGas2Ref = useRef<SVGCircleElement | null>(null);

  const ureterLeftRef = useRef<SVGPathElement | null>(null);
  const ureterRightRef = useRef<SVGPathElement | null>(null);
  const urineDrop1Ref = useRef<SVGCircleElement | null>(null);
  const urineDrop2Ref = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    digPlayingRef.current = digestivePlaying;
  }, [digestivePlaying]);

  useEffect(() => {
    digStepRef.current = digestiveStepIdx;
  }, [digestiveStepIdx]);

  // Continuous particle animation frame across active SVG pathway
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let animT = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      animT = (animT + dt * 0.35) % 1;

      if (activeSystem === 'digestive' && digTrackRef.current && foodParticleRef.current) {
        if (digPlayingRef.current) {
          digProgressRef.current = (digProgressRef.current + dt * 0.08) % 1;
          const autoStep = Math.min(4, Math.floor(digProgressRef.current * 5));
          if (autoStep !== digStepRef.current) {
            digStepRef.current = autoStep;
            setDigestiveStepIdx(autoStep);
            setActiveMiniQ(null);
          }
        }
        const len = digTrackRef.current.getTotalLength();
        if (len > 0) {
          const pt = digTrackRef.current.getPointAtLength(digProgressRef.current * len);
          foodParticleRef.current.setAttribute('transform', `translate(${pt.x - 180}, ${pt.y - 44})`);
        }
      }

      if (activeSystem === 'circulatory' && bloodP1Ref.current && bloodP2Ref.current) {
        const bluePath = circLoop === 'pulmonary' ? pulmBlueRef.current : systBlueRef.current;
        const redPath = circLoop === 'pulmonary' ? pulmRedRef.current : systRedRef.current;
        if (bluePath && redPath) {
          const pt1 = bluePath.getPointAtLength(animT * bluePath.getTotalLength());
          const pt2 = redPath.getPointAtLength(animT * redPath.getTotalLength());
          bloodP1Ref.current.setAttribute('cx', String(pt1.x));
          bloodP1Ref.current.setAttribute('cy', String(pt1.y));
          bloodP2Ref.current.setAttribute('cx', String(pt2.x));
          bloodP2Ref.current.setAttribute('cy', String(pt2.y));
        }
      }

      if (
        activeSystem === 'respiratory' &&
        respLeftRef.current &&
        respRightRef.current &&
        respGas1Ref.current &&
        respGas2Ref.current
      ) {
        const t = respMode === 'inhalation' ? animT : 1 - animT;
        const pt1 = respLeftRef.current.getPointAtLength(t * respLeftRef.current.getTotalLength());
        const pt2 = respRightRef.current.getPointAtLength(((t + 0.5) % 1) * respRightRef.current.getTotalLength());
        respGas1Ref.current.setAttribute('cx', String(pt1.x));
        respGas1Ref.current.setAttribute('cy', String(pt1.y));
        respGas2Ref.current.setAttribute('cx', String(pt2.x));
        respGas2Ref.current.setAttribute('cy', String(pt2.y));
      }

      if (
        activeSystem === 'excretory' &&
        excretoryMode === 'urinary' &&
        ureterLeftRef.current &&
        ureterRightRef.current &&
        urineDrop1Ref.current &&
        urineDrop2Ref.current
      ) {
        const pt1 = ureterLeftRef.current.getPointAtLength(animT * ureterLeftRef.current.getTotalLength());
        const pt2 = ureterRightRef.current.getPointAtLength(((animT + 0.4) % 1) * ureterRightRef.current.getTotalLength());
        urineDrop1Ref.current.setAttribute('cx', String(pt1.x));
        urineDrop1Ref.current.setAttribute('cy', String(pt1.y));
        urineDrop2Ref.current.setAttribute('cx', String(pt2.x));
        urineDrop2Ref.current.setAttribute('cy', String(pt2.y));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeSystem, circLoop, respMode, excretoryMode]);

  const currentSysMeta = SYSTEM_TABS.find((t) => t.key === activeSystem)!;

  const handleSelectSystem = (next: SystemKey) => {
    setActiveSystem(next);
    setActiveMiniQ(null);
    if (next === 'circulatory') setSelectedOrganKey('heart_main');
    if (next === 'respiratory') setSelectedOrganKey('lungs');
    if (next === 'excretory') setSelectedOrganKey(excretoryMode === 'urinary' ? 'kidneys' : 'sweat_gland');
  };

  const handleHotspotClick = (organKey: string) => {
    setActiveMiniQ(null);
    if (activeSystem === 'digestive') {
      const idx = DIGESTIVE_STEPS.findIndex((s) => s.id === organKey);
      if (idx >= 0) {
        setDigestivePlaying(false);
        digProgressRef.current = idx / 4;
        setDigestiveStepIdx(idx);
      }
      return;
    }
    setSelectedOrganKey(organKey);
  };

  const activeOrganDetail: OrganDetail =
    activeSystem === 'digestive'
      ? DIGESTIVE_STEPS[digestiveStepIdx]
      : SYSTEM_ORGANS[activeSystem][selectedOrganKey] || Object.values(SYSTEM_ORGANS[activeSystem])[0];

  const miniQs = MINI_QUESTIONS[activeSystem];
  const reflectQs = REFLECT_QUESTIONS[activeSystem];

  return (
    <div className="space-y-6">
      {/* Lab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-light-on-surface">
            Human Body Systems · Interactive Lab
          </h2>
          <p className="font-body text-sm sm:text-base text-light-on-surface-variant">
            Click any organ to inspect its role, watch the animated pathway, or switch systems below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReflectOpen(true)}
          className="group gift-btn relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 pr-9 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-sm font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors shrink-0 self-start sm:self-auto"
        >
          <NordicRibbonOverlay compact />
          <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
            psychology_alt
          </span>
          <span className="relative z-10">Check &amp; Reflect</span>
        </button>
      </div>

      {/* System Tabs */}
      <section aria-label="Human Body Systems" className="saas-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-label text-sm font-bold text-light-on-surface-variant">
            Select a Human Body System
          </h3>
          <span className="px-3 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-xs font-bold">
            {currentSysMeta.badge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Body Systems">
          {SYSTEM_TABS.map((sys) => {
            const active = activeSystem === sys.key;
            return (
              <button
                key={sys.key}
                type="button"
                onClick={() => handleSelectSystem(sys.key)}
                className={`group relative overflow-hidden inline-flex items-center gap-1.5 px-4 pr-8 py-2 rounded-full border font-label text-sm font-bold transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary'
                }`}
              >
                <NordicRibbonOverlay compact />
                <span className="material-symbols-outlined relative z-10 text-[18px]" aria-hidden="true">
                  {sys.icon}
                </span>
                <span className="relative z-10">{sys.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Animated Stage */}
        <div className="lg:col-span-7 saas-card p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setOverviewOpen((v) => !v)}
              aria-expanded={overviewOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-xs font-bold hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                info
              </span>
              <span>System Overview</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {activeSystem === 'digestive' && (
                <button
                  type="button"
                  onClick={() => setDigestivePlaying((p) => !p)}
                  className="group relative overflow-hidden inline-flex items-center gap-1.5 px-4 pr-8 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
                >
                  <NordicRibbonOverlay compact />
                  <span className="material-symbols-outlined relative z-10 text-sm" aria-hidden="true">
                    {digestivePlaying ? 'pause' : 'play_arrow'}
                  </span>
                  <span className="relative z-10">
                    {digestivePlaying ? 'Pause Pathway' : 'Play Pathway'}
                  </span>
                </button>
              )}

              {activeSystem === 'circulatory' && (
                <div className="inline-flex rounded-full border border-light-outline-variant bg-light-surface-container-low p-1 gap-1">
                  {(['pulmonary', 'systemic'] as const).map((loop) => (
                    <button
                      key={loop}
                      type="button"
                      onClick={() => {
                        setCircLoop(loop);
                        setSelectedOrganKey(loop === 'pulmonary' ? 'circ_lungs' : 'circ_intestine');
                        setActiveMiniQ(null);
                      }}
                      className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                        circLoop === loop
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {loop === 'pulmonary' ? 'Pulmonary Loop' : 'Systemic Loop'}
                    </button>
                  ))}
                </div>
              )}

              {activeSystem === 'respiratory' && (
                <>
                  <button
                    type="button"
                    onClick={() => setRespMode((m) => (m === 'inhalation' ? 'exhalation' : 'inhalation'))}
                    className="px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs font-bold flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      air
                    </span>
                    <span>
                      {respMode === 'inhalation' ? 'Inhalation (O₂ In)' : 'Exhalation (CO₂ Out)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRespZoomAlveoli((z) => !z)}
                    className={`px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-xs font-bold ${
                      respZoomAlveoli
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {respZoomAlveoli ? 'Hide Alveoli' : 'Zoom: Alveoli'}
                  </button>
                </>
              )}

              {activeSystem === 'excretory' && (
                <div className="inline-flex rounded-full border border-light-outline-variant bg-light-surface-container-low p-1 gap-1">
                  {(['urinary', 'skin'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setExcretoryMode(mode);
                        setSelectedOrganKey(mode === 'urinary' ? 'kidneys' : 'sweat_gland');
                        setActiveMiniQ(null);
                      }}
                      className={`px-3 py-1 rounded-full font-label text-xs font-bold transition-colors ${
                        excretoryMode === mode
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {mode === 'urinary' ? 'Urinary System' : 'The Skin'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {overviewOpen && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4">
              <p className="font-body text-sm text-light-on-surface">{currentSysMeta.overview}</p>
            </div>
          )}

          {/* Animated SVG Stage */}
          <div className="relative w-full max-w-md mx-auto rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4">
            {activeSystem === 'digestive' && (
              <svg viewBox="0 0 360 360" className="w-full h-auto select-none" aria-label="Digestive System Organs">
                <path
                  ref={digTrackRef}
                  d="M180 44 L180 120 C180 134 202 142 208 158 C214 174 196 190 176 190 L152 214 C138 228 206 230 206 246 C206 260 154 262 156 276 L132 284 L132 216 L228 216 L228 296 L180 296 L180 330"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeDasharray="5 5"
                  opacity="0.75"
                />
                <g className="organ-hotspot" onClick={() => handleHotspotClick('mouth')}>
                  <ellipse cx="180" cy="44" rx="34" ry="18" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
                  <circle cx="136" cy="38" r="12" fill="#A62626" />
                  <text x="136" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">1</text>
                  <text x="232" y="48" fill="#92400E" fontSize="12" fontWeight="700">Mouth</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('esophagus')}>
                  <rect x="170" y="64" width="20" height="68" rx="10" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
                  <circle cx="212" cy="98" r="12" fill="#A62626" />
                  <text x="212" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">2</text>
                  <text x="232" y="102" fill="#92400E" fontSize="12" fontWeight="700">Esophagus</text>
                </g>
                <path d="M114 142 C114 124 156 124 162 146 C154 160 124 164 114 142 Z" fill="#F5E1CE" stroke="#D6B499" strokeWidth="1.8" />
                <g className="organ-hotspot" onClick={() => handleHotspotClick('stomach')}>
                  <path d="M180 126 C216 126 234 150 228 176 C222 196 186 202 168 190 C156 182 164 158 176 148 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
                  <circle cx="244" cy="158" r="12" fill="#A62626" />
                  <text x="244" y="162" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">3</text>
                  <text x="262" y="162" fill="#92400E" fontSize="12" fontWeight="700">Stomach</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('large_intestine')}>
                  <path d="M132 292 L132 222 C132 208 144 202 158 202 L204 202 C220 202 228 212 228 226 L228 288 C228 300 218 304 204 304 L180 304 L180 334" fill="none" stroke="#D97706" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M132 292 L132 222 C132 208 144 202 158 202 L204 202 C220 202 228 212 228 226 L228 288 C228 300 218 304 204 304 L180 304 L180 334" fill="none" stroke="#FEF3C7" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="250" cy="258" r="12" fill="#A62626" />
                  <text x="250" y="262" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">5</text>
                  <text x="268" y="262" fill="#92400E" fontSize="12" fontWeight="700">Large Intestine</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('small_intestine')}>
                  <rect x="148" y="218" width="64" height="68" rx="16" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
                  <path d="M158 234 C174 230 202 234 202 242 C202 250 158 248 158 256 C158 264 202 262 202 270 C202 278 176 278 162 276" fill="none" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" />
                  <circle cx="110" cy="252" r="12" fill="#A62626" />
                  <text x="110" y="256" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">4</text>
                  <text x="92" y="256" textAnchor="end" fill="#92400E" fontSize="12" fontWeight="700">Small Intestine</text>
                </g>
                <g ref={foodParticleRef}>
                  <circle cx="180" cy="44" r="7" fill="#A62626" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              </svg>
            )}

            {activeSystem === 'circulatory' && (
              <svg viewBox="0 0 360 360" className="w-full h-auto select-none" aria-label="Circulatory System Organs">
                <g className="organ-hotspot" onClick={() => handleHotspotClick('circ_lungs')}>
                  <rect x="86" y="42" width="64" height="92" rx="28" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                  <rect x="210" y="42" width="64" height="92" rx="28" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                  <text x="180" y="30" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="700">Lungs (O₂ / CO₂ Exchange)</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('circ_intestine')}>
                  <rect x="130" y="264" width="100" height="48" rx="14" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
                  <text x="180" y="292" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">Small Intestine</text>
                  <text x="180" y="328" textAnchor="middle" fill="#57534E" fontSize="11">+ Nutrient pickup</text>
                </g>
                <g style={{ opacity: circLoop === 'pulmonary' ? 1 : 0.25 }}>
                  <path ref={pulmBlueRef} d="M170 156 C138 144 122 124 118 96" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
                  <path ref={pulmRedRef} d="M242 96 C238 124 222 144 190 156" fill="none" stroke="#BE123C" strokeWidth="4" strokeLinecap="round" />
                </g>
                <g style={{ opacity: circLoop === 'systemic' ? 1 : 0.25 }}>
                  <path ref={systRedRef} d="M194 178 C248 200 258 248 232 288" fill="none" stroke="#BE123C" strokeWidth="4" strokeLinecap="round" />
                  <path ref={systBlueRef} d="M128 288 C102 248 112 200 166 178" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
                </g>
                <g className="organ-hotspot anim-heart" onClick={() => handleHotspotClick('heart_main')}>
                  <path d="M180 198 C154 176 142 158 154 142 C166 128 180 142 180 150 C180 142 194 128 206 142 C218 158 206 176 180 198 Z" fill="#BE123C" stroke="#881337" strokeWidth="2.5" />
                  <text x="180" y="218" textAnchor="middle" fill="#881337" fontSize="12" fontWeight="700">Heart</text>
                </g>
                <circle ref={bloodP1Ref} cx="170" cy="156" r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle ref={bloodP2Ref} cx="242" cy="96" r="6" fill="#BE123C" stroke="#FFFFFF" strokeWidth="1.5" />
              </svg>
            )}

            {activeSystem === 'respiratory' && (
              <svg viewBox="0 0 360 360" className="w-full h-auto select-none" aria-label="Respiratory System Organs">
                <g
                  className={`organ-hotspot ${respMode === 'inhalation' ? 'anim-lung-in' : 'anim-lung-out'}`}
                  onClick={() => handleHotspotClick('lungs')}
                >
                  <path d="M164 114 C118 110 86 156 84 214 C82 248 104 260 136 256 C158 252 168 232 168 204 Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.5" />
                  <path d="M196 114 C242 110 274 156 276 214 C278 248 256 260 224 256 C202 252 192 232 192 204 Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.5" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('trachea')}>
                  <rect x="171" y="34" width="18" height="90" rx="9" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                  <line x1="173" y1="54" x2="187" y2="54" stroke="#0369A1" strokeWidth="1.8" />
                  <line x1="173" y1="72" x2="187" y2="72" stroke="#0369A1" strokeWidth="1.8" />
                  <line x1="173" y1="90" x2="187" y2="90" stroke="#0369A1" strokeWidth="1.8" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bronchi')}>
                  <path d="M180 120 L138 162 M180 120 L222 162" fill="none" stroke="#0369A1" strokeWidth="7" strokeLinecap="round" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bronchioles')}>
                  <path d="M138 162 L114 192 M138 162 L142 204 M222 162 L246 192 M222 162 L218 204" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="114" cy="194" r="5" fill="#0284C7" />
                  <circle cx="142" cy="206" r="5" fill="#0284C7" />
                  <circle cx="246" cy="194" r="5" fill="#0284C7" />
                  <circle cx="218" cy="206" r="5" fill="#0284C7" />
                </g>
                <g
                  className={`organ-hotspot ${respMode === 'inhalation' ? 'anim-diaphragm-in' : 'anim-diaphragm-out'}`}
                  onClick={() => handleHotspotClick('diaphragm')}
                >
                  <path d="M92 284 Q180 250 268 284" fill="none" stroke="#0369A1" strokeWidth="10" strokeLinecap="round" />
                </g>
                <path ref={respLeftRef} d="M180 24 L180 120 L138 162 L114 194" fill="none" stroke="none" />
                <path ref={respRightRef} d="M180 24 L180 120 L222 162 L246 194" fill="none" stroke="none" />
                <circle ref={respGas1Ref} cx="180" cy="24" r="6" fill={respMode === 'inhalation' ? '#0369A1' : '#64748B'} stroke="#FFFFFF" strokeWidth="1.5" />
                <circle ref={respGas2Ref} cx="180" cy="70" r="6" fill={respMode === 'inhalation' ? '#0369A1' : '#64748B'} stroke="#FFFFFF" strokeWidth="1.5" />
                <g className="organ-hotspot" onClick={() => handleHotspotClick('trachea')}>
                  <rect x="206" y="60" width="70" height="24" rx="12" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
                  <text x="241" y="76" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">Trachea</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('lungs')}>
                  <rect x="20" y="160" width="58" height="24" rx="12" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
                  <text x="49" y="176" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">Lungs</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bronchi')}>
                  <rect x="282" y="142" width="66" height="24" rx="12" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
                  <text x="315" y="158" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">Bronchi</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bronchioles')}>
                  <rect x="268" y="200" width="84" height="24" rx="12" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
                  <text x="310" y="216" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">Bronchioles</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('diaphragm')}>
                  <rect x="134" y="302" width="92" height="24" rx="12" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
                  <text x="180" y="318" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">Diaphragm</text>
                </g>
              </svg>
            )}

            {activeSystem === 'excretory' && (
              <svg viewBox="0 0 360 360" className="w-full h-auto select-none" aria-label="Excretory System Organs">
                <path d="M180 42 L180 120 M180 96 L136 96 M180 96 L224 96" fill="none" stroke="#BE123C" strokeWidth="5" strokeLinecap="round" />
                <g className="organ-hotspot" onClick={() => handleHotspotClick('kidneys')}>
                  <path d="M124 68 C98 68 92 126 124 126 C138 126 142 108 138 96 C142 84 138 68 124 68 Z" fill="#99F6E4" stroke="#0F766E" strokeWidth="2.5" />
                  <path d="M236 68 C262 68 268 126 236 126 C222 126 218 108 222 96 C218 84 222 68 236 68 Z" fill="#99F6E4" stroke="#0F766E" strokeWidth="2.5" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('ureters')}>
                  <path ref={ureterLeftRef} d="M132 118 C138 168 156 206 164 244" fill="none" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
                  <path ref={ureterRightRef} d="M228 118 C222 168 204 206 196 244" fill="none" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bladder')}>
                  <ellipse cx="180" cy="264" rx="36" ry="26" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('urethra')}>
                  <line x1="180" y1="290" x2="180" y2="336" stroke="#0F766E" strokeWidth="7" strokeLinecap="round" />
                </g>
                <circle ref={urineDrop1Ref} cx="132" cy="118" r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle ref={urineDrop2Ref} cx="228" cy="118" r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
                <g className="organ-hotspot" onClick={() => handleHotspotClick('kidneys')}>
                  <rect x="20" y="84" width="68" height="24" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                  <text x="54" y="100" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Kidneys</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('ureters')}>
                  <rect x="256" y="168" width="68" height="24" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                  <text x="290" y="184" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Ureters</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('bladder')}>
                  <rect x="236" y="252" width="68" height="24" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                  <text x="270" y="268" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Bladder</text>
                </g>
                <g className="organ-hotspot" onClick={() => handleHotspotClick('urethra')}>
                  <rect x="206" y="308" width="68" height="24" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
                  <text x="240" y="324" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Urethra</text>
                </g>
              </svg>
            )}
          </div>

          {/* Alveoli Zoom Panel */}
          {activeSystem === 'respiratory' && respZoomAlveoli && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-headline text-sm font-bold text-light-on-surface">
                  Alveoli Gas Exchange
                </span>
                <span className="px-3 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
                  300M+ alveoli per lung
                </span>
              </div>
              <svg viewBox="0 0 340 160" className="w-full h-auto">
                <path d="M40 80 L110 80" stroke="#0369A1" strokeWidth="12" strokeLinecap="round" />
                <circle cx="140" cy="58" r="24" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                <circle cx="174" cy="80" r="28" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                <circle cx="140" cy="104" r="22" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.2" />
                <path d="M160 28 C210 28 228 60 228 80 C228 102 208 134 158 134" fill="none" stroke="#BE123C" strokeWidth="6" strokeLinecap="round" />
                <text x="242" y="64" fill="#0369A1" fontSize="11" fontWeight="700">O₂ enters blood</text>
                <text x="242" y="106" fill="#BE123C" fontSize="11" fontWeight="700">CO₂ exits to exhale</text>
              </svg>
            </div>
          )}

          {/* Skin Cross-Section Panel */}
          {activeSystem === 'excretory' && excretoryMode === 'skin' && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
              <span className="font-headline text-sm font-bold text-light-on-surface">
                Skin &amp; Sweat Glands
              </span>
              <svg viewBox="0 0 340 180" className="w-full h-auto">
                <circle cx="142" cy="48" r="4" fill="#0F766E" className="anim-evap-1" />
                <circle cx="170" cy="42" r="4.5" fill="#0F766E" className="anim-evap-2" />
                <circle cx="198" cy="50" r="4" fill="#0F766E" className="anim-evap-3" />
                <text x="170" y="22" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">
                  Evaporation cools the body
                </text>
                <rect x="30" y="68" width="280" height="28" rx="6" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
                <rect x="30" y="96" width="280" height="72" rx="6" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.5" />
                <path d="M170 68 L170 136 C170 150 186 152 186 140 C186 130 158 130 158 142" fill="none" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
                <circle cx="170" cy="68" r="5" fill="#0F766E" />
                <text x="48" y="86" fill="#92400E" fontSize="10" fontWeight="700">Skin Pores</text>
                <text x="48" y="142" fill="#0F766E" fontSize="10" fontWeight="700">Sweat Gland</text>
              </svg>
            </div>
          )}

          {/* Mini-Questions Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {miniQs.map((item) => (
              <button
                key={item.q}
                type="button"
                onClick={() => setActiveMiniQ(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-xs font-bold text-light-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-light-primary text-sm" aria-hidden="true">
                  help
                </span>
                <span>{item.q}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Detail Card */}
        <aside className="lg:col-span-5 saas-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-xs font-bold">
              {activeMiniQ ? 'Mini-Question' : activeOrganDetail.eyebrow}
            </span>
            <span className="font-label text-xs font-bold text-light-on-surface-variant">
              {activeMiniQ
                ? currentSysMeta.badge
                : activeSystem === 'digestive'
                ? digestivePlaying
                  ? 'Playing pathway'
                  : 'Paused on organ'
                : currentSysMeta.badge}
            </span>
          </div>

          <h3 className="font-headline text-2xl font-bold text-light-on-surface">
            {activeMiniQ ? activeMiniQ.q : activeOrganDetail.title}
          </h3>

          <div className="w-full rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <img
              src={activeOrganDetail.image}
              alt={`${activeOrganDetail.title} Science Illustration`}
              className="w-full aspect-[4/3] object-cover block"
            />
          </div>

          <p className="font-body text-sm sm:text-base text-light-on-surface-variant leading-relaxed">
            {activeMiniQ ? activeMiniQ.a : activeOrganDetail.body}
          </p>

          {/* System Subpanel */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2">
            {activeSystem === 'digestive' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs font-bold text-light-on-surface">
                    Digestion Pathway Progress
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary tabular-nums">
                    {DIGESTIVE_STEPS[digestiveStepIdx].num} / 5
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-primary rounded-full transition-all"
                    style={{ width: `${(DIGESTIVE_STEPS[digestiveStepIdx].num / 5) * 100}%` }}
                  />
                </div>
              </>
            )}

            {activeSystem === 'circulatory' && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {(['heart', 'vessels', 'blood'] as const).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setCircSubView(sub)}
                      className={`px-3 py-1 rounded-full font-label text-xs font-bold ${
                        circSubView === sub
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {sub === 'heart' ? 'Heart' : sub === 'vessels' ? 'Blood Vessels' : 'Blood'}
                    </button>
                  ))}
                </div>
                <p className="font-body text-xs text-light-on-surface-variant">
                  {CIRCULATORY_SUBVIEWS[circSubView].desc}
                </p>
                <div className="flex flex-col gap-1.5">
                  {CIRCULATORY_SUBVIEWS[circSubView].items.map((it) => (
                    <div
                      key={it.label}
                      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 text-xs"
                    >
                      <span className="font-bold text-light-primary">{it.label}:</span>{' '}
                      <span className="text-light-on-surface">{it.info}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeSystem === 'respiratory' && (
              <>
                <span className="font-label text-xs font-bold text-light-primary">
                  {respMode === 'inhalation' ? 'Inhalation Pathway (O₂)' : 'Exhalation Pathway (CO₂)'}
                </span>
                <p className="font-body text-xs sm:text-sm text-light-on-surface">
                  {respMode === 'inhalation'
                    ? 'Diaphragm contracts and lowers → Lungs inflate → Nose/Mouth → Trachea → Bronchi → Bronchioles → Alveoli → Blood vessels.'
                    : 'Diaphragm relaxes and rises → Lungs deflate → Blood vessels → Alveoli → Bronchioles → Bronchi → Trachea → Nose/Mouth.'}
                </p>
              </>
            )}

            {activeSystem === 'excretory' && (
              <>
                <span className="font-label text-xs font-bold text-light-primary">
                  {excretoryMode === 'urinary' ? 'Urinary Filtration Flow' : 'Skin Cooling & Sweat'}
                </span>
                <p className="font-body text-xs sm:text-sm text-light-on-surface">
                  {excretoryMode === 'urinary'
                    ? 'Renal arteries → Kidneys filter blood → Urine travels down Ureters → Stored in Bladder → Exits through Urethra.'
                    : 'Sweat glands release water and salts through skin pores. Evaporation removes heat and cools your body.'}
                </p>
              </>
            )}
          </div>

          {/* Quick Organ Pills */}
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-light-outline-variant">
            {activeSystem === 'digestive'
              ? DIGESTIVE_STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleHotspotClick(s.id)}
                    className={`px-3 py-1 rounded-full border font-label text-xs font-bold transition-colors ${
                      idx === digestiveStepIdx && !activeMiniQ
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {s.num}. {s.title}
                  </button>
                ))
              : Object.entries(SYSTEM_ORGANS[activeSystem]).map(([key, organ]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleHotspotClick(key)}
                    className={`px-3 py-1 rounded-full border font-label text-xs font-bold transition-colors ${
                      selectedOrganKey === key && !activeMiniQ
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {organ.title}
                  </button>
                ))}
          </div>
        </aside>
      </div>

      {/* Check & Reflect Drawer */}
      {reflectOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Check and Reflect"
            onClick={() => setReflectOpen(false)}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-end bg-light-on-surface/35 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-xs font-bold text-light-primary">
                    {currentSysMeta.badge}
                  </span>
                  <h3 className="font-headline text-xl font-bold text-light-on-surface">
                    Check &amp; Reflect
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReflectOpen(false)}
                  aria-label="Close Check and Reflect"
                  className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-2.5">
                {reflectQs.map((item, idx) => (
                  <details
                    key={item.q}
                    className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4"
                    open={idx === 0}
                  >
                    <summary className="font-label text-sm font-bold text-light-on-surface cursor-pointer">
                      {item.q}
                    </summary>
                    <p className="font-body text-sm text-light-on-surface-variant pt-2">
                      {item.a}
                    </p>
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
