import React, { useEffect, useState } from 'react';
import { MediumProvider } from './context/MediumContext';
import { StudyStoreProvider, useStudyStore } from './context/AuthContext';
import { type CurriculumWeek } from './data/curriculum52';
import {
  ENRICHED_CURRICULUM_52_WEEKS,
  TOTAL_EXAM_QUESTION_COUNT,
} from './data/exams/examBank512';
import { isWeekStrictlyUnlocked } from './engine/examEngine';
import { NavRail, type WorkspaceTab } from './components/NavRail';
import { RightSidebar } from './components/RightSidebar';
import { SopanaLedger } from './components/SopanaLedger';
import { StudyDesk } from './components/StudyDesk';
import { KanthasthaStudio } from './components/KanthasthaStudio';
import { VyakaranaWorkbench } from './components/VyakaranaWorkbench';
import { KavyaChandasStudio } from './components/KavyaChandasStudio';
import { AmarakoshaDeck } from './components/AmarakoshaDeck';
import { SikshaLipiStudio } from './components/SikshaLipiStudio';

function GurukulWorkspace() {
  const { weekProgress } = useStudyStore();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('syllabus');
  const [selectedWeekState, setSelectedWeekState] = useState<{
    weekNumber: number;
    mode: 'pathasara' | 'abhyasa';
  } | null>(null);
  const [weeks, setWeeks] = useState<CurriculumWeek[]>(ENRICHED_CURRICULUM_52_WEEKS);

  useEffect(() => {
    let active = true;
    fetch('/api/curriculum')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.weeks) && data.weeks.length === 52) {
          const totalQ = data.weeks.reduce(
            (sum: number, w: CurriculumWeek) => sum + (w.drills?.length ?? 0),
            0,
          );
          if (totalQ >= TOTAL_EXAM_QUESTION_COUNT) {
            setWeeks(data.weeks);
          }
        }
      })
      .catch(() => {
        // Local 52-week 512-question curriculum already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setSelectedWeekState(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWeek = (weekNumber: number, mode: 'pathasara' | 'abhyasa' = 'pathasara') => {
    if (!isWeekStrictlyUnlocked(weekNumber, weekProgress)) {
      return;
    }
    setSelectedWeekState({ weekNumber, mode });
  };

  const selectedWeek =
    selectedWeekState !== null
      ? weeks.find((w) => w.weekNumber === selectedWeekState.weekNumber) ?? null
      : null;

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111827]">
      {/* 3-Zone Responsive Gurukul Learning Shell (max-w-[1360px]) */}
      <div className="mx-auto flex max-w-[1360px] flex-col lg:flex-row">
        {/* Zone 1: Slim Sticky Left Navigation Rail */}
        <NavRail activeTab={activeTab} onSelectTab={handleSelectTab} />

        {/* Zone 2 + Zone 3 Container */}
        <div className="flex-1 min-w-0 flex flex-col xl:flex-row gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Zone 2: Fluid Center Progression Path / Studio Stage */}
          <main className="flex-1 min-w-0">
            {activeTab === 'syllabus' && (
              <SopanaLedger weeks={weeks} onOpenWeek={handleOpenWeek} />
            )}
            {activeTab === 'sutra' && <KanthasthaStudio />}
            {activeTab === 'vyakarana' && <VyakaranaWorkbench />}
            {activeTab === 'kavya' && <KavyaChandasStudio />}
            {activeTab === 'amarakosha' && <AmarakoshaDeck />}
            {activeTab === 'shiksha' && <SikshaLipiStudio />}
          </main>

          {/* Zone 3: Sticky Right Daily Discipline & Review Sidebar (visible on Sopāna Path & wide screens) */}
          {activeTab === 'syllabus' && (
            <RightSidebar
              weeks={weeks}
              onStartRecitationReview={() => handleSelectTab('sutra')}
            />
          )}
        </div>
      </div>

      {/* Full-Screen Focused Drill Workspace Overlay */}
      {selectedWeek && selectedWeekState && (
        <StudyDesk
          week={selectedWeek}
          initialMode={selectedWeekState.mode}
          onBack={() => setSelectedWeekState(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <MediumProvider>
      <StudyStoreProvider>
        <GurukulWorkspace />
      </StudyStoreProvider>
    </MediumProvider>
  );
}
