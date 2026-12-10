import {
  ArrowUpRight,
  BookCheck,
  Clock,
  Link2,
  Mail,
} from 'lucide-react';
import type { ContactItem } from '../types';

interface ContactTabProps {
  items: ContactItem[];
}

function getTypeIcon(tipo: string) {
  switch (tipo) {
    case 'Contacto':
      return Mail;
    case 'Horario':
      return Clock;
    case 'Regla de Clase':
      return BookCheck;
    default:
      return Link2;
  }
}

export function ContactTab({ items }: ContactTabProps) {
  const sorted = [...items].sort((a, b) => a.orden - b.orden);

  return (
    <div className="space-y-8 sm:space-y-10 fade-in">
      <div className="space-y-2 border-b border-brand-borderLight pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-orange">
          Comunicación y Guías
        </p>
        <h2 className="font-serif-title text-4xl sm:text-5xl text-brand-dark leading-tight">
          Información y contacto
        </h2>
        <p className="text-sm sm:text-base text-brand-grayMuted max-w-2xl leading-relaxed">
          Canales oficiales, horarios de atención y recomendaciones clave para padres de familia de
          5to A a 7mo B EGB.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="saas-card p-10 text-center text-sm text-brand-grayMuted">
          No hay información de contacto publicada todavía.
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((item) => {
            const Icon = getTypeIcon(item.tipo);
            return (
              <div
                key={item.id}
                className="saas-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-bgLight border border-brand-borderLight flex items-center justify-center shrink-0 text-brand-orange mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-grayMuted block">
                      {item.tipo}
                    </span>
                    <h3 className="text-base font-semibold text-brand-dark tracking-tight">
                      {item.elemento}
                    </h3>
                    {item.detalle && (
                      <p className="text-sm text-brand-grayMuted leading-relaxed">
                        {item.detalle}
                      </p>
                    )}
                  </div>
                </div>

                {item.enlace && (
                  <a
                    href={item.enlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-action shrink-0 self-start sm:self-center"
                  >
                    <span>Abrir</span>
                    <ArrowUpRight className="w-4 h-4 text-brand-orange" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
