import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Headphones,
  MessageCircle,
  Printer,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { GradeId, ResourceItem } from '../types';
import {
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  matchesGrade,
  printResource,
} from '../utils/format';
import { speakUK } from '../data/wordDictionary';
import { FLYERS_EXAM_STRATEGIES } from '../data/maslowCurriculum';

interface FlyersTabProps {
  selectedGrade: GradeId;
  resources: ResourceItem[];
}

const EXAM_PARTS = [
  {
    icon: Headphones,
    title: 'Listening',
    meta: '25 min · 5 parts · 25 questions',
  },
  {
    icon: BookOpen,
    title: 'Reading & Writing',
    meta: '40 min · 7 parts · 44 questions',
  },
  {
    icon: MessageCircle,
    title: 'Speaking',
    meta: '7–9 min · 4 parts',
  },
];

interface FlyersVocabCard {
  word: string;
  topic: string;
  meaning: string;
  exampleEn: string;
}

const FLYERS_VOCAB: FlyersVocabCard[] = [
  {
    word: 'rucksack',
    topic: 'Travel',
    meaning: 'A bag carried on your back (backpack).',
    exampleEn: 'She packed her camera and map inside her rucksack.',
  },
  {
    word: 'adventure',
    topic: 'Travel',
    meaning: 'An exciting or unusual experience.',
    exampleEn: 'Our school trip to the mountains was a great adventure.',
  },
  {
    word: 'environment',
    topic: 'Nature',
    meaning: 'The natural world around us.',
    exampleEn: 'Recycling helps protect our environment every day.',
  },
  {
    word: 'astronaut',
    topic: 'Jobs',
    meaning: 'A person trained to travel in space.',
    exampleEn: 'The astronaut looked at planet Earth from space.',
  },
  {
    word: 'whisper',
    topic: 'Actions',
    meaning: 'To speak very quietly.',
    exampleEn: 'Please whisper when you are inside the library.',
  },
  {
    word: 'bridge',
    topic: 'Places',
    meaning: 'A structure built over a river or road.',
    exampleEn: 'We walked across the wooden bridge over the river.',
  },
];

interface MiniQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const FLYERS_MINI_QUIZ: MiniQuestion[] = [
  {
    id: 'q1',
    prompt: 'You carry your books and lunch in this when you go to school.',
    options: ['a rucksack', 'a suitcase', 'a bridge'],
    answerIndex: 0,
    explanation: '"Rucksack" is a school backpack.',
  },
  {
    id: 'q2',
    prompt: 'Emma _____ to the museum with her class last Friday.',
    options: ['go', 'went', 'going'],
    answerIndex: 1,
    explanation: '"Last Friday" uses the past simple form "went".',
  },
  {
    id: 'q3',
    prompt: 'Look at those dark clouds! I think it _____ rain soon.',
    options: ['is going to', 'was', 'did'],
    answerIndex: 0,
    explanation: 'Use "is going to" for predictions with clear evidence.',
  },
  {
    id: 'q4',
    prompt: 'Which person repairs cars and bicycles in a garage?',
    options: ['a mechanic', 'a journalist', 'a dentist'],
    answerIndex: 0,
    explanation: 'A mechanic repairs engines and vehicles.',
  },
];

