import { useEffect, useMemo, useState } from 'react';
import { CoordinatorTab } from './components/CoordinatorTab';
import { FestiveDoodles, SnowLayer } from './components/FestiveChrome';
import { GradeOverview } from './components/GradeOverview';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { ScienceSocialTab } from './components/ScienceSocialTab';
import { SpellingBeeTab } from './components/SpellingBeeTab';
import { EnglishDetailView, FlyersAndResourcesView } from './components/SubjectDetailView';
import { FALLBACK_PORTAL_DATA } from './data/fallbackData';
import type { DetailViewId, GradeId, PortalData, ScreenMode } from './types';
import { courseBelongsToGrade, filterNoticesForGrade } from './utils/format';

function parseHash(): { mode: ScreenMode; grade: GradeId } {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (hash === 'coordinator') return { mode: 'coordinator', grade: '7th' };
  if (hash === '5th' || hash === '6th' || hash === '7th') {
    return { mode: 'grade', grade: hash };
  }
  return { mode: 'landing', grade: '7th' };
}

export function App() {
  const initial = parseHash();
  const [data, setData] = useState<PortalData>(FALLBACK_PORTAL_DATA);
  const [screenMode, setScreenMode] = useState<ScreenMode>(initial.mode);
  const [activeGrade, setActiveGrade] = useState<GradeId>(initial.grade);
  const [detailView, setDetailView] = useState<DetailViewId>('overview');

  useEffect(() => {
    let active = true;
    fetch('./data/portal-data.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: PortalData | null) => {
        if (active && json && json.meta) {
          setData({
            ...FALLBACK_PORTAL_DATA,
            ...json,
            spellingBeeMaslow:
              Array.isArray(json.spellingBeeMaslow) && json.spellingBeeMaslow.length > 0
                ? json.spellingBeeMaslow
                : FALLBACK_PORTAL_DATA.spellingBeeMaslow,
          });
        }
      })
      .catch(() => {
        // Keep bundled fallback snapshot silently
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGoLanding = () => {
    setScreenMode('landing');
    setDetailView('overview');
    window.history.replaceState(null, '', '#');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGrade = (grade: GradeId) => {
    setActiveGrade(grade);
    setScreenMode('grade');
    setDetailView('overview');
    window.history.replaceState(null, '', `#${grade}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCoordinator = () => {
    setScreenMode('coordinator');
    setDetailView('overview');
    window.history.replaceState(null, '', '#coordinator');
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

  const isStandaloneTrainer = screenMode === 'grade' && detailView === 'spelling-bee';

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-light-on-background">
      {/* Exact Stitch Falling Snow & 8 Corner Christmas Doodles */}
      <SnowLayer />
      <FestiveDoodles />

      {/* Screen 1: Exact Stitch Landing Hub (3 Large Character Grade Cards) */}
      {screenMode === 'landing' ? (
        <LandingView
          onOpenGrade={handleSelectGrade}
          onOpenCoordinator={handleOpenCoordinator}
        />
      ) : isStandaloneTrainer ? (
        /* Screen 3: Exact Stitch Centered Single-Card Spelling Bee Trainer */
        <SpellingBeeTab
          selectedGrade={activeGrade}
          maslowWords={data.spellingBeeMaslow}
          sheetsUrl={data.meta.notionBridgeUrl || data.meta.spellingBeeSheetsUrl}
          contestDate={data.meta.contestDate}
          onBack={() => handleOpenDetail('overview')}
        />
      ) : (
        <>
          {/* Exact Stitch Header Bar: ← All Grades | 5th Grade · 6th Grade · 7th Grade · Coordinator */}
          <Header
            screenMode={screenMode}
            activeGrade={activeGrade}
            detailView={detailView}
            onGoLanding={handleGoLanding}
            onSelectGrade={handleSelectGrade}
            onOpenCoordinator={handleOpenCoordinator}
            onBackToGradeOverview={() => handleOpenDetail('overview')}
          />

          <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            {screenMode === 'coordinator' ? (
              /* Screen 4: Exact Stitch Coordinator Holiday Pass & Review */
              <CoordinatorTab
                classPlans={data.planificacion}
                routine={data.rutinaMensual}
                maslowWords={data.spellingBeeMaslow}
                notionBridgeUrl={data.meta.notionBridgeUrl}
                onOpenSpellingTrainer={() => {
                  setActiveGrade('7th');
                  setScreenMode('grade');
                  setDetailView('spelling-bee');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : detailView === 'overview' ? (
              /* Screen 2: Exact Stitch Grade Subject Cards + Spelling Bee Banner */
              <GradeOverview
                grade={activeGrade}
                maslowWords={data.spellingBeeMaslow}
                notices={gradeNotices}
                onOpenDetail={handleOpenDetail}
              />
            ) : detailView === 'science' ? (
              <ScienceSocialTab
                key={`science-${activeGrade}`}
                selectedGrade={activeGrade}
                classPlans={data.planificacion}
                resources={data.recursos}
                initialArea="Science"
              />
            ) : detailView === 'social' ? (
              <ScienceSocialTab
                key={`social-${activeGrade}`}
                selectedGrade={activeGrade}
                classPlans={data.planificacion}
                resources={data.recursos}
                initialArea="Social Studies"
              />
            ) : detailView === 'english' ? (
              <EnglishDetailView
                grade={activeGrade}
                routine={data.rutinaMensual}
                classPlans={gradePlans}
                notices={gradeNotices}
              />
            ) : (
              <FlyersAndResourcesView grade={activeGrade} resources={data.recursos} />
            )}
          </main>
        </>
      )}
    </div>
  );
}

export default App;
