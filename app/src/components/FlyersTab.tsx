import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Headphones,
  MessageCircle,
  Printer,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GRADE_LABELS, type GradeId, type ResourceItem } from '../types';
import {
  formatShortDate,
  getResourceFileBadge,
  getResourcePrimaryUrl,
  matchesGrade,
  printResource,
} from '../utils/format';
import { speakEnglish } from '../data/wordDictionary';

interface FlyersTabProps {
  selectedGrade: GradeId;
  resources: ResourceItem[];
}

const EXAM_PARTS = [
  {
    icon: Headphones,
    title: 'Listening',
    meta: '25 min · 5 partes · 25 preguntas',
    description:
      'Comprensión auditiva de conversaciones cotidianas: unir nombres, completar notas cortas y colorear/identificar detalles.',
  },
  {
    icon: BookOpen,
    title: 'Reading & Writing',
    meta: '40 min · 7 partes · 44 preguntas',
    description:
      'Definiciones de vocabulario, diálogos, lectura de textos breves y redacción de una historia corta a partir de 3 imágenes.',
  },
  {
    icon: MessageCircle,
    title: 'Speaking',
    meta: '7–9 min · 4 partes · Individual',
    description:
      'Encontrar diferencias entre dos láminas, intercambiar información, narrar una secuencia visual y responder preguntas personales.',
  },
];

interface FlyersVocabCard {
  word: string;
  topic: string;
  meaning: string;
  exampleEn: string;
  exampleEs: string;
}

const FLYERS_VOCAB: FlyersVocabCard[] = [
  {
    word: 'backpack',
    topic: 'Travel & School',
    meaning: 'Mochila.',
    exampleEn: 'She packed her camera and map inside her backpack.',
    exampleEs: 'Ella guardó su cámara y mapa dentro de su mochila.',
  },
  {
    word: 'adventure',
    topic: 'Travel & School',
    meaning: 'Aventura.',
    exampleEn: 'Our school trip to the mountains was a great adventure.',
    exampleEs: 'Nuestro viaje escolar a las montañas fue una gran aventura.',
  },
  {
    word: 'environment',
    topic: 'Nature',
    meaning: 'Medio ambiente.',
    exampleEn: 'Recycling helps protect our environment every day.',
    exampleEs: 'Reciclar ayuda a proteger nuestro medio ambiente cada día.',
  },
  {
    word: 'astronaut',
    topic: 'Jobs',
    meaning: 'Astronauta.',
    exampleEn: 'The astronaut looked at planet Earth from space.',
    exampleEs: 'El astronauta miró al planeta Tierra desde el espacio.',
  },
  {
    word: 'whisper',
    topic: 'Actions',
    meaning: 'Susurrar (hablar muy bajito).',
    exampleEn: 'Please whisper when you are inside the library.',
    exampleEs: 'Por favor susurra cuando estés dentro de la biblioteca.',
  },
  {
    word: 'bridge',
    topic: 'Places',
    meaning: 'Puente.',
    exampleEn: 'We walked across the wooden bridge over the river.',
    exampleEs: 'Caminamos por el puente de madera sobre el río.',
  },
];

interface MiniQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanationEs: string;
}

