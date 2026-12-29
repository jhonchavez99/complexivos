import type { GradeId } from '../types';

export interface ScheduleSlot {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  time: string;
  course: string;
  subject: 'English' | 'Science' | 'Social Studies' | 'Exam Training';
}

export interface ScienceUnitItem {
  unit: number;
  title: string;
  topics: string;
  project: string;
  keyVocab: string[];
}

export interface SocialUnitItem {
  term: number;
  unit: number;
  strand: string;
  title: string;
  essentialKnowledge: string;
  evidence: string;
}

export interface EnglishBookUnit {
  unit: string;
  title: string;
  grammar: string;
  vocabulary: string;
}

export interface ParentGuidelineItem {
  id: string;
  title: string;
  badge: string;
  details: string;
}

export interface SupervisionCheckItem {
  id: string;
  period: 'monthly' | 'term';
  title: string;
  detail: string;
  defaultDone?: boolean;
}

/**
 * Weekly Class Schedule — Unidad Educativa Maslow (2026–2027)
 * Source: Obsidian "Horario de Clases - Unidad Educativa Maslow (2026-2027).md"
 */
export const MASLOW_SCHEDULES: Record<GradeId, ScheduleSlot[]> = {
  '5th': [
    { day: 'Mon', time: '10:00 – 10:35', course: '5th A', subject: 'Social Studies' },
    { day: 'Fri', time: '07:30 – 08:40', course: '5th A', subject: 'Science' },
    { day: 'Fri', time: '09:15 – 09:50', course: '5th A', subject: 'Social Studies' },
  ],
  '6th': [
    { day: 'Mon', time: '10:35 – 11:10', course: '6th B', subject: 'Social Studies' },
    { day: 'Tue', time: '07:30 – 08:40', course: '6th A', subject: 'Science' },
    { day: 'Tue', time: '12:20 – 12:55', course: '6th B', subject: 'Social Studies' },
    { day: 'Wed', time: '08:40 – 09:50', course: '6th A', subject: 'Social Studies' },
    { day: 'Thu', time: '07:30 – 08:40', course: '6th B', subject: 'Science' },
  ],
  '7th': [
    { day: 'Mon', time: '07:30 – 08:40', course: '7th A', subject: 'English' },
    { day: 'Mon', time: '08:40 – 09:50', course: '7th B', subject: 'English' },
    { day: 'Mon', time: '11:45 – 12:20', course: '7th A', subject: 'Science' },
    { day: 'Mon', time: '12:20 – 13:30', course: '7th B', subject: 'Science' },
    { day: 'Tue', time: '08:40 – 09:50', course: '7th A', subject: 'English' },
    { day: 'Tue', time: '10:00 – 11:10', course: '7th B', subject: 'English' },
    { day: 'Tue', time: '11:45 – 12:20', course: '7th B', subject: 'Social Studies' },
    { day: 'Tue', time: '12:55 – 13:30', course: '7th A', subject: 'Science' },
    { day: 'Wed', time: '07:30 – 08:40', course: '7th A', subject: 'Exam Training' },
    { day: 'Wed', time: '10:00 – 11:10', course: '7th A', subject: 'Social Studies' },
    { day: 'Thu', time: '08:40 – 09:50', course: '7th A', subject: 'English' },
    { day: 'Thu', time: '11:45 – 12:20', course: '7th B', subject: 'English' },
    { day: 'Fri', time: '10:00 – 10:35', course: '7th A', subject: 'English' },
    { day: 'Fri', time: '10:35 – 11:10', course: '7th B', subject: 'English' },
    { day: 'Fri', time: '11:45 – 12:20', course: '7th B', subject: 'English' },
  ],
};

export const MASLOW_SCIENCE_BOOKS: Record<GradeId, string> = {
  '5th': 'Science Path 4',
  '6th': 'Science Path 5',
  '7th': 'CLIL Science — 7th Grade',
};

/**
 * Science Curriculum Map (5th: Science Path 4 · 6th: Science Path 5 · 7th: Term 2 CLIL)
 */