export function FlyersTab({ selectedGrade, resources }: FlyersTabProps) {
  const [selectedVocab, setSelectedVocab] = useState<FlyersVocabCard>(FLYERS_VOCAB[0]);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const flyersResources = useMemo(
    () =>
      resources.filter((r) => {
        const isFlyers =
          r.materia === 'Flyers A1' ||
          r.materia === 'Exam Prep' ||
          r.tipo === 'Simulacro';
        return isFlyers && matchesGrade(r.cursos, selectedGrade);
      }),
    [resources, selectedGrade]
  );

  const answeredCount = Object.keys(answers).length;
  const score = FLYERS_MINI_QUIZ.reduce(
    (acc, q) => (answers[q.id] === q.answerIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-8 fade-in">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-light-on-surface">
        Flyers A1
      </h1>

      {/* 3 Exam Parts */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {EXAM_PARTS.map((part) => {
          const Icon = part.icon;
          return (
            <div key={part.title} className="saas-card p-6 space-y-2">
              <div className="w-9 h-9 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-light-on-surface">{part.title}</h2>
              <p className="text-sm text-light-on-surface-variant">{part.meta}</p>
            </div>
          );
        })}
      </section>

      {/* Real Cambridge A2 Flyers Exam Folder Strategies */}
      <section className="saas-card p-6 sm:p-8 space-y-4">
        <h2 className="font-headline text-2xl font-bold text-light-on-surface">
          Exam Training Guide (A2 Flyers)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FLYERS_EXAM_STRATEGIES.map((item) => (
            <div
              key={item.section}
              className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1"
            >
              <h3 className="text-sm font-bold text-light-primary">{item.section}</h3>
              <p className="text-xs text-light-on-surface-variant leading-relaxed">{item.tips}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Vocabulary (UK Audio) */}
      <section className="space-y-4">
        <h2 className="font-headline text-2xl font-bold text-light-on-surface">Vocabulary</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {FLYERS_VOCAB.map((card) => {
              const active = selectedVocab.word === card.word;
              return (
                <button
                  key={card.word}
                  type="button"
                  onClick={() => {
                    setSelectedVocab(card);
                    speakUK(card.word, 0.9);
                  }}
                  className={`p-4 rounded-md border text-left transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider block ${
                      active ? 'text-white/80' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {card.topic}
                  </span>
                  <span className="font-headline text-lg font-bold block mt-0.5">{card.word}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 saas-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
                  {selectedVocab.topic}
                </span>
                <h3 className="font-display text-3xl font-bold text-light-on-surface mt-0.5">
                  {selectedVocab.word}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => speakUK(selectedVocab.word, 0.9)}
                className="btn-orange-primary text-xs px-4 py-2 min-h-[38px]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen (UK)</span>
              </button>
            </div>

            <p className="text-sm font-bold text-light-on-surface">{selectedVocab.meaning}</p>

            <div className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
                  Example
                </span>
                <button
                  type="button"
                  onClick={() => speakUK(selectedVocab.exampleEn, 0.9)}
                  className="text-xs font-bold text-light-primary inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm font-bold text-light-on-surface">“{selectedVocab.exampleEn}”</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mini Quiz */}
      <section className="saas-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
          <h2 className="font-headline text-2xl font-bold text-light-on-surface">Quick Practice</h2>

          {answeredCount > 0 && (
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
                Score: {score}/{FLYERS_MINI_QUIZ.length}
              </span>
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="btn-action text-xs px-3 py-1.5 min-h-[34px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {FLYERS_MINI_QUIZ.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.answerIndex;

            return (
              <div
                key={q.id}
                className="p-4 rounded-md bg-light-background border border-light-outline-variant space-y-3"
              >
                <p className="text-sm sm:text-base font-bold text-light-on-surface">
                  {qIdx + 1}. {q.prompt}
                </p>

                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, optIdx) => {
                    let style =
                      'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary';
                    if (isAnswered) {
                      if (optIdx === q.answerIndex) {
                        style = 'bg-light-secondary text-light-on-secondary border-light-secondary';
                      } else if (optIdx === chosen) {
                        style = 'bg-light-error text-white border-light-error';
                      } else {
                        style = 'bg-white/70 text-light-on-surface-variant border-light-outline-variant opacity-60';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      isCorrect ? 'text-light-secondary' : 'text-light-error'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Mock Exams & Guides from Notion */}
      {flyersResources.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-headline text-2xl font-bold text-light-on-surface">
            Practice Sheets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {flyersResources.map((item) => {
              const url = getResourcePrimaryUrl(item);
              const badge = getResourceFileBadge(item);
              return (
                <article key={item.id} className="saas-card p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-light-primary-container text-light-on-primary-container">
                        {badge}
                      </span>
                      {item.fecha && (
                        <time className="text-xs text-light-on-surface-variant">
                          {formatShortDate(item.fecha)}
                        </time>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-light-on-surface">{item.titulo}</h3>
                    {item.descripcion && (
                      <p className="text-sm text-light-on-surface-variant">{item.descripcion}</p>
                    )}
                  </div>

                  {url && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-light-outline-variant">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-orange-primary flex-1 text-xs"
                      >
                        {item.esLocal ? (
                          <Download className="w-3.5 h-3.5" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5" />
                        )}
                        <span>{item.esLocal ? 'Download' : 'Open'}</span>
                        {!item.esLocal && <ArrowUpRight className="w-3.5 h-3.5" />}
                      </a>
                      <button
                        type="button"
                        onClick={() => printResource(item)}
                        className="btn-action flex-1 text-xs"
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
        </section>
      )}
    </div>
  );
}
