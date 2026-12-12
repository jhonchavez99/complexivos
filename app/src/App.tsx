import { useEffect, useMemo, useState } from 'react';
import { CoordinatorTab } from './components/CoordinatorTab';
import { CourseSelector } from './components/CourseSelector';
import { FestiveDoodles, SnowLayer } from './components/FestiveChrome';
import { FlyersTab } from './components/FlyersTab';
import { Header } from './components/Header';
import { HomeTab } from './components/HomeTab';
import { ResourcesTab } from './components/ResourcesTab';
import { ScienceSocialTab } from './components/ScienceSocialTab';
import { SpellingBeeTab } from './components/SpellingBeeTab';
import { FALLBACK_PORTAL_DATA } from './data/fallbackData';
import { COURSES, type CourseId, type PortalData, type TabId } from './types';
import {
  filterNoticesForCourse,
  formatSyncDate,
  matchesCourse,
} from './utils/format';

const COURSE_STORAGE_KEY = 'portal_padres_selected_course';

function readInitialCourse(): CourseId {
  try {
    const saved = window.localStorage.getItem(COURSE_STORAGE_KEY);
    if (saved && (COURSES as readonly string[]).includes(saved)) {
      return saved as CourseId;
    }
  } catch {
    // Ignore storage unavailability
  }
  return '7mo A';
}

function readTabFromHash(): TabId {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (
    hash === 'spelling-bee' ||
    hash === 'flyers' ||
    hash === 'science-social' ||
    hash === 'recursos' ||
    hash === 'coordinator'
  ) {
    return hash;
  }
  return 'inicio';
}

export function App() {
  const [data, setData] = useState<PortalData>(FALLBACK_PORTAL_DATA);
  const [selectedCourse, setSelectedCourse] = useState<CourseId>(readInitialCourse);
  const [activeTab, setActiveTab] = useState<TabId>(readTabFromHash);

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
        // Keep bundled fallback snapshot silently
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectCourse = (course: CourseId) => {
    setSelectedCourse(course);
    try {
      window.localStorage.setItem(COURSE_STORAGE_KEY, course);
    } catch {
      // Ignore storage unavailability
    }
  };

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    const nextHash = tab === 'inicio' ? '#inicio' : `#${tab}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const courseNotices = useMemo(
    () => filterNoticesForCourse(data.avisos, selectedCourse),
    [data.avisos, selectedCourse]
  );

  const coursePlans = useMemo(
    () => data.planificacion.filter((p) => p.curso === selectedCourse),
    [data.planificacion, selectedCourse]
  );

  const resourceCountForCourse = useMemo(
    () => data.recursos.filter((r) => matchesCourse(r.cursos, selectedCourse)).length,
    [data.recursos, selectedCourse]
  );

  const syncedLabel = formatSyncDate(data.meta.lastSyncedAt);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-light-on-background">
      {/* Stitch Falling Snow & Decorative Corner Doodles */}
      <SnowLayer />
      <FestiveDoodles />

      <Header
        meta={data.meta}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        resourceCountForCourse={resourceCountForCourse}
      />

      <main className="relative z-10 flex-grow max-w-4xl w-full mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 space-y-10">
        {activeTab === 'inicio' && (
          <section className="space-y-6">
            <div className="space-y-3 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold tracking-wide">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  park
                </span>
                <span>5to a 7mo EGB · Portal Didáctico para Padres y Estudiantes</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-light-on-surface">
                Aprender en casa, claro y divertido.
              </h1>

              <p className="text-base text-light-on-surface-variant max-w-2xl leading-relaxed">
                Temas de clase, canción interactiva del mes (<em>Snowman</em> de Sia), Tongue
                Twister, preparación Flyers A1, material de Science &amp; Social y práctica de
                Spelling Bee.
              </p>
            </div>

            <div className="saas-card p-5 sm:p-6">
              <CourseSelector
                selectedCourse={selectedCourse}
                onSelectCourse={handleSelectCourse}
              />
            </div>
          </section>
        )}

        {activeTab === 'inicio' && (
          <HomeTab
            selectedCourse={selectedCourse}
            notices={courseNotices}
            classPlans={coursePlans}
            routine={data.rutinaMensual}
            contacts={data.contacto}
            resourceCount={resourceCountForCourse}
            onNavigateTab={handleSelectTab}
          />
        )}

        {activeTab === 'spelling-bee' && (
          <SpellingBeeTab
            selectedCourse={selectedCourse}
            maslowWords={data.spellingBeeMaslow}
            externalPlatformUrl={data.meta.spellingBeeUrl}
          />
        )}

        {activeTab === 'flyers' && (
          <FlyersTab selectedCourse={selectedCourse} resources={data.recursos} />
        )}

        {activeTab === 'science-social' && (
          <ScienceSocialTab
            selectedCourse={selectedCourse}
            classPlans={data.planificacion}
            resources={data.recursos}
          />
        )}

        {activeTab === 'recursos' && (
          <ResourcesTab
            selectedCourse={selectedCourse}
            resources={data.recursos}
            spellingBeeUrl={data.meta.spellingBeeUrl}
          />
        )}

        {activeTab === 'coordinator' && (
          <CoordinatorTab
            classPlans={data.planificacion}
            routine={data.rutinaMensual}
            maslowWords={data.spellingBeeMaslow}
            onNavigateTab={handleSelectTab}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-light-outline-variant bg-light-surface-container-lowest py-6 px-4 sm:px-6 text-sm text-light-on-surface-variant">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-light-on-surface">{data.meta.siteTitle}</span>
            <span className="font-bold text-light-primary">{data.meta.siteAccent}</span>
            <span className="opacity-40 mx-1">·</span>
            <span>5to A a 7mo B</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span>Conectado a Notion</span>
            {syncedLabel && (
              <>
                <span className="opacity-40">|</span>
                <span>Actualizado: {syncedLabel}</span>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