export const MASLOW_SCIENCE_UNITS: Record<GradeId, ScienceUnitItem[]> = {
  '5th': [
    {
      unit: 1,
      title: 'How do our body systems work?',
      topics: 'Vital body systems, respiratory gas exchange, heart, veins, arteries & capillaries.',
      project: '3D body systems mural & measuring vital signs.',
      keyVocab: ['vital signs', 'pulse', 'contract', 'relax', 'expel', 'pump'],
    },
    {
      unit: 2,
      title: 'How are you feeling?',
      topics: 'Common illnesses, medicines, first aid, and healthy vs. unhealthy habits.',
      project: 'Healthy habits campaign & effects of poor sleep.',
      keyVocab: ['illness', 'virus', 'bacteria', 'iron', 'insulin', 'recover'],
    },
    {
      unit: 3,
      title: 'Is a sponge an animal?',
      topics: 'Vertebrate nutrition, respiration & reproduction; classifying invertebrates.',
      project: 'Vertebrate/invertebrate signage & CO2 indicator lab.',
      keyVocab: ['backbone', 'gill', 'predator', 'incubate', 'claw', 'shell'],
    },
    {
      unit: 4,
      title: 'Why are plants so important?',
      topics: 'Parts of a flower, plant reproduction, nutrition & photosynthesis.',
      project: 'Plant nutrition quiz & observing plant respiration.',
      keyVocab: ['reproduction', 'glucose', 'substance', 'pore', 'release', 'habitat'],
    },
    {
      unit: 5,
      title: 'Which forces are invisible?',
      topics: 'Mass, volume, material properties, contact & non-contact forces, buoyancy.',
      project: 'Classroom materials showcase & sink-or-float predictions.',
      keyVocab: ['amount', 'decrease', 'increase', 'dissolve', 'exert', 'hull'],
    },
    {
      unit: 6,
      title: 'How have machines changed the world?',
      topics: 'Simple machines (inclined plane, pulley, lever), Archimedes, Newton & inventions.',
      project: 'Simple vs. complex machines talk & building a lever.',
      keyVocab: ['lift', 'lower', 'heavy', 'transfer', 'crane', 'thread'],
    },
    {
      unit: 7,
      title: 'Which way is north?',
      topics: 'Political, physical & urban maps, map elements & scale.',
      project: 'Drawing physical/political maps & building a compass.',
      keyVocab: ['globe', 'surface', 'border', 'scale', 'locate', 'shelter'],
    },
    {
      unit: 8,
      title: 'What is the largest desert on Earth?',
      topics: 'Globes & maps, continents, countries, cities, oceans, seas & rivers.',
      project: 'Around-the-world research & building a globe.',
      keyVocab: ['northern', 'southern', 'latitude', 'longitude', 'tilt', 'flow'],
    },
  ],
  '6th': [
    {
      unit: 1,
      title: 'Living things',
      topics: 'Animal & plant cells, tissues, organs, five kingdoms & dichotomous keys.',
      project: 'Book of Life & studying plant cell walls.',
      keyVocab: ['microscope', 'genetic', 'structure', 'hierarchy', 'kingdom', 'classify'],
    },
    {
      unit: 2,
      title: 'Ecosystems',
      topics: 'Grassland, forest, desert, aquatic & urban ecosystems.',
      project: 'Ecosystem presentation & Arctic tundra survival.',
      keyVocab: ['temperate', 'shallow', 'murky', 'waxy', 'tide', 'heron'],
    },
    {
      unit: 3,
      title: 'The biosphere',
      topics: 'Food chains, food webs, threats to biodiversity & protecting species.',
      project: 'Design a nature reserve & oil-spill clean-up test.',
      keyVocab: ['shelter', 'keystone', 'rely on', 'threat', 'die out', 'endangered'],
    },
    {
      unit: 4,
      title: 'Energy',
      topics: 'Forms of energy, transformations, renewable & non-renewable sources.',
      project: 'Home energy-saving plan & plant light lab.',
      keyVocab: ['biosphere', 'pollution', 'core', 'waste', 'decay', 'reserve'],
    },
    {
      unit: 5,
      title: 'Sound, light, and heat',
      topics: 'Sound properties, light reflection & refraction, heat transfer.',
      project: 'Energy safety campaign & string telephone experiment.',
      keyVocab: ['echo', 'translucent', 'transparent', 'opaque', 'absorb', 'density'],
    },
    {
      unit: 6,
      title: 'Electricity',
      topics: 'Static & current electricity, simple circuits & famous inventors.',
      project: 'Light-up board game & electrical circuit testing.',
      keyVocab: ['charge', 'neutral', 'attract', 'flow', 'decrease', 'wire'],
    },
    {
      unit: 7,
      title: 'Is it sunny everywhere?',
      topics: 'Weather forecasts, climate zones, climate graphs & climate change.',
      project: 'Weather & climate slides & DIY weather vane.',
      keyVocab: ['atmosphere', 'hail', 'sleet', 'fog', 'rainfall', 'drought'],
    },
    {
      unit: 8,
      title: 'How much of the Earth is water?',
      topics: 'Hydrosphere, bodies of water, river stages & the water cycle.',
      project: 'Water pollution awareness & water cycle model.',
      keyVocab: ['surround', 'stream', 'filter down', 'porous', 'source', 'increase'],
    },
  ],
  '7th': [
    {
      unit: 2,
      title: 'Human Body Systems & Nutrition',
      topics: 'Nutrition, digestive, circulatory, respiratory, excretory systems & first aid.',
      project: 'Healthy habits & vital body systems review.',
      keyVocab: ['muscles', 'spinal cord', 'reflex', 'excrete', 'oxygen', 'nutrition'],
    },
    {
      unit: 3,
      title: 'Living Things & Sustainability',
      topics: 'Five kingdoms, photosynthesis, water conservation & sustainable development.',
      project: 'Caring for living things & environmental sustainability.',
      keyVocab: ['substances', 'transform', 'healthy', 'harmful', 'cushions', 'smooth'],
    },
  ],
};

