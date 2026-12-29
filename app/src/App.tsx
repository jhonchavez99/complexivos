import { useCallback, useEffect, useMemo, useState } from 'react';
import { CoordinatorTab } from './components/CoordinatorTab';
import { FestiveDoodles, SnowLayer } from './components/FestiveChrome';
import { GradeOverview } from './components/GradeOverview';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { ScienceSocialTab } from './components/ScienceSocialTab';
import { SpellingBeeTab } from './components/SpellingBeeTab';
import { EnglishDetailView, FlyersAndResourcesView } from './components/SubjectDetailView';
import { TeacherHubView } from './components/TeacherHubView';
import { FALLBACK_MONTHLY_ROUTINES, FALLBACK_PORTAL_DATA } from './data/fallbackData';
import { MASLOW_STUDENTS } from './data/maslowStudents';
import {
  fetchNotionClassPlanning,
  fetchNotionMonthlyRoutines,
  fetchNotionSpellingWords,
  toggleNotionSpellingWord,
} from './components/spelling-bee/storage';
import {
  GRADE_LABELS,
  GRADES,
  type DetailViewId,
  type GradeId,
  type PortalData,
  type ScreenMode,
  type TeacherToolId,
} from './types';
import { courseBelongsToGrade, filterNoticesForGrade } from './utils/format';

function parseHash(): { mode: ScreenMode; grade: GradeId; teacherTool: TeacherToolId } {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (hash === 'coordinator') return { mode: 'coordinator', grade: '7th', teacherTool: 'daily-log' };
  if (hash === 'teacher' || hash === 'registro') {
    return { mode: 'teacher', grade: '7th', teacherTool: 'daily-log' };
  }
  if (hash === 'wheel') return { mode: 'teacher', grade: '7th', teacherTool: 'wheel' };
  if (hash === 'schedule') return { mode: 'teacher', grade: '7th', teacherTool: 'schedule' };
  if (hash === 'students' || hash === '7th') {
    return { mode: 'grade', grade: '7th', teacherTool: 'daily-log' };
  }
  if (hash === '5th' || hash === '6th') {
    return { mode: 'grade', grade: hash, teacherTool: 'daily-log' };
  }
  return { mode: 'landing', grade: '7th', teacherTool: 'daily-log' };
}

