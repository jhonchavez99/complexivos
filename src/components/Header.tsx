import { ArrowUpRight } from 'lucide-react';
import type { PortalMeta, TabId } from '../types';

interface HeaderProps {
  meta: PortalMeta;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  resourceCountForCourse: number;
}

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string }[] = [
  { id: 'inicio', label: 'Mi Curso', mobileLabel: 'Mi Curso' },
  { id: 'recursos', label: 'Recursos', mobileLabel: 'Recursos' },
  { id: 'spelling-bee', label: 'Spelling Bee', mobileLabel: 'Spelling' },
  { id: 'contacto', label: 'Contacto', mobileLabel: 'Contacto' },
];

export function Header({
  meta,
  activeTab,
  onSelectTab,
  resourceCountForCourse,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-brand-borderLight">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Editorial Brand Wordmark (mirrors complexivos typography) */}
        <button
          type="button"
          onClick={() => onSelectTab('inicio')}
          className="flex items-baseline gap-1.5 text-left group focus:outline-none"
        >
          <span className="font-sans font-extrabold text-base sm:text-lg tracking-tight text-brand-dark">
            {meta.siteTitle}
          </span>
          <span className="font-serif-title italic text-brand-orange text-xl sm:text-2xl leading-none">
            {meta.siteAccent}
          </span>
        </button>

        {/* Desktop Minimal Navigation */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7 text-sm">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 font-medium transition-colors inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'text-brand-dark font-semibold'
                    : 'text-brand-grayMuted hover:text-brand-dark'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'recursos' && resourceCountForCourse > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-brand-orange/10 text-brand-orange leading-none">
                    {resourceCountForCourse}
                  </span>
                )}
                {isActive && (
                  <span className="absolute -bottom-[25px] left-0 right-0 h-[2px] bg-brand-orange rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Direct CTA to Spelling Bee Practice Platform */}
        <a
          href={meta.spellingBeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold px-3.5 py-2 border border-brand-borderLight rounded-full hover:border-brand-dark transition-all text-brand-dark inline-flex items-center gap-1.5 bg-white shrink-0"
          title="Abrir plataforma de práctica Spelling Bee"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
          <span className="hidden xs:inline sm:inline">Spelling Bee</span>
          <span className="xs:hidden sm:hidden">Practicar</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-brand-grayMuted" />
        </a>
      </div>

      {/* Mobile Segmented Control — all 4 tabs visible with zero clipping */}
      <div className="md:hidden border-t border-brand-borderLight/70 bg-white/95 px-3 py-2">
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-1 bg-brand-bgLight p-1 rounded-full border border-brand-borderLight">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[36px] px-1.5 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-brand-dark text-white shadow-sm'
                    : 'text-brand-grayMuted hover:text-brand-dark bg-transparent'
                }`}
              >
                <span>{item.mobileLabel}</span>
                {item.id === 'recursos' && resourceCountForCourse > 0 && (
                  <span
                    className={`px-1 py-0.5 text-[9px] rounded-full leading-none ${
                      isActive
                        ? 'bg-brand-orange text-white'
                        : 'bg-brand-orange/10 text-brand-orange'
                    }`}
                  >
                    {resourceCountForCourse}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