export const MASLOW_SOCIAL_CEFR: Record<GradeId, { cefr: string; outcome: string }> = {
  '5th': {
    cefr: 'A1-supported',
    outcome:
      'Locate Ecuador, sequence Aboriginal & Colonial history, value diversity, and join local environmental care.',
  },
  '6th': {
    cefr: 'A1+ / early A2',
    outcome:
      'Explain Independence & 19th-century state formation, local GADs, Liberal reforms, and climate responsibility.',
  },
  '7th': {
    cefr: 'A2',
    outcome:
      'Interpret 20th–21st century Ecuador through geography, risk management, economic shifts, democracy, and citizenship.',
  },
};

/**
 * Social Studies Scope and Sequence — English Department (Ma. Gabriela Cueva, 2026–2027)
 */
export const MASLOW_SOCIAL_UNITS: Record<GradeId, SocialUnitItem[]> = {
  '5th': [
    {
      term: 1,
      unit: 1,
      strand: 'CS.3.2',
      title: 'Ecuador: Our Territory',
      essentialKnowledge:
        'South America, borders, 4 natural regions, relief, rivers, climate, compass points & simple maps.',
      evidence: 'Labelled map + 5–6 sentence oral description.',
    },
    {
      term: 1,
      unit: 2,
      strand: 'CS.3.1',
      title: 'Peoples of Aboriginal Ecuador',
      essentialKnowledge:
        'First settlers, agriculture, villages, chiefdoms, Inca Empire & archaeological heritage.',
      evidence: 'Simple timeline + museum card.',
    },
    {
      term: 2,
      unit: 3,
      strand: 'CS.3.2 / 3.3',
      title: "Ecuador's Population: Identity and Diversity",
      essentialKnowledge:
        'Indigenous, Mestizo, Afro-Ecuadorian, Montubio & migrant groups; intercultural respect.',
      evidence: 'Cultural profile (6–8 facts) + short supported talk.',
    },
    {
      term: 2,
      unit: 4,
      strand: 'CS.3.1',
      title: 'Conquest and Colonial Society',
      essentialKnowledge:
        'Conquest of northern Tahuantinsuyo, colonial cities, government, mestizaje & resistance.',
      evidence: 'Cause-and-effect chart + past-simple timeline.',
    },
    {
      term: 3,
      unit: 5,
      strand: 'CS.3.1',
      title: 'Colonial Economy, Art and Heritage',
      essentialKnowledge:
        'Agriculture, mining, obrajes, hacienda, Quito School art & cultural heritage.',
      evidence: 'Heritage exhibition card comparing past & present.',
    },
    {
      term: 3,
      unit: 6,
      strand: 'CS.3.2 / 3.3',
      title: 'Territory, Citizenship and the Environment',
      essentialKnowledge:
        'Provinces, cantons, parishes, GADs, rights, responsibilities & local green actions.',
      evidence: 'Local council simulation + environmental action poster.',
    },
  ],
  '6th': [
    {
      term: 1,
      unit: 1,
      strand: 'CS.3.2 / 3.3',
      title: 'Ecuador: Territory and Local Organisation',
      essentialKnowledge:
        'Watersheds, political-administrative maps, provinces/GADs, protected areas & peace.',
      evidence: 'Province/watershed map + 6–8 sentence GAD summary.',
    },
    {
      term: 1,
      unit: 2,
      strand: 'CS.3.1 / 3.3',
      title: 'Independence and the Value of Our People',
      essentialKnowledge:
        'Quito 1809/1810, Guayaquil 1820, Pichincha 1822, Gran Colombia & diverse actors.',
      evidence: 'Illustrated timeline + independence actor profile.',
    },
    {
      term: 2,
      unit: 3,
      strand: 'CS.3.1',
      title: 'Building the New Republic',
      essentialKnowledge:
        'Creation of Ecuador (1830), first Constitution, Flores & Rocafuerte, regionalism & early institutions.',
      evidence: 'Chronological paragraph + challenges diagram.',
    },
    {
      term: 2,
      unit: 4,
      strand: 'CS.3.1 / 3.3',
      title: 'The Republic and the Formation of the State',
      essentialKnowledge:
        'Marcist Revolution, abolition of slavery (Urbina), García Moreno, education & infrastructure.',
      evidence: 'Two-column comparison (reforms vs. limitations).',
    },
    {
      term: 3,
      unit: 5,
      strand: 'CS.3.1 / 3.2',
      title: 'Cacao, Liberalism and National Diversity',
      essentialKnowledge:
        'Cacao boom, Liberal Revolution, Eloy Alfaro, railway & national diversity.',
      evidence: 'Cause & consequence infographic (cacao + railway).',
    },
    {
      term: 3,
      unit: 6,
      strand: 'CS.3.2 / 3.3',
      title: 'Secular State, Natural Regions and Climate Change',
      essentialKnowledge:
        'Secular education, women’s participation, religious diversity, ecosystems & climate action.',
      evidence: 'Group talk linking 1 social reform + 1 climate action.',
    },
  ],
  '7th': [
    {
      term: 1,
      unit: 1,
      strand: 'CS.3.2',
      title: 'Geology, Ecosystems and Risk in Ecuador',
      essentialKnowledge:
        'Andean formation, volcanoes, earthquakes, floods, regional ecosystems & risk prevention.',
      evidence: 'Hazard map + 8–10 sentence risk-reduction report.',
    },
    {
      term: 1,
      unit: 2,
      strand: 'CS.3.1 / 3.3',
      title: 'Crisis, Reform and Popular Mobilisation (1912–1948)',
      essentialKnowledge:
        'Cacao crisis, plutocratic rule, 1922 workers, Juliana Revolution, Velasquismo & 1941 conflict.',
      evidence: 'Cause/consequence timeline + source explanation.',
    },
    {
      term: 2,
      unit: 3,
      strand: 'CS.3.1 / 3.2',
      title: 'Social Change and the Banana Era (1948–1972)',
      essentialKnowledge:
        'Banana boom, Ecuadorian population & regional productive sectors, urbanisation & agrarian reform.',
      evidence: 'Ecuador productive-sectors map + demographic commentary.',
    },
    {
      term: 2,
      unit: 4,
      strand: 'CS.3.1 / 3.2',
      title: 'Oil, Military Governments and Modernisation (1972–1979)',
      essentialKnowledge:
        'Oil boom, infrastructure, industrialisation, external debt, environmental impact & constitutional return.',
      evidence: 'Balanced paragraph (1 benefit + 1 cost of oil modernisation).',
    },
    {
      term: 3,
      unit: 5,
      strand: 'CS.3.1 / 3.3',
      title: 'Democracy, Crisis and Social Movements (1979–2006)',
      essentialKnowledge:
        'Return to democracy, Indigenous & women’s movements, 1999 crisis, migration & dollarisation.',
      evidence: 'Structured period comparison + evidence discussion.',
    },
    {
      term: 3,
      unit: 6,
      strand: 'CS.3.1 / 3.3',
      title: 'Ecuador in the Twenty-First Century',
      essentialKnowledge:
        '2008 Constitution, rights of nature, plurinationality, globalisation & youth citizenship.',
      evidence: 'Youth forum + 1-page national proposal.',
    },
  ],
};

