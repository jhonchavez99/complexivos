import { useEffect, useMemo, useState } from 'react';
import { CoordinatorTab } from './components/CoordinatorTab';
import { FestiveDoodles, SnowLayer } from './components/FestiveChrome';
import { FlyersTab } from './components/FlyersTab';
import { GradeOverview } from './components/GradeOverview';
import { Header } from './components/Header';
import { InteractiveLyricsCard } from './components/InteractiveLyricsCard';
import { ResourcesTab } from './components/ResourcesTab';
import { ScienceSocialTab } from './components/ScienceSocialTab';
import { SpellingBeeTab } from './components/SpellingBeeTab';
import { FALLBACK_PORTAL_DATA } from './data/fallbackData';
import {
  GRADES,
  type DetailViewId,
  type GradeId,
  type MainNavId,
  type PortalData,
} from './types';
import {
  courseBelongsToGrade,
  filterNoticesForGrade,
  matchesGrade,
} from './utils/format';

const GRADE_STORAGE_KEY = 'portal_padres_selected_grade';

function readInitialGrade(): GradeId {
  try {
    const saved = window.localStorage.getItem(GRADE_STORAGE_KEY);
    if (saved && (GRADES as readonly string[]).includes(saved)) {
      return saved as GradeId;
    }
  } catch {
    // Ignore storage unavailability
  }
  return '7th';
}

function parseHash(): { nav: MainNavId; detail: DetailViewId } {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (hash === 'coordinator') return { nav: 'coordinator', detail: 'overview' };
  if (hash === '5th' || hash === '6th' || hash === '7th') {
    return { nav: hash, detail: 'overview' };
  }
  return { nav: readInitialGrade(), detail: 'overview' };
}

export function App() {
  const initial = parseHash();
  const [data, setData] = useState<PortalData>(FALLBACK_PORTAL_DATA);
  const [activeNav, setActiveNav] = useState<MainNavId>(initial.nav);
  const [activeGrade, setActiveGrade] = useState<GradeId>(
    initial.nav === 'coordinator' ? readInitialGrade() : initial.nav
  );
  const [detailView, setDetailView] = useState<DetailViewId>(initial.detail);

  useEffect(() => {
    let active = true;
    fetch('./data/portal-data.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: PortalData | null) => {
        if (active && json && json.meta) {
          setData({
            ...FALLBACK_PORTAL_DATA,
            ...json,
            spellingBeeMaslow: Array.isArray(json.spellingBeeMaslow)
              ? json.spellingBeeMaslow
              : [],
          });
        }
      })
      .catch(() => {
        // Keep bundled snapshot silently
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectNav = (nav: MainNavId) => {
    setActiveNav(nav);
    setDetailView('overview');
    if (nav !== 'coordinator') {
      setActiveGrade(nav);
      try {
        window.localStorage.setItem(GRADE_STORAGE_KEY, nav);
      } catch {
        // Ignore storage unavailability
      }
    }
    const nextHash = `#${nav}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDetail = (view: DetailViewId) => {
    setDetailView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const gradePlans = useMemo(
    () => data.planificacion.filter((p) => courseBelongsToGrade(p.curso, activeGrade)),
    [data.planificacion, activeGrade]
  );

  const gradeNotices = useMemo(
    () => filterNoticesForGrade(data.avisos, activeGrade),
    [data.avisos, activeGrade]
  );

  const gradeResourceCount = useMemo(
    () => data.recursos.filter((r) => matchesGrade(r.cursos, activeGrade)).length,
    [data.recursos, activeGrade]
  );

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-light-on-background">
      {/* Stitch Falling Snow & Decorative Corner Doodles */}
      <SnowLayer />
      <FestiveDoodles />

      {/* Exact Stitch Single-Row Top Header: 5th Grade | 6th Grade | 7th Grade | Coordinator */}
      <Header
        activeNav={activeNav}
        activeGrade={activeGrade}
        detailView={detailView}
        onSelectNav={handleSelectNav}
        onBackToOverview={() => handleOpenDetail('overview')}
      />

      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {activeNav === 'coordinator' ? (
          <CoordinatorTab
            classPlans={data.planificacion}
            routine={data.rutinaMensual}
            maslowWords={data.spellingBeeMaslow}
            onOpenSpellingTrainer={() => {
              setActiveNav(activeGrade);
              setDetailView('spelling-bee');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : detailView === 'overview' ? (
          <GradeOverview
            grade={activeGrade}
            routine={data.rutinaMensual}
            classPlans={gradePlans}
            notices={gradeNotices}
            maslowWords={data.spellingBeeMaslow}
            resourceCount={gradeResourceCount}
            onOpenDetail={handleOpenDetail}
          />
        ) : detailView === 'lyrics' && data.rutinaMensual ? (
          <InteractiveLyricsCard routine={data.rutinaMensual} />
        ) : detailView === 'spelling-bee' ? (
          <SpellingBeeTab
            selectedGrade={activeGrade}
            maslowWords={data.spellingBeeMaslow}
            externalPlatformUrl={data.meta.spellingBeeUrl}
          />
        ) : detailView === 'flyers' ? (
          <FlyersTab selectedGrade={activeGrade} resources={data.recursos} />
        ) : detailView === 'science-social' ? (
          <ScienceSocialTab
            selectedGrade={activeGrade}
            classPlans={data.planificacion}
            resources={data.recursos}
          />
        ) : (
          <ResourcesTab selectedGrade={activeGrade} resources={data.recursos} />
        )}
      </main>
    </div>
  );
}

export default App;
