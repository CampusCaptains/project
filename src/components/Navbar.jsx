import { Menu, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { NAV_ITEMS } from './Sidebar';

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'admin', label: 'Admin' },
];

export default function Navbar({
  activePage,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onOpenCopilot,
}) {
  const { activeRole, setActiveRole, resetDemoData } = useCampus();
  const currentNav = NAV_ITEMS.find((item) => item.id === activePage);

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
            {currentNav?.label || 'Dashboard Overview'}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Academic Year 2026–27 • Odd Semester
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
            placeholder="Quick search students, faculty, notices..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          />
        </div>
      </div>

      {/* Right: Role Switcher + Reset + AI Copilot */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div
          className="hidden items-center rounded-xl bg-slate-100 p-1 sm:flex"
          role="group"
          aria-label="Switch active role"
        >
          {ROLES.map((role) => {
            const selected = activeRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setActiveRole(role.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  selected
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          title="Reset Demo Data to initial seed"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
          <span className="hidden xl:inline">Reset Demo Data</span>
        </button>

        <button
          type="button"
          onClick={onOpenCopilot}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
          <span>✨ AI Campus Copilot</span>
        </button>
      </div>
    </header>
  );
}