/**
 * 7th Grade English & Cambridge A2 Flyers Syllabus (Intro – Unit 8)
 */
export const MASLOW_ENGLISH_7TH_UNITS: EnglishBookUnit[] = [
  {
    unit: 'Intro',
    title: 'High technology',
    grammar: 'Present tense review · Questions (Where is...? Why don’t we...?)',
    vocabulary: 'app, blog, chat, download, upload, laptop, smartphone, Wi-Fi, turn on/off',
  },
  {
    unit: 'Unit 1',
    title: 'Beastly tales',
    grammar: 'be going to (plans & predictions) · Describing creatures',
    vocabulary: 'beast, centaur, claws, dragon, feathers, fur, griffin, mermaid, phoenix, scales, unicorn',
  },
  {
    unit: 'Unit 2',
    title: "Tomorrow's world",
    grammar: 'Future will vs. be going to (predictions)',
    vocabulary: 'air, astronaut, Earth, engineer, float, Mars, moon, rocket, space, tourist, transportation',
  },
  {
    unit: 'Unit 3',
    title: 'The great outdoors',
    grammar: 'Present Simple vs. Present Continuous · Past progressive + Simple past',
    vocabulary: 'adventure, backpack, cave, compass, flashlight, tent, waterfall',
  },
  {
    unit: 'Unit 4',
    title: 'Food, glorious food!',
    grammar: 'Countable / uncountable (enough, too much, too many)',
    vocabulary: 'butter, chopsticks, cookie, jam, pasta, popcorn, sauce, strawberry, sushi',
  },
  {
    unit: 'Unit 5',
    title: 'Under the ocean',
    grammar: 'Present perfect with for, since, still',
    vocabulary: 'coral reef, crab, jellyfish, lobster, mammal, octopus, seal, shell, squid, turtle',
  },
  {
    unit: 'Unit 6',
    title: 'Free time',
    grammar: 'Indefinite pronouns (anyone, everyone, no one, someone)',
    vocabulary: 'ballet dancer, beatboxing, board game, chess, mountain bike, puzzles, skateboard',
  },
  {
    unit: 'Unit 7',
    title: 'Fashion sense',
    grammar: 'Possibility with may / might · Describing clothing',
    vocabulary: 'belt, button, coat, gloves, jacket, nylon, pocket, shorts, tights, umbrella',
  },
  {
    unit: 'Unit 8',
    title: 'Around the world',
    grammar: 'Present perfect with just, yet, already',
    vocabulary: 'Countries & nationalities (Brazil/Brazilian, China/Chinese, France/French, Greece/Greek)',
  },
];