const FLYERS_MINI_QUIZ: MiniQuestion[] = [
  {
    id: 'q1',
    prompt: 'You carry your books, lunch, and water bottle in this when you go to school.',
    options: ['a rucksack / backpack', 'a suitcase', 'a bridge'],
    answerIndex: 0,
    explanationEs: '“Rucksack / backpack” significa mochila escolar; “suitcase” es una maleta de viaje.',
  },
  {
    id: 'q2',
    prompt: 'Emma _____ to the museum with her class last Friday.',
    options: ['go', 'went', 'going'],
    answerIndex: 1,
    explanationEs: '“Last Friday” indica pasado simple, por eso usamos “went” (pasado de “go”).',
  },
  {
    id: 'q3',
    prompt: 'Look at those dark clouds! I think it _____ rain soon.',
    options: ['is going to', 'was', 'did'],
    answerIndex: 0,
    explanationEs: 'Usamos “is going to” para predicciones basadas en lo que vemos ahora.',
  },
  {
    id: 'q4',
    prompt: 'Which person repairs cars and bicycles in a garage?',
    options: ['a mechanic', 'a journalist', 'a dentist'],
    answerIndex: 0,
    explanationEs: '“Mechanic” es mecánico; vocabulario frecuente en Reading Part 1 de Flyers.',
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
    <div className="space-y-10 sm:space-y-12 fade-in">
      {/* Editorial Header */}
      <div className="space-y-2 border-b border-brand-borderLight pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
          Exámenes Internacionales · Cambridge English
        </p>
        <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
          Preparación Flyers A1
        </h2>
        <p className="text-sm sm:text-base text-brand-grayMuted max-w-2xl leading-relaxed">
          Estructura oficial del examen, vocabulario interactivo con audio, mini práctica didáctica
          y simulacros descargables para preparar a tu hijo/a paso a paso.
        </p>
      </div>

      {/* 3 Exam Parts Overview */}
      <section aria-label="Estructura del examen Flyers A1" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {EXAM_PARTS.map((part) => {
          const Icon = part.icon;
          return (
            <div key={part.title} className="saas-card p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-brand-grayMuted">{part.meta}</span>
              </div>
              <h3 className="text-lg font-semibold text-brand-dark tracking-tight">{part.title}</h3>
              <p className="text-sm text-brand-grayMuted leading-relaxed">{part.description}</p>
            </div>
          );
        })}
      </section>

      {/* Interactive Flyers Vocabulary Trainer */}
      <section aria-labelledby="flyers-vocab-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Vocabulario Didáctico Interactivo
            </p>
            <h3 id="flyers-vocab-heading" className="font-serif-title text-3xl text-brand-dark mt-0.5">
              Palabras clave de Flyers A1
            </h3>
          </div>
          <span className="text-xs text-brand-grayMuted">Haz clic para escuchar y ver ejemplo</span>
        </div>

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
                    speakEnglish(card.word, 0.9);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    active
                      ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                      : 'bg-white text-brand-dark border-brand-borderLight hover:border-brand-orange/60'
                  }`}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider block ${
                      active ? 'text-brand-orange' : 'text-brand-grayMuted'
                    }`}
                  >
                    {card.topic}
                  </span>
                  <span className="font-serif-title text-2xl block mt-1">{card.word}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 saas-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-orange">
                  {selectedVocab.topic}
                </span>
                <h4 className="font-serif-title text-4xl text-brand-dark mt-0.5">
                  {selectedVocab.word}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(selectedVocab.word, 0.9)}
                className="btn-orange-primary text-xs px-4"
              >
                <Volume2 className="w-4 h-4" />
                <span>Escuchar</span>
              </button>
            </div>

            <p className="text-sm text-brand-dark font-medium">
              <strong>Significado:</strong> {selectedVocab.meaning}
            </p>

            <div className="p-4 rounded-2xl bg-brand-bgLight border border-brand-borderLight space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-grayMuted">
                  Ejemplo tipo examen
                </span>
                <button
                  type="button"
                  onClick={() => speakEnglish(selectedVocab.exampleEn, 0.9)}
                  className="text-[11px] font-semibold text-brand-orange inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Oír frase</span>
                </button>
              </div>
              <p className="text-sm font-semibold text-brand-dark">“{selectedVocab.exampleEn}”</p>
              <p className="text-xs text-brand-grayMuted">{selectedVocab.exampleEs}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Didactic Mini Quiz */}
      <section aria-labelledby="flyers-quiz-heading" className="saas-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-borderLight pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
              Mini Práctica Rápida
            </p>
            <h3 id="flyers-quiz-heading" className="font-serif-title text-3xl text-brand-dark mt-0.5">
              Desafío Flyers A1 (Reading & Grammar)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {answeredCount > 0 && (
              <>
                <span className="px-3 py-1 rounded-full bg-brand-bgLight border border-brand-borderLight text-xs font-semibold text-brand-dark">
                  Puntaje: {score}/{FLYERS_MINI_QUIZ.length}
                </span>
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="btn-action text-xs px-3 py-1.5 min-h-[34px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {FLYERS_MINI_QUIZ.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.answerIndex;

            return (
              <div
                key={q.id}
                className="p-4 sm:p-5 rounded-2xl bg-brand-bgLight/70 border border-brand-borderLight space-y-3"
              >
                <p className="text-sm sm:text-base font-semibold text-brand-dark">
                  {qIdx + 1}. {q.prompt}
                </p>

                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, optIdx) => {
                    let style =
                      'bg-white text-brand-grayDark border-brand-borderLight hover:border-brand-dark/50';
                    if (isAnswered) {
                      if (optIdx === q.answerIndex) {
                        style = 'bg-emerald-600 text-white border-emerald-600';
                      } else if (optIdx === chosen) {
                        style = 'bg-red-500 text-white border-red-500';
                      } else {
                        style = 'bg-white/70 text-brand-grayMuted border-brand-borderLight opacity-60';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`flex items-start gap-2 text-xs leading-relaxed pt-1 ${
                      isCorrect ? 'text-emerald-800' : 'text-red-800'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <span>{q.explanationEs}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Notion-Powered Flyers A1 Materials & Mock Exams */}
      <section aria-labelledby="flyers-materials-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b border-brand-borderLight pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-grayMuted">
              Materiales desde Notion · {GRADE_LABELS[selectedGrade]}
            </p>
            <h3 id="flyers-materials-heading" className="font-serif-title text-3xl text-brand-dark mt-0.5">
              Simulacros y guías Flyers A1
            </h3>
          </div>
          <Award className="w-5 h-5 text-brand-orange shrink-0" />
        </div>

        {flyersResources.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-2">
            <FileText className="w-5 h-5 text-brand-grayMuted mx-auto" />
            <p className="text-sm font-semibold text-brand-dark">
              Aún no hay simulacros ni guías Flyers A1 cargadas para {GRADE_LABELS[selectedGrade]}.
            </p>
            <p className="text-xs text-brand-grayMuted max-w-md mx-auto">
              Cuando el docente agregue enlaces o PDFs con la materia <strong>Flyers A1</strong> o{' '}
              <strong>Exam Prep</strong> en Notion, aparecerán automáticamente aquí.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {flyersResources.map((item) => {
              const url = getResourcePrimaryUrl(item);
              const badge = getResourceFileBadge(item);
              return (
                <article
                  key={item.id}
                  className="saas-card saas-card-interactive p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-orange/10 text-brand-orange">
                        {item.tipo || 'Flyers A1'} · {badge}
                      </span>
                      {item.fecha && (
                        <time className="text-xs text-brand-grayMuted">
                          {formatShortDate(item.fecha)}
                        </time>
                      )}
                    </div>
                    <h4 className="text-base font-semibold text-brand-dark">{item.titulo}</h4>
                    {item.descripcion && (
                      <p className="text-sm text-brand-grayMuted leading-relaxed">
                        {item.descripcion}
                      </p>
                    )}
                  </div>

                  {url && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-brand-borderLight/70">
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
                        <span>{item.esLocal ? 'Descargar' : 'Abrir material'}</span>
                        {!item.esLocal && <ArrowUpRight className="w-3.5 h-3.5" />}
                      </a>
                      <button
                        type="button"
                        onClick={() => printResource(item)}
                        className="btn-action flex-1 text-xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-brand-orange" />
                        <span>Imprimir</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
