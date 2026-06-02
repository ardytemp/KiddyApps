import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { AssessmentScale } from '../../types';
import { OrganismHeader } from './OrganismHeader';
import { BottomNavigation } from './BottomNavigation';
import { OrganismStudentManager } from './OrganismStudentManager';
import { useCurriculum } from '../../context/CurriculumContext';
import { ASPECTS } from '../../constants';
import { APP_MODULES, getModuleById } from '../../registry/appModules';
import { ModuleShell } from './ModuleShell';
import { PermissionProvider, usePermissions } from '../../context/PermissionContext';
import { LoadingSplash } from './LoadingSplash';

export const AuthenticatedApp = ({ appData, navigation, showSplash }: any) => {
  return (
    <PermissionProvider>
      <AuthenticatedAppContent appData={appData} navigation={navigation} showSplash={showSplash} />
    </PermissionProvider>
  );
};

const AuthenticatedAppContent = ({ appData, navigation, showSplash }: any) => {
  const { aspects: curr } = useCurriculum();
  const aspects = curr.length > 0 ? curr : ASPECTS;
  const { students, setStudents, assessments, setAssessments, narratives, setNarratives, events, setEvents, tasks, setTasks, isLoaded, isSyncing, syncStatus, syncErrors, lastSaved, syncProgress, currentSyncItem, triggerSync } = appData;
  const { userRole } = usePermissions();
  const { view, setView, activeStudentId, setActiveStudentId, activeAspectIndex, setActiveAspectIndex, isSidebarOpen, setIsSidebarOpen, isSettingsOpen, setIsSettingsOpen, navigateToStudent, navigateToModule, backToDashboard, backToStudents, onNarrativesChange } = navigation;
  const [sidebarAddMode, setSidebarAddMode] = React.useState(false);

  // High contrast role-switching transition screen handler
  const [roleSplash, setRoleSplash] = React.useState(false);
  const lastRoleRef = React.useRef(userRole);

  React.useEffect(() => {
    if (userRole && lastRoleRef.current !== userRole) {
      lastRoleRef.current = userRole;
      setRoleSplash(true);
      setView("dashboard");
      setActiveStudentId(null);
      const timer = setTimeout(() => {
        setRoleSplash(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [userRole]);

  const activeStudent = React.useMemo(() => 
    students.find((s: any) => s.id === activeStudentId),
  [students, activeStudentId]);
  
  // Dynamic process flow based on modules that require student
  const studentModules = APP_MODULES.filter(m => m.requiresStudent).sort((a, b) => (a.order || 0) - (b.order || 0));
  const processFlow: string[] = studentModules.map(m => m.id);
  
  const handleNext = () => {
    const currentIndex = processFlow.indexOf(view);
    if (currentIndex < processFlow.length - 1) {
      setView(processFlow[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    const currentIndex = processFlow.indexOf(view);
    if (currentIndex > 0) {
      setView(processFlow[currentIndex - 1]);
    } else if (currentIndex === 0) {
      backToStudents();
    }
  };

  const getProgress = (sid: string) => {
    const studentAssess = assessments[sid]; if (!studentAssess) return 0;
    let filled = 0, total = 0;
    aspects.forEach(a => {
        total += a.indicators.length;
        const indicatorsInAspect = a.indicators.map(i => i.id);
        const scoredInAspect = Object.keys(studentAssess[a.id] || {}).filter(key => indicatorsInAspect.includes(key));
        filled += scoredInAspect.length;
    });
    const progress = total > 0 ? (filled / total) * 100 : 0;
    return Math.min(100, progress);
  };

  const activeModule = getModuleById(view);

  const handleScoreChange = (indicatorId: string, score: AssessmentScale, aspectId?: string) => {
      if (!activeStudentId || !aspectId) return;
      setAssessments((prev: any) => ({
          ...prev,
          [activeStudentId]: {
              ...(prev[activeStudentId] || {}),
              [aspectId]: {
                  ...(prev[activeStudentId]?.[aspectId] || {}),
                  [indicatorId]: score
              }
          }
      }));
  };

  // Modularize Props Injection
  const moduleProps: any = {
      students,
      setStudents,
      assessments,
      setAssessments,
      narratives,
      setNarratives,
      aspects,
      activeStudentId,
      activeStudent,
      student: activeStudent,
      onSelectStudent: navigateToStudent,
      onViewStudents: () => navigateToModule("students", false),
      getStudentProgress: getProgress,
      onAddStudent: () => {
          setSidebarAddMode(true);
          setIsSidebarOpen(true);
      },
      onEditStudent: (s: any) => {
          setStudents((prev: any) => prev.map((old: any) => old.id === s.id ? s : old));
      },
      onDeleteStudent: (id: any) => setStudents((prev: any) => prev.filter((s: any) => s.id !== id)),
      setView: (v: string) => {
        const mod = getModuleById(v);
        navigateToModule(v, mod?.requiresStudent);
      },
      onOpenSettings: () => navigateToModule('settings', false),
      activeAspectIndex,
      onAspectChange: setActiveAspectIndex,
      scores: assessments[activeStudentId] || {},
      allScores: assessments[activeStudentId] || {},
      onScoreChange: handleScoreChange,
      savedNarratives: narratives[activeStudentId] || {},
      onNarrativesChange: (n: any) => setNarratives({...narratives, [activeStudentId]: n}),
      globalProgress: activeStudentId ? getProgress(activeStudentId) : 0,
      events,
      setEvents,
      tasks,
      setTasks,
  };

  return (
    <div className="min-h-[100dvh] w-full font-sans flex flex-col relative bg-slate-50">
      <AnimatePresence>{(!isLoaded || showSplash || roleSplash) && <LoadingSplash splashOnly={showSplash} userRole={userRole} />}</AnimatePresence>
      
      
      {/* Sidebar overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-[70] flex">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => {
              setIsSidebarOpen(false);
              setSidebarAddMode(false);
            }} />
            <motion.div initial={{ x: -400 }} animate={{ x: 0 }} exit={{ x: -400 }} className="relative w-full max-w-sm h-full shadow-2xl bg-white">
              <OrganismStudentManager 
                students={students} 
                getStudentProgress={getProgress} 
                onAddStudent={s => {
                  setStudents([...students, {...s, id: crypto.randomUUID(), updatedAt: Date.now()}]);
                  setSidebarAddMode(false);
                }} 
                onUpdateStudent={s => {
                  setStudents((prev: any) => prev.map((old: any) => old.id === s.id ? s : old));
                  setSidebarAddMode(false);
                }} 
                onDeleteStudent={id => setStudents((prev: any) => prev.filter((s: any) => s.id !== id))} 
                onSelectStudent={navigateToStudent} 
                activeStudentId={activeStudentId} 
                onClose={() => {
                  setIsSidebarOpen(false);
                  setSidebarAddMode(false);
                }} 
                setView={setView} 
                onOpenSettings={() => {
                  navigateToModule('settings', false);
                }} 
                currentView={view} 
                initialIsAdding={sidebarAddMode}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <OrganismHeader 
        studentName={activeStudent?.name} 
        studentClass={activeStudent?.kelompok} 
        globalProgress={activeStudentId ? getProgress(activeStudentId) : 0} 
        onMenuClick={() => setIsSidebarOpen(true)} 
        onSettingsClick={() => navigateToModule('settings', false)} 
        onNavigate={v => {
          const mod = getModuleById(v);
          navigateToModule(v, mod?.requiresStudent);
        }}
        onBackToDashboard={activeStudentId ? backToStudents : backToDashboard} 
        onNext={handleNext}
        onPrev={handlePrev}
        view={view} 
        activeModule={activeModule}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        currentSyncItem={currentSyncItem}
        triggerSync={triggerSync}
        lastSaved={lastSaved}
      />

      <main className="flex-1 flex flex-col relative transition-all duration-500 overflow-y-auto overflow-x-hidden scroll-smooth pb-16">
        {activeModule && (
            <ModuleShell 
                activeModule={activeModule} 
                moduleProps={moduleProps} 
                isLoading={!isLoaded}
            />
        )}
      </main>

      <BottomNavigation 
        currentView={view} 
        activeStudentId={activeStudentId}
        onNavigate={v => {
          const mod = getModuleById(v);
          navigateToModule(v, mod?.requiresStudent);
        }} 
      />

      {/* FAB */}
      {view === 'students' && (
        <button
            className="fixed bottom-20 right-6 z-40 bg-indigo-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all active:scale-95"
            onClick={moduleProps.onAddStudent}
        >
            <Plus size={24} />
        </button>
      )}
    </div>
  );
};