export const FLYERS_EXAM_STRATEGIES = [
  {
    section: 'Listening · Part 2 (Forms & Notes)',
    tips: 'Write 1 word or number per gap. Only 1 word is spelt aloud; write numbers as digits (e.g. 700, 2007) and review ordinal dates (1st, 2nd, 21st).',
  },
  {
    section: 'Listening · Part 3 (Match 6 of 8 Pictures)',
    tips: 'Both extra pictures are mentioned as distractors — listen to the full turn before choosing; audio order differs from page order.',
  },
  {
    section: 'Reading & Writing · Parts 2, 4 & 6',
    tips: 'Part 2 has 2 extra options — read before & after the gap. Part 4 tests grammar (tenses, pronouns, -ly adverbs). Part 6 uses collocations & full context.',
  },
  {
    section: 'Reading & Writing · Part 7 (3-Picture Story)',
    tips: 'Write 20–30 clear words (1–2 short sentences per picture) in past simple or past continuous — avoid overly long stories to minimise errors.',
  },
  {
    section: 'Speaking · Parts 3 & 4',
    tips: 'Part 3: give 1 clear sentence per picture using There is/are, present continuous, and feelings. Part 4: answer personal questions in 1–2 complete sentences.',
  },
];

/**
 * Parent Guidelines & December 2026 Key Dates (Non-PII, from Parent Meeting Minutes)
 */
