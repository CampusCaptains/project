import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  ClipboardList,
  BookOpen,
  Bus,
  IndianRupee,
  CheckSquare,
  Bell,
  LifeBuoy,
  LogIn,
  Sparkles,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, section: 'Core' },
  { id: 'students', label: 'Student Management', icon: Users, section: 'People' },
  { id: 'faculty', label: 'Faculty Management', icon: GraduationCap, section: 'People' },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, section: 'Academics' },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList, section: 'Academics' },
  { id: 'study-material', label: 'Study Material', icon: BookOpen, section: 'Academics' },
  { id: 'attendance', label: 'Attendance', icon: CheckSquare, section: 'Academics' },
  { id: 'transport', label: 'Bus / Transport', icon: Bus, section: 'Campus Life' },
  { id: 'fees', label: 'Fees Management', icon: IndianRupee, section: 'Campus Life' },
  { id: 'notices', label: 'Notices', icon: Bell, section: 'Communication' },
  { id: 'complaints', label: 'Complaints / Helpdesk', icon: LifeBuoy, section: 'Communication' },
  { id: 'login', label: 'Login / Role Portal', icon: LogIn, section: 'Account' },
];

export default function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile, onOpenCopilot }) {
  const { currentUser, activeRole, activeStudent, pendingUsers } = useCampus();

  const personaSummary =
    activeRole === 'student'
      ? {
          name: currentUser?.name || activeStudent?.name || 'Aarav Sharma',
          meta: `${currentUser?.id || 'STU-101'} • ${activeStudent?.roll || currentUser?.department || 'Student'}`,
          badge: 'Student',
        }
      : {
          name: currentUser?.name || 'Campus Staff',
          meta: `${currentUser?.id || ''} • ${currentUser?.department || currentUser?.email || ''}`,
          badge: currentUser?.role || 'Staff',
        };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                SmartCampus
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                University ERP • AI Enabled
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const showPendingBadge =
                activeRole === 'admin' &&
                pendingUsers.length > 0 &&
                (item.id === 'dashboard' || item.id === 'login');

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-2xs ring-1 ring-indigo-100'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {showPendingBadge ? (
                    <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {pendingUsers.length}
                    </span>
                  ) : (
                    isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom Copilot Quick Card + Active Profile */}
        <div className="space-y-3 border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={() => {
              onOpenCopilot();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2.5 text-left text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-200" />
              <div>
                <p className="text-xs font-semibold">AI Campus Copilot</p>
                <p className="text-[11px] text-indigo-100">Study, PDF &amp; Campus AI</p>
              </div>
            </div>
            <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold">
              Open
            </span>
          </button>

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200/80">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {personaSummary.name
                .replace(/^Prof\.\s|^Dr\.\s/, '')
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {personaSummary.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">{personaSummary.meta}</p>
            </div>
            <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
              {personaSummary.badge}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
