import { Lock } from 'lucide-react';
import type { PortalMeta, TabId } from '../types';

interface HeaderProps {
  meta: PortalMeta;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  resourceCountForCourse: number;
}

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string }[] = [
  { id: 'inicio', label: 'Inicio', mobileLabel: 'Inicio' },
  { id: 'spelling-bee', label: 'Spelling Bee', mobileLabel: 'Spelling' },
  { id: 'flyers', label: 'Flyers A1', mobileLabel: 'Flyers' },
  { id: 'science-social', label: 'Science & Social', mobileLabel: 'Sci/Soc' },
  { id: 'recursos', label: 'Recursos', mobileLabel: 'Recursos' },
];

export function Header({
  meta,
  activeTab,
  onSelectTab,
  resourceCountForCourse,
}: HeaderProps) {
  const isCoordinator = activeTab === 'coordinator';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('inicio')}
          className="flex items-center gap-2 text-left focus:outline-none shrink-0"
        >
          <span
            className="w-8 h-8 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center text-sm font-bold shrink-0"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-[18px]">ac_unit</span>
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-bold text-base sm:text-lg tracking-tight text-light-on-surface">
              {meta.siteTitle}
            </span>
            <span className="font-bold text-sm sm:text-base text-light-primary">
              {meta.siteAccent}
            </span>
          </span>
        </button>

        {/* Desktop Stitch Segmented Pill Navigation */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center">
          <div className="inline-flex items-center p-1 rounded-full bg-light-background border border-light-outline-variant gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'recursos' && resourceCountForCourse > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full leading-none ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-light-primary-container text-light-primary'
                      }`}
                    >
                      {resourceCountForCourse}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Coordinator Passcode Gate Pill (exact Stitch top-right style) */}
        <button
          type="button"
          onClick={() => onSelectTab('coordinator')}
          className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-1.5 border shrink-0 ${
            isCoordinator
              ? 'bg-light-primary text-light-on-primary border-light-primary'
              : 'bg-light-background text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Coordinator</span>
        </button>
      </div>

      {/* Mobile 5-Column Segmented Pill Nav (Zero horizontal clipping) */}
      <div className="md:hidden border-t border-light-outline-variant/80 bg-light-surface-container-lowest px-2.5 py-2">
        <div className="max-w-5xl mx-auto grid grid-cols-5 gap-1 bg-light-background p-1 rounded-full border border-light-outline-variant">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[36px] px-1 py-1.5 rounded-full text-xs font-bold inline-flex items-center justify-center transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {item.mobileLabel}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