export const MASLOW_PARENT_GUIDELINES: ParentGuidelineItem[] = [
  {
    id: 'christmas-18',
    title: 'Shared Christmas — Fri, 18 Dec 2026',
    badge: 'Mandatory',
    details: 'Normal school hours, no backpack. Voluntary donations (sweets, school kits, or new toys) welcome prior to the event.',
  },
  {
    id: 'christmas-22',
    title: 'Christmas Programme — Tue, 22 Dec (17:30)',
    badge: '5th–7th Grade',
    details: 'No daytime classes on Mon 21 & Tue 22 Dec. Coordinate performance outfit and avoid private cars due to limited parking.',
  },
  {
    id: 'comm-hours',
    title: 'Parent Communication & School Diary',
    badge: 'Daily',
    details: 'Messages answered until 18:00 (urgent phone calls only after 6:00 p.m.). Homework is logged daily in the School Diary and signed by the teacher.',
  },
  {
    id: 'uniform-health',
    title: 'Uniform, Health & Workshops',
    badge: 'Guidelines',
    details: 'Full labelled uniform, cap, and water bottle. Wear a mask with mild cold symptoms (stay home if unwell). Workshop change requests due Fri, 19 Dec 2026.',
  },
];

/**
 * English Area Coordinator Supervision Checklists (Ma. Gabriela Cueva)
 * Source: Obsidian "Seguimiento y Evaluación Docente.md"
 */
export const COORDINATOR_SUPERVISION_CHECKLIST: SupervisionCheckItem[] = [
  {
    id: 'm-cambridge',
    period: 'monthly',
    title: 'Cambridge Platform Work',
    detail: 'Track student completion and online progress across 7th A & 7th B.',
    defaultDone: false,
  },
  {
    id: 'm-song',
    period: 'monthly',
    title: 'Song of the Month',
    detail: 'Snowman (Sia) — YouTube link and interactive vocabulary lyrics live on portal.',
    defaultDone: true,
  },
  {
    id: 'm-twister',
    period: 'monthly',
    title: 'Tongue Twister',
    detail: 'December tongue twister live with click-for-meaning popup and audio.',
    defaultDone: true,
  },
  {
    id: 'm-spelling',
    period: 'monthly',
    title: 'Spelling List Shared with Parents (Month-End Deadline)',
    detail: '76 official 7th Grade Maslow words published in Spelling Bee Trainer & Vocabulary.',
    defaultDone: true,
  },
  {
    id: 't-topics',
    period: 'term',
    title: 'End-of-Term Assessment Topics Selected',
    detail: 'Term 2 CLIL topics published across English, Science, and Social Studies.',
    defaultDone: true,
  },
  {
    id: 't-exams',
    period: 'term',
    title: 'End-of-Term Exams Prepared',
    detail: 'Cambridge A2 Flyers exam training & Term 2 written assessments.',
    defaultDone: false,
  },
  {
    id: 't-puds',
    period: 'term',
    title: 'PUDs (Unit Plans) Submitted',
    detail: 'Updated unit planning documents for 5th, 6th, and 7th Grade.',
    defaultDone: false,
  },
];

export type ScheduleSubjectKey = 'english' | 'science' | 'social' | 'exam' | 'workshop' | 'free';

export interface WeeklyCellData {
  day: 1 | 2 | 3 | 4 | 5;
  label: string;
  subject: ScheduleSubjectKey;
  grade?: GradeId;
}

export type WeeklyRowData =
  | {
      kind: 'class';
      block: number;
      time: string;
      startMin: number;
      endMin: number;
      cells: WeeklyCellData[];
    }
  | {
      kind: 'break';
      time: string;
      startMin: number;
      endMin: number;
      label: string;
    };

/**
 * Full Weekly Class Timetable Grid — Unidad Educativa Maslow (2026–2027)
 * Mon–Fri · 07:30–13:30 (9 Periods + Active Break + Recess)
 */
