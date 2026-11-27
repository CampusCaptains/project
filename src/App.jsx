import { useEffect, useState } from 'react';
import { CampusProvider, useCampus } from './context/CampusContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import AICopilot from './components/AICopilot';

import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import FacultyPage from './pages/FacultyPage';
import TimetablePage from './pages/TimetablePage';
import AssignmentsPage from './pages/AssignmentsPage';
import StudyMaterialPage from './pages/StudyMaterialPage';
import TransportPage from './pages/TransportPage';
import FeesPage from './pages/FeesPage';
import AttendancePage from './pages/AttendancePage';
import NoticesPage from './pages/NoticesPage';
import ComplaintsPage from './pages/ComplaintsPage';
import LoginPortal from './pages/LoginPortal';

function CampusShell() {
  const { currentUser } = useCampus();
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [focusedNote, setFocusedNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Reset navigation & overlays whenever authentication state changes
  useEffect(() => {
    setActivePage('dashboard');
    setMobileMenuOpen(false);
    setCopilotOpen(false);
  }, [currentUser?.id]);

  // Gatekeeper: require sign-in before rendering dashboard or modules
  if (!currentUser) {
    return <LoginPortal onNavigate={setActivePage} />;
  }

  const handleAskAIWithNote = (note) => {
    setFocusedNote(note);
    setCopilotOpen(true);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard
            onNavigate={setActivePage}
            onOpenCopilot={() => setCopilotOpen(true)}
          />
        );
      case 'students':
        return <StudentsPage globalSearch={searchQuery} />;
      case 'faculty':
        return <FacultyPage globalSearch={searchQuery} />;
      case 'timetable':
        return <TimetablePage />;
      case 'assignments':
        return <AssignmentsPage globalSearch={searchQuery} />;
      case 'study-material':
        return (
          <StudyMaterialPage
            globalSearch={searchQuery}
            onAskAIWithNote={handleAskAIWithNote}
          />
        );
      case 'transport':
        return <TransportPage globalSearch={searchQuery} />;
      case 'fees':
        return <FeesPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'notices':
        return <NoticesPage globalSearch={searchQuery} />;
      case 'complaints':
        return <ComplaintsPage />;
      case 'login':
        return <LoginPortal onNavigate={setActivePage} />;
      default:
        return (
          <Dashboard
            onNavigate={setActivePage}
            onOpenCopilot={() => setCopilotOpen(true)}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenCopilot={() => setCopilotOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          activePage={activePage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCopilot={() => setCopilotOpen(true)}
          onNavigate={setActivePage}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>

      <AICopilot
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        focusedNote={focusedNote}
        onClearFocusedNote={() => setFocusedNote(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <CampusShell />
    </CampusProvider>
  );
}
