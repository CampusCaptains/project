import { LogOut, Menu, RotateCcw, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { getNavLabel } from './Sidebar';

export default function Navbar({
  activePage,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onOpenCopilot,
  onNavigate,
}) {
  const {
    academicTerm,
    currentUser,
    activeRole,
    pendingUsers,
    backendConnected,
    backendStatus,
    logout,
    resetDemoData,
  } = useCampus();
  const currentLabel = getNavLabel(activePage, activeRole);
  const searchPlaceholder =
    activeRole === 'student'
      ? 'Quick search notes, assignments, notices...'
      : activeRole === 'faculty'
      ? 'Quick search dept students, notes, notices...'
      : 'Quick search students, faculty, notices...';

  const roleBadgeClass =
    activeRole === 'admin'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      : activeRole === 'faculty'
      ? 'bg-violet-50 text-violet-700 ring-violet-200'
      : 'bg-indigo-50 text-indigo-700 ring-indigo-200';

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile Menu + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {currentLabel}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Academic Year 2026–27 • {academicTerm || 'Odd Semester'}
          </p>
        </div>
      </div>

      {/* Center: Quick Search */}
      <div className="hidden max-w-xs flex-1 md:block lg:max-w-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          />
        </div>
      </div>

      {/* Right: Storage Status Badge + Authenticated User Info + Pending Approvals + Copilot + Reset + Logout */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <span
          className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 sm:inline-flex ${
            backendConnected
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-amber-50 text-amber-800 ring-amber-200'
          }`}
          title={
            backendConnected
              ? 'Connected to Express API & MongoDB Atlas'
              : backendStatus === 'checking'
              ? 'Checking backend connection...'
              : 'Backend offline — persisting changes to browser localStorage'
          }
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              backendConnected ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          {backendConnected ? 'MongoDB Connected' : 'Local Demo Mode'}
        </span>

        {activeRole === 'admin' && pendingUsers.length > 0 && (
          <button
            type="button"
            onClick={() => onNavigate?.('dashboard')}
            className="hidden items-center gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100 sm:inline-flex"
            title="Review pending account registrations"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
            <span>{pendingUsers.length} Pending</span>
          </button>
        )}

        {/* Signed-in User Badge */}
        {currentUser && (
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 sm:flex">
            <div className="text-right leading-tight">
              <p className="max-w-[130px] truncate text-xs font-semibold text-slate-900">
                {currentUser.name}
              </p>
              <p className="font-mono text-[10px] text-slate-500">{currentUser.id}</p>
            </div>
            <span
              className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ring-1 ${roleBadgeClass}`}
            >
              {currentUser.role}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenCopilot}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
          <span className="hidden sm:inline">✨ AI Campus Copilot</span>
          <span className="sm:hidden">✨ AI</span>
        </button>

        <button
          type="button"
          onClick={resetDemoData}
          title="Reset Demo Data & return to Access Portal"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
          <span className="hidden xl:inline">Reset Demo</span>
        </button>

        <button
          type="button"
          onClick={logout}
          title="Sign out of SmartCampus"
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