export const MASLOW_WEEKLY_GRID: WeeklyRowData[] = [
  {
    kind: 'class',
    block: 1,
    time: '07:30 – 08:05',
    startMin: 450,
    endMin: 485,
    cells: [
      { day: 1, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 2, label: 'Science (6th A)', subject: 'science', grade: '6th' },
      { day: 3, label: 'Exam Training (7th A)', subject: 'exam', grade: '7th' },
      { day: 4, label: 'Science (6th B)', subject: 'science', grade: '6th' },
      { day: 5, label: 'Science (5th A)', subject: 'science', grade: '5th' },
    ],
  },
  {
    kind: 'class',
    block: 2,
    time: '08:05 – 08:40',
    startMin: 485,
    endMin: 520,
    cells: [
      { day: 1, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 2, label: 'Science (6th A)', subject: 'science', grade: '6th' },
      { day: 3, label: 'Exam Training (7th A)', subject: 'exam', grade: '7th' },
      { day: 4, label: 'Science (6th B)', subject: 'science', grade: '6th' },
      { day: 5, label: 'Science (5th A)', subject: 'science', grade: '5th' },
    ],
  },
  {
    kind: 'class',
    block: 3,
    time: '08:40 – 09:15',
    startMin: 520,
    endMin: 555,
    cells: [
      { day: 1, label: 'English (7th B)', subject: 'english', grade: '7th' },
      { day: 2, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 3, label: 'Social Studies (6th A)', subject: 'social', grade: '6th' },
      { day: 4, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 5, label: 'Free Period', subject: 'free' },
    ],
  },
  {
    kind: 'class',
    block: 4,
    time: '09:15 – 09:50',
    startMin: 555,
    endMin: 590,
    cells: [
      { day: 1, label: 'English (7th B)', subject: 'english', grade: '7th' },
      { day: 2, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 3, label: 'Social Studies (6th A)', subject: 'social', grade: '6th' },
      { day: 4, label: 'English (7th A)', subject: 'english', grade: '7th' },
      { day: 5, label: 'Social Studies (5th A)', subject: 'social', grade: '5th' },
    ],
  },
  {
    kind: 'break',
    time: '09:50 – 10:00',
    startMin: 590,
    endMin: 600,
    label: 'Active Break',
  },
  {
    kind: 'class',
    block: 5,
    time: '10:00 – 10:35',
    startMin: 600,
    endMin: 635,
    cells: [
      { day: 1, label: 'Social Studies (5th A)', subject: 'social', grade: '5th' },
      { day: 2, label: 'English (7th B)', subject: 'english', grade: '7th' },
      { day: 3, label: 'Social Studies (7th A)', subject: 'social', grade: '7th' },
      { day: 4, label: 'Free Period', subject: 'free' },
      { day: 5, label: 'English (7th A)', subject: 'english', grade: '7th' },
    ],
  },
  {
    kind: 'class',
    block: 6,
    time: '10:35 – 11:10',
    startMin: 635,
    endMin: 670,
    cells: [
      { day: 1, label: 'Social Studies (6th B)', subject: 'social', grade: '6th' },
      { day: 2, label: 'English (7th B)', subject: 'english', grade: '7th' },
      { day: 3, label: 'Social Studies (7th A)', subject: 'social', grade: '7th' },
      { day: 4, label: 'Free Period', subject: 'free' },
      { day: 5, label: 'English (7th B)', subject: 'english', grade: '7th' },
    ],
  },
  {
    kind: 'break',
    time: '11:10 – 11:45',
    startMin: 670,
    endMin: 705,
    label: 'Recess',
  },
  {
    kind: 'class',
    block: 7,
    time: '11:45 – 12:20',
    startMin: 705,
    endMin: 740,
    cells: [
      { day: 1, label: 'Science (7th A)', subject: 'science', grade: '7th' },
      { day: 2, label: 'Social Studies (7th B)', subject: 'social', grade: '7th' },
      { day: 3, label: 'Exam Training (TBD)', subject: 'exam', grade: '7th' },
      { day: 4, label: 'English (7th B)', subject: 'english', grade: '7th' },
      { day: 5, label: 'English (7th B)', subject: 'english', grade: '7th' },
    ],
  },
  {
    kind: 'class',
    block: 8,
    time: '12:20 – 12:55',
    startMin: 740,
    endMin: 775,
    cells: [
      { day: 1, label: 'Science (7th B)', subject: 'science', grade: '7th' },
      { day: 2, label: 'Social Studies (6th B)', subject: 'social', grade: '6th' },
      { day: 3, label: 'No Classes (Free)', subject: 'free' },
      { day: 4, label: 'No Classes (Free)', subject: 'free' },
      { day: 5, label: 'Workshop', subject: 'workshop' },
    ],
  },
  {
    kind: 'class',
    block: 9,
    time: '12:55 – 13:30',
    startMin: 775,
    endMin: 810,
    cells: [
      { day: 1, label: 'Science (7th B)', subject: 'science', grade: '7th' },
      { day: 2, label: 'Science (7th A)', subject: 'science', grade: '7th' },
      { day: 3, label: 'No Classes (Free)', subject: 'free' },
      { day: 4, label: 'No Classes (Free)', subject: 'free' },
      { day: 5, label: 'Workshop', subject: 'workshop' },
    ],
  },
];

