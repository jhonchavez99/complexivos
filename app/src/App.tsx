import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClassWheelView } from './components/ClassWheelView';
import { CoordinatorTab } from './components/CoordinatorTab';
import { FestiveDoodles, SnowLayer } from './components/FestiveChrome';
import { GradeOverview } from './components/GradeOverview';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { ScheduleView } from './components/ScheduleView';
import { ScienceSocialTab } from './components/ScienceSocialTab';
import { SpellingBeeTab } from './components/SpellingBeeTab';
import { EnglishDetailView, FlyersAndResourcesView } from './components/SubjectDetailView';
import { FALLBACK_MONTHLY_ROUTINES, FALLBACK_PORTAL_DATA } from './data/fallbackData';
import { MASLOW_STUDENTS } from './data/maslowStudents';
import {
  fetchNotionClassPlanning,
  fetchNotionMonthlyRoutines,
  fetchNotionSpellingWords,
  toggleNotionSpellingWord,
} from './components/spelling-bee/storage';
import type { DetailViewId, GradeId, PortalData, ScreenMode } from './types';
import { courseBelongsToGrade, filterNoticesForGrade } from './utils/format';

function parseHash(): { mode: ScreenMode; grade: GradeId } {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (hash === 'coordinator') return { mode: 'coordinator', grade: '7th' };
  if (hash === 'schedule') return { mode: 'schedule', grade: '7th' };
  if (hash === 'wheel') return { mode: 'wheel', grade: '7th' };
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
        const bridgeUrl =
          json?.meta?.notionBridgeUrl || FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;

        if (active && json && json.meta) {
          setData((prev) => ({
            ...FALLBACK_PORTAL_DATA,
            ...json,
            spellingBeeMaslow:
              prev.spellingBeeMaslow.some((w) => !w.id.startsWith('maslow-'))
                ? prev.spellingBeeMaslow
                : Array.isArray(json.spellingBeeMaslow) && json.spellingBeeMaslow.length > 0
                ? json.spellingBeeMaslow
                : FALLBACK_PORTAL_DATA.spellingBeeMaslow,
            students:
              Array.isArray(json.students) && json.students.length > 0
                ? json.students
                : MASLOW_STUDENTS,
          }));
        }

        if (bridgeUrl) {
          fetchNotionSpellingWords(bridgeUrl).then((liveWords) => {
            if (active && liveWords && liveWords.length > 0) {
              setData((prev) => ({ ...prev, spellingBeeMaslow: liveWords }));
            }
          });
          fetchNotionClassPlanning(bridgeUrl).then((livePlans) => {
            if (active && livePlans && livePlans.length > 0) {
              setData((prev) => ({ ...prev, planificacion: livePlans }));
            }
          });
          fetchNotionMonthlyRoutines(bridgeUrl).then((liveRoutines) => {
            if (active && liveRoutines && liveRoutines.length > 0) {
              const current =
                liveRoutines.find((r) => r.isCurrent) ||
                liveRoutines.find((r) => Boolean(r.cancion || r.tongueTwister)) ||
                liveRoutines[0];
              setData((prev) => ({
                ...prev,
                rutinasMensuales: liveRoutines,
                rutinaMensual: current,
              }));
            }
          });
        }
      })
      .catch(() => {
        const bridgeUrl = FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;
        if (bridgeUrl) {
          fetchNotionSpellingWords(bridgeUrl).then((liveWords) => {
            if (active && liveWords && liveWords.length > 0) {
              setData((prev) => ({ ...prev, spellingBeeMaslow: liveWords }));
            }
          });
          fetchNotionClassPlanning(bridgeUrl).then((livePlans) => {
            if (active && livePlans && livePlans.length > 0) {
              setData((prev) => ({ ...prev, planificacion: livePlans }));
            }
          });
          fetchNotionMonthlyRoutines(bridgeUrl).then((liveRoutines) => {
            if (active && liveRoutines && liveRoutines.length > 0) {
              const current =
                liveRoutines.find((r) => r.isCurrent) ||
                liveRoutines.find((r) => Boolean(r.cancion || r.tongueTwister)) ||
                liveRoutines[0];
              setData((prev) => ({
                ...prev,
                rutinasMensuales: liveRoutines,
                rutinaMensual: current,
              }));
            }
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setScreenMode(next.mode);
      setActiveGrade(next.grade);
      setDetailView('overview');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleRefreshRoutines = useCallback(async (): Promise<boolean> => {
    const bridgeUrl = data.meta.notionBridgeUrl || FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;
    const liveRoutines = await fetchNotionMonthlyRoutines(bridgeUrl);
    if (liveRoutines && liveRoutines.length > 0) {
      const current =
        liveRoutines.find((r) => r.isCurrent) ||
        liveRoutines.find((r) => Boolean(r.cancion || r.tongueTwister)) ||
        liveRoutines[0];
      setData((prev) => ({
        ...prev,
        rutinasMensuales: liveRoutines,
        rutinaMensual: current,
      }));
      return true;
    }
    return false;
  }, [data.meta.notionBridgeUrl]);

  const handleRefreshPlanning = useCallback(async (): Promise<boolean> => {
    const bridgeUrl = data.meta.notionBridgeUrl || FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;
    const livePlans = await fetchNotionClassPlanning(bridgeUrl);
    if (livePlans && livePlans.length > 0) {
      setData((prev) => ({ ...prev, planificacion: livePlans }));
      return true;
    }
    return false;
  }, [data.meta.notionBridgeUrl]);

  const handleToggleWordActive = async (wordId: string, nextActive: boolean) => {
    setData((prev) => ({
      ...prev,
      spellingBeeMaslow: prev.spellingBeeMaslow.map((w) =>
        w.id === wordId ? { ...w, active: nextActive } : w
      ),
    }));
    const ok = await toggleNotionSpellingWord(data.meta.notionBridgeUrl, wordId, nextActive);
    if (!ok) {
      // Revert if Notion write failed
      setData((prev) => ({
        ...prev,
        spellingBeeMaslow: prev.spellingBeeMaslow.map((w) =>
          w.id === wordId ? { ...w, active: !nextActive } : w
        ),
      }));
    }
  };

  const activePracticeWords = useMemo(
    () => data.spellingBeeMaslow.filter((w) => w.active !== false),
    [data.spellingBeeMaslow]
  );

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

  const handleOpenSchedule = () => {
    setScreenMode('schedule');
    setDetailView('overview');
    window.history.replaceState(null, '', '#schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWheel = () => {
    setScreenMode('wheel');
    setDetailView('overview');
    window.history.replaceState(null, '', '#wheel');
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

  const monthlyRoutines = useMemo(
    () =>
      Array.isArray(data.rutinasMensuales) && data.rutinasMensuales.length > 0
        ? data.rutinasMensuales
        : FALLBACK_MONTHLY_ROUTINES,
    [data.rutinasMensuales]
  );

  const isStandaloneTrainer = screenMode === 'grade' && detailView === 'spelling-bee';

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-light-on-background">
      {/* Stitch Falling Snow & 8 Corner Christmas Doodles */}
      <SnowLayer />
      <FestiveDoodles />

      {/* Screen 1: Stitch Landing Hub (3 Large Character Grade Cards) */}
      {screenMode === 'landing' ? (
        <LandingView
          onOpenGrade={handleSelectGrade}
          onOpenCoordinator={handleOpenCoordinator}
          onOpenSchedule={handleOpenSchedule}
          onOpenWheel={handleOpenWheel}
        />
      ) : isStandaloneTrainer ? (
        /* Screen 3: Holiday Spelling Bee Trainer (Hall of Fame First + Student Dropdown) */
        <SpellingBeeTab
          selectedGrade={activeGrade}
          maslowWords={activePracticeWords}
          students={data.students || MASLOW_STUDENTS}
          sheetsUrl={data.meta.notionBridgeUrl || data.meta.spellingBeeSheetsUrl}
          contestDate={data.meta.contestDate}
          onBack={() => handleOpenDetail('overview')}
        />
      ) : (
        <>
          {/* Stitch Header Bar: ← All Grades | 5th Grade · 6th Grade · 7th Grade · Coordinator · Schedule */}
          <Header
            screenMode={screenMode}
            activeGrade={activeGrade}
            detailView={detailView}
            onGoLanding={handleGoLanding}
            onSelectGrade={handleSelectGrade}
            onOpenCoordinator={handleOpenCoordinator}
            onOpenSchedule={handleOpenSchedule}
            onOpenWheel={handleOpenWheel}
            onBackToGradeOverview={() => handleOpenDetail('overview')}
          />

          <main
            className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 ${
              screenMode === 'wheel' ? 'max-w-6xl' : 'max-w-4xl'
            }`}
          >
            {screenMode === 'wheel' ? (
              <ClassWheelView students={data.students || MASLOW_STUDENTS} />
            ) : screenMode === 'schedule' ? (
              /* Screen 5: Stitch Live Weekly Class Schedule */
              <ScheduleView
                classPlans={data.planificacion}
                onOpenCoordinator={handleOpenCoordinator}
              />
            ) : screenMode === 'coordinator' ? (
              /* Screen 4: Stitch Coordinator Holiday Pass & Review */
              <CoordinatorTab
                classPlans={data.planificacion}
                routine={data.rutinaMensual}
                routines={monthlyRoutines}
                maslowWords={data.spellingBeeMaslow}
                notionBridgeUrl={data.meta.notionBridgeUrl}
                onToggleWordActive={handleToggleWordActive}
                onRefreshPlanning={handleRefreshPlanning}
                onRefreshRoutines={handleRefreshRoutines}
                onOpenSchedule={handleOpenSchedule}
              />
            ) : detailView === 'overview' ? (
              /* Screen 2: Stitch Grade Subject Cards + Spelling Bee Banner */
              <GradeOverview
                grade={activeGrade}
                maslowWords={activePracticeWords}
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
                routines={monthlyRoutines}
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
