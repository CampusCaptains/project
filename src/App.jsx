import { useEffect, useState } from 'react';
import { CampusProvider, useCampus } from './context/CampusContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import AICopilot from './components/AICopilot';
import PublicNavbar from './components/PublicNavbar';
import PublicFooter from './components/PublicFooter';
import { canAccessPage } from './utils/academicStructure';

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
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';

// ─── Public website shell (not logged in) ───────────────────────────────────
function PublicShell() {
  const [publicPage, setPublicPage] = useState('home'); // 'home'|'about'|'contact'|'terms'|'login'

  if (publicPage === 'login') {
    return (
      <div className="auth-canvas">
        <PublicNavbar
          activePage="login"
          onNavigate={setPublicPage}
          onOpenPortal={() => setPublicPage('login')}
        />
        {/* Thin top-padding wrapper so the login card has breathing room */}
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <LoginPortal onNavigate={setPublicPage} />
        </div>
        <div className="mt-6 border-t border-slate-200/60 bg-white/60 py-4 text-center text-xs text-slate-400">
          <span className="mr-4">© 2026 SmartCampus</span>
          {['home', 'about', 'contact', 'terms'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPublicPage(p)}
              className="mr-4 capitalize hover:text-indigo-600 transition"
            >
              {p === 'terms' ? 'Terms & Policy' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const renderPublicPage = () => {
    switch (publicPage) {
      case 'about':   return <AboutPage />;
      case 'contact': return <ContactPage />;
      case 'terms':   return <TermsPage />;
      default:        return <HomePage onOpenPortal={() => setPublicPage('login')} onNavigate={setPublicPage} />;
    }
  };

  return (
    <div className="public-canvas flex min-h-screen flex-col">
      <PublicNavbar
        activePage={publicPage}
        onNavigate={setPublicPage}
        onOpenPortal={() => setPublicPage('login')}
      />
      <main className="flex-1">{renderPublicPage()}</main>
      <PublicFooter
        onNavigate={setPublicPage}
        onOpenPortal={() => setPublicPage('login')}
      />
    </div>
  );
}

// ─── Authenticated portal shell ──────────────────────────────────────────────
function PortalShell({ onGoPublic }) {
  const { currentUser, activeRole } = useCampus();
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [focusedNote, setFocusedNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActivePage('dashboard');
    setMobileMenuOpen(false);
    setCopilotOpen(false);
  }, [currentUser?.id]);

  // Enforce page-level role guardrail if activeRole changes or page is restricted
  useEffect(() => {
    if (!canAccessPage(activeRole, activePage)) {
      setActivePage('dashboard');
    }
  }, [activeRole, activePage]);

  const handleNavigate = (page) => {
    // Allow navigating back to public pages from inside the portal
    if (['home', 'about', 'contact', 'terms'].includes(page)) {
      onGoPublic(page);
      return;
    }
    if (!canAccessPage(activeRole, page)) {
      setActivePage('dashboard');
      return;
    }
    setActivePage(page);
  };

  const handleAskAIWithNote = (note) => {
    setFocusedNote(note);
    setCopilotOpen(true);
  };

  const renderPage = () => {
    const safePage = canAccessPage(activeRole, activePage) ? activePage : 'dashboard';
    switch (safePage) {
      case 'dashboard':
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onOpenCopilot={() => setCopilotOpen(true)}
          />
        );
      case 'students':      return <StudentsPage globalSearch={searchQuery} />;
      case 'faculty':       return <FacultyPage globalSearch={searchQuery} />;
      case 'timetable':     return <TimetablePage />;
      case 'assignments':   return <AssignmentsPage globalSearch={searchQuery} />;
      case 'study-material':
        return (
          <StudyMaterialPage
            globalSearch={searchQuery}
            onAskAIWithNote={handleAskAIWithNote}
          />
        );
      case 'transport':     return <TransportPage globalSearch={searchQuery} />;
      case 'fees':          return <FeesPage />;
      case 'attendance':    return <AttendancePage />;
      case 'notices':       return <NoticesPage globalSearch={searchQuery} />;
      case 'complaints':    return <ComplaintsPage />;
      case 'login':         return <LoginPortal onNavigate={handleNavigate} />;
      default:
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onOpenCopilot={() => setCopilotOpen(true)}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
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
          onNavigate={handleNavigate}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {renderPage()}
        </main>

        {/* Subtle public page links in portal footer */}
        <footer className="border-t border-slate-200 bg-white/60 px-6 py-3 text-center text-[11px] text-slate-400">
          <span className="mr-4">© 2026 SmartCampus</span>
          {[
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About Us' },
            { id: 'contact', label: 'Contact Us' },
            { id: 'terms', label: 'Terms & Policy' },
          ].map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onGoPublic(l.id)}
              className="mr-4 hover:text-indigo-600 transition"
            >
              {l.label}
            </button>
          ))}
        </footer>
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


function PublicShellWithPage({ initialPage, onSetInitial }) {
  const [publicPage, setPublicPage] = useState(initialPage || 'home');

  const navigate = (page) => {
    setPublicPage(page);
    onSetInitial(page);
  };

  if (publicPage === 'login') {
    return (
      <div className="auth-canvas min-h-screen">
        <PublicNavbar
          activePage="login"
          onNavigate={navigate}
          onOpenPortal={() => navigate('login')}
        />
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <LoginPortal onNavigate={navigate} />
        </div>
        <div className="mt-6 border-t border-slate-200/60 bg-white/60 py-4 text-center text-xs text-slate-400">
          <span className="mr-4">© 2026 SmartCampus</span>
          {[
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About Us' },
            { id: 'contact', label: 'Contact Us' },
            { id: 'terms', label: 'Terms & Policy' },
          ].map((l) => (
            <button key={l.id} type="button" onClick={() => navigate(l.id)} className="mr-4 hover:text-indigo-600 transition">
              {l.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const renderPublicPage = () => {
    switch (publicPage) {
      case 'about':   return <AboutPage />;
      case 'contact': return <ContactPage />;
      case 'terms':   return <TermsPage />;
      default:        return <HomePage onOpenPortal={() => navigate('login')} onNavigate={navigate} />;
    }
  };

  return (
    <div className="public-canvas flex min-h-screen flex-col">
      <PublicNavbar
        activePage={publicPage}
        onNavigate={navigate}
        onOpenPortal={() => navigate('login')}
      />
      <main className="flex-1">{renderPublicPage()}</main>
      <PublicFooter onNavigate={navigate} onOpenPortal={() => navigate('login')} />
    </div>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <AppInner />
    </CampusProvider>
  );
}

function AppInner() {
  const { currentUser } = useCampus();
  const [publicForcedPage, setPublicForcedPage] = useState('home');

  if (!currentUser) {
    return (
      <PublicShellWithPage
        initialPage={publicForcedPage}
        onSetInitial={setPublicForcedPage}
      />
    );
  }

  return <PortalShell onGoPublic={setPublicForcedPage} />;
}