/**
 * Designated Google Drive Folders & Active Notion Databases for Coordinator Review
 */
export const COORDINATOR_LINKS = {
  monthlyPlanningFolder: 'https://drive.google.com/drive/folders/19-h2h3urtZevvHI5rvEQGZ0XuKAUW5Rm',
  pudsFolder: 'https://drive.google.com/drive/folders/1xlEwc7QHibGwhZBIKgbJ_EP0grFcWdiT',
  topicsFolder: 'https://drive.google.com/drive/folders/1GnP7Ti_32UEdw-rbMMvirJ2yJg6UO25K',
  songsFolder: 'https://drive.google.com/drive/folders/16dY104R54FJCkuWO-BIxCPwg6gtRDBzd',
  tongueTwisterFolder: 'https://drive.google.com/drive/folders/14WzDLGgw3rmmzcvqr3SMlk7WdlKJxS8J',
  spellingFolder: 'https://drive.google.com/drive/folders/1KDBWXlf0rHtpVUKqeoCiMpOZMPQvjjSJ',
  scheduleFolder: 'https://drive.google.com/drive/folders/1j5AKdWqTRt7xGBf5qMBpJTlH7txpda0t',
  seventhEnglishFolder: 'https://drive.google.com/drive/folders/1l5VRWbi6jXvrHQqWrZThdnAbTRLwPBMB',
  gradesFolder: 'https://drive.google.com/drive/folders/1sifLaqVDkiZarm7euEljdMxIlneWIjw8',
  fifthSixthPlansFolder: 'https://drive.google.com/drive/folders/1rV8on7YtqkJi9R_Dy2RLcmq95UyL0LES',
  fifthSixthExamsFolder: 'https://drive.google.com/drive/folders/1X9bGwM1xCbOxFMye_dXWE-U7RpK_iCQz',
  scienceFolder: 'https://drive.google.com/drive/folders/1k7LN1hut-HrFtx2uAg7yZwqBJX3PtWKM',
  socialFolder: 'https://drive.google.com/drive/folders/1OLwRBzw4DTGc02ihWe6wA6N_dLnFQwHQ',
  notionStudentsDb: 'https://app.notion.com/p/435b8d3c21c48111b78dcc637c9dcf33',
  notionSpellingResultsDb: 'https://app.notion.com/p/435b8d3c21c4810d9cf3d79d6da457c8',
  notionSpellingWordsDb: 'https://app.notion.com/p/42bb8d3c21c48142b085c794b1db2e38',
  notionClassPlanningDb: 'https://app.notion.com/p/42bb8d3c21c480669a51c46074dbe16b',
  notionSupervisionDb: 'https://app.notion.com/p/42bb8d3c21c481fca8d1d3018dd6eeac',
  notionExamPrepDb: 'https://app.notion.com/p/42bb8d3c21c481599769d15fda829e4f',
  notionMonthlyRoutinesDb: 'https://app.notion.com/p/445b8d3c21c481c1a61afb61b5b12f00',
  notionDailyLogDb: 'https://app.notion.com/p/445b8d3c21c481ab9616fd88d1250c9d',
  examsFolder: 'https://drive.google.com/drive/folders/1X9bGwM1xCbOxFMye_dXWE-U7RpK_iCQz',
} as const;

/**
 * Cambridge A2 Flyers mock-exam scores (percentages) for 7th Grade.
 * Add one row per student after each mock exam; the Coordinator card,
 * charts and table update automatically. Empty = no mock scores recorded yet.
 */
export interface ExamTrainingResult {
  name: string;
  course: '7th A' | '7th B';
  listening: number;
  readingWriting: number;
  speaking: number;
}

export const EXAM_TRAINING_RESULTS: ExamTrainingResult[] = [];