export function App() {
  const initial = parseHash();
  const [data, setData] = useState<PortalData>(FALLBACK_PORTAL_DATA);
  const [screenMode, setScreenMode] = useState<ScreenMode>(initial.mode);
  const [activeGrade, setActiveGrade] = useState<GradeId>(initial.grade);
  const [teacherTool, setTeacherTool] = useState<TeacherToolId>(initial.teacherTool);
  const [detailView, setDetailView] = useState<DetailViewId>('overview');

  useEffect(() => {
    let active = true;
    const hydrateFromBridge = (bridgeUrl?: string) => {
      if (!bridgeUrl) return;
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
    };

    fetch('./data/portal-data.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: PortalData | null) => {
        const bridgeUrl =
          json?.meta?.notionBridgeUrl || FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;

        if (active && json && json.meta) {
          setData((prev) => ({
            ...FALLBACK_PORTAL_DATA,
            ...json,
            spellingBeeMaslow: prev.spellingBeeMaslow.some((w) => !w.id.startsWith('maslow-'))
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
        hydrateFromBridge(bridgeUrl);
      })
      .catch(() => {
        hydrateFromBridge(FALLBACK_PORTAL_DATA.meta.notionBridgeUrl);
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
      setTeacherTool(next.teacherTool);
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

  const handleOpenStudents = () => {
    setScreenMode('grade');
    setDetailView('overview');
    window.history.replaceState(null, '', `#${activeGrade}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCoordinator = () => {
    setScreenMode('coordinator');
    setDetailView('overview');
    window.history.replaceState(null, '', '#coordinator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTeacher = (tool: TeacherToolId = 'daily-log') => {
    setTeacherTool(tool);
    setScreenMode('teacher');
    setDetailView('overview');
    const targetHash = tool === 'wheel' ? '#wheel' : tool === 'schedule' ? '#schedule' : '#teacher';
    window.history.replaceState(null, '', targetHash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeacherTool = (tool: TeacherToolId) => {
    setTeacherTool(tool);
    const targetHash = tool === 'wheel' ? '#wheel' : tool === 'schedule' ? '#schedule' : '#teacher';
    window.history.replaceState(null, '', targetHash);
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
  const bridgeUrl = data.meta.notionBridgeUrl || FALLBACK_PORTAL_DATA.meta.notionBridgeUrl;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-light-on-background">
      <SnowLayer />
      <FestiveDoodles />

      {screenMode === 'landing' ? (
        <LandingView
          onOpenGrade={handleSelectGrade}
          onOpenCoordinator={handleOpenCoordinator}
          onOpenTeacher={() => handleOpenTeacher('daily-log')}
        />
      ) : isStandaloneTrainer ? (
        <SpellingBeeTab
          selectedGrade={activeGrade}
          maslowWords={activePracticeWords}
          students={data.students || MASLOW_STUDENTS}
          sheetsUrl={bridgeUrl || data.meta.spellingBeeSheetsUrl}
          contestDate={data.meta.contestDate}
          onBack={() => handleOpenDetail('overview')}
        />
      ) : (
        <>
          {/* Clean 3-Tab Top Bar: Students | Coordinator | Teacher */}
          <Header
            screenMode={screenMode}
            activeGrade={activeGrade}
            detailView={detailView}
            onGoLanding={handleGoLanding}
            onOpenStudents={handleOpenStudents}
            onOpenCoordinator={handleOpenCoordinator}
            onOpenTeacher={() => handleOpenTeacher(teacherTool)}
            onBackToGradeOverview={() => handleOpenDetail('overview')}
          />

          <main
            className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 ${
              screenMode === 'teacher' ? 'max-w-6xl' : 'max-w-4xl'
            }`}
          >
            {screenMode === 'teacher' ? (
              <TeacherHubView
                students={data.students || MASLOW_STUDENTS}
                classPlans={data.planificacion}
                notionBridgeUrl={bridgeUrl}
                activeTool={teacherTool}
                onSelectTool={handleSelectTeacherTool}
                onOpenCoordinator={handleOpenCoordinator}
              />
            ) : screenMode === 'coordinator' ? (
              <CoordinatorTab
                classPlans={data.planificacion}
                routine={data.rutinaMensual}
                routines={monthlyRoutines}
                maslowWords={data.spellingBeeMaslow}
                notionBridgeUrl={bridgeUrl}
                onToggleWordActive={handleToggleWordActive}
                onRefreshPlanning={handleRefreshPlanning}
                onRefreshRoutines={handleRefreshRoutines}
                onOpenSchedule={() => handleOpenTeacher('schedule')}
              />
            ) : (
              <div className="flex flex-col gap-6">
                {/* Compact Grade Switcher inside Students tab */}
                {detailView === 'overview' && (
                  <div className="flex justify-center">
                    <div
                      className="inline-flex flex-wrap items-center p-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant gap-1"
                      role="group"
                      aria-label="Select grade"
                    >
                      {GRADES.map((grade) => {
                        const isActive = activeGrade === grade;
                        return (
                          <button
                            key={grade}
                            type="button"
                            onClick={() => handleSelectGrade(grade)}
                            className={`px-4 py-1.5 rounded-full font-label text-xs sm:text-sm font-bold transition-colors ${
                              isActive
                                ? 'bg-light-primary text-light-on-primary'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {GRADE_LABELS[grade]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {detailView === 'overview' ? (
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
              </div>
            )}
          </main>
        </>
      )}
    </div>
  );
}

export default App;
