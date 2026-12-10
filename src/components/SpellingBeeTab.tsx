import { ArrowUpRight, Headphones, Keyboard, Smartphone, Sparkles } from 'lucide-react';
import type { CourseId } from '../types';

interface SpellingBeeTabProps {
  selectedCourse: CourseId;
  spellingBeeUrl: string;
}

const STEPS = [
  {
    icon: Headphones,
    title: '1. Escucha la pronunciación',
    description:
      'Cada palabra cuenta con audio en inglés para que el estudiante reconozca el sonido correcto antes de deletrear.',
  },
  {
    icon: Keyboard,
    title: '2. Practica letra por letra',
    description:
      'El estudiante escribe o deletrea cada palabra y recibe retroalimentación inmediata para reforzar su memoria.',
  },
  {
    icon: Smartphone,
    title: '3. Desde cualquier dispositivo',
    description:
      'Funciona directamente en celular, tablet o computadora sin necesidad de instalar aplicaciones ni crear cuentas.',
  },
];

export function SpellingBeeTab({
  selectedCourse,
  spellingBeeUrl,
}: SpellingBeeTabProps) {
  const isSeventhGrade = selectedCourse.startsWith('7mo');

  return (
    <div className="space-y-8 sm:space-y-10 fade-in">
      {/* Main Minimalist Editorial Feature Card */}
      <section className="saas-card p-7 sm:p-12 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-orange/10 text-brand-orange text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Plataforma Oficial de Práctica</span>
        </div>

        <div className="space-y-3 max-w-2xl mx-auto">
          <h2 className="font-serif-title text-4xl sm:text-6xl text-brand-dark leading-[1.08] tracking-tight">
            Spelling Bee Practice
          </h2>
          <p className="text-sm sm:text-base text-brand-grayMuted leading-relaxed">
            Entrenamiento diario de vocabulario, pronunciación y deletreo en inglés. Ideal para
            practicar 10 minutos al día en casa junto a los padres.
          </p>
        </div>

        {isSeventhGrade && (
          <p className="text-xs font-medium text-brand-grayDark bg-brand-bgLight border border-brand-borderLight rounded-full px-4 py-2 inline-block">
            Curso activo: <strong>{selectedCourse}</strong> · Lista oficial de 77 palabras disponible
          </p>
        )}

        <div className="pt-2 flex flex-col items-center gap-3">
          <a
            href={spellingBeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-orange-primary px-8 py-3.5 text-sm sm:text-base"
          >
            <span>Ir a la plataforma de Spelling Bee</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
          <span className="text-xs text-brand-grayMuted">
            Se abrirá en una nueva pestaña · {spellingBeeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
          </span>
        </div>
      </section>

      {/* 3 Minimalist Parent Guidance Steps */}
      <section aria-label="Cómo practicar en casa" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="saas-card p-6 space-y-3">
              <div className="w-9 h-9 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center text-brand-orange">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-brand-dark tracking-tight">
                {step.title}
              </h3>
              <p className="text-sm text-brand-grayMuted leading-relaxed">
                {step.description}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
