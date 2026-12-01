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
import { canAccessPage } from '../utils/academicStructure';

/**
 * Full list of nav items. Each item has optional `roles` whitelist.
 * We filter at render time using canAccessPage() so the sidebar only
 * shows items the current role is allowed to access.
 */
export const NAV_ITEMS = [
  { id: 'dashboard',      label: 'Dashboard Overview',      icon: LayoutDashboard, section: 'Core' },
  // Admin + Faculty see directory; Student sees My Profile
  { id: 'students',       label: 'Student Management',      icon: Users,           section: 'People',       roles: ['admin', 'faculty', 'student'] },
  // Admin only (Faculty & Students cannot access Faculty Management)
  { id: 'faculty',        label: 'Faculty Management',      icon: GraduationCap,   section: 'People',       roles: ['admin'] },
  { id: 'timetable',      label: 'Timetable',               icon: CalendarDays,    section: 'Academics' },
  { id: 'assignments',    label: 'Assignments',             icon: ClipboardList,   section: 'Academics' },
  { id: 'study-material', label: 'Study Material',          icon: BookOpen,        section: 'Academics' },
  { id: 'attendance',     label: 'Attendance',              icon: CheckSquare,     section: 'Academics' },
  // Transport & Fees: admin + student only (excluded for faculty)
  { id: 'transport',      label: 'Bus / Transport',         icon: Bus,             section: 'Campus Life',  roles: ['admin', 'student'] },
  { id: 'fees',           label: 'Fees Management',         icon: IndianRupee,     section: 'Campus Life',  roles: ['admin', 'student'] },
  { id: 'notices',        label: 'Notices',                 icon: Bell,            section: 'Communication' },
  { id: 'complaints',     label: 'Complaints / Helpdesk',   icon: LifeBuoy,        section: 'Communication' },
  { id: 'login',          label: 'Login / Role Portal',     icon: LogIn,           section: 'Account' },
];

/** Student-facing label overrides */
const STUDENT_LABELS = {
  students:       'My Profile',
  assignments:    'My Assignments',
  attendance:     'My Attendance',
  fees:           'My Fees',
  'study-material': 'Study Notes',
};

export function getNavLabel(pageId, role) {
  const item = NAV_ITEMS.find((i) => i.id === pageId);
  if (!item) return 'Dashboard Overview';
  if (role === 'student' && STUDENT_LABELS[pageId]) {
    return STUDENT_LABELS[pageId];
  }
  return item.label;
}

export default function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile, onOpenCopilot }) {
  const { currentUser, activeRole, activeStudent, pendingUsers } = useCampus();

  const personaSummary =
    activeRole === 'student'
      ? {
          name: currentUser?.name || activeStudent?.name || 'Student',
          meta: `${currentUser?.id || 'STU-101'} · ${activeStudent?.roll || currentUser?.department || 'Student'}`,
          badge: 'Student',
          badgeCls: 'bg-indigo-50 text-indigo-700',
        }
      : activeRole === 'faculty'
      ? {
          name: currentUser?.name || 'Faculty',
          meta: `${currentUser?.id || ''} · ${currentUser?.department || currentUser?.email || ''}`,
          badge: 'Faculty',
          badgeCls: 'bg-violet-50 text-violet-700',
        }
      : {
          name: currentUser?.name || 'Admin',
          meta: `${currentUser?.id || ''} · ${currentUser?.email || 'admin@campus.edu'}`,
          badge: 'Admin',
          badgeCls: 'bg-rose-50 text-rose-700',
        };

  // Filter nav items strictly by role using canAccessPage()
  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!canAccessPage(activeRole, item.id)) return false;
    if (item.roles && !item.roles.includes(activeRole)) return false;
    return true;
  });

  // Group by section
  const sections = [...new Set(visibleItems.map((i) => i.section))];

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
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading block text-base font-bold tracking-tight text-slate-900">
                SmartCampus
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                University ERP · AI Enabled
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

        {/* Role access indicator banner */}
        <div className={`flex items-center gap-2 px-4 py-2 text-[11px] font-semibold
          ${activeRole === 'admin'   ? 'bg-rose-50/60 text-rose-700'   :
            activeRole === 'faculty' ? 'bg-violet-50/60 text-violet-700' :
                                       'bg-indigo-50/60 text-indigo-700'}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
          {activeRole === 'admin'   ? 'Full Administrative Access' :
           activeRole === 'faculty' ? 'Faculty Access · Dept Scoped' :
                                      'Student Access · Personal Records'}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {sections.map((section) => {
            const items = visibleItems.filter((i) => i.section === section);
            return (
              <div key={section} className="mb-3">
                <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  {section}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    const label =
                      activeRole === 'student' && STUDENT_LABELS[item.id]
                        ? STUDENT_LABELS[item.id]
                        : item.label;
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
                            ? 'bg-indigo-50 text-indigo-700 shadow-xs ring-1 ring-indigo-100'
                            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                          }`}
                        />
                        <span className="truncate">{label}</span>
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
              </div>
            );
          })}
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
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold
              ${activeRole === 'admin'   ? 'bg-rose-100 text-rose-700'   :
                activeRole === 'faculty' ? 'bg-violet-100 text-violet-700' :
                                           'bg-indigo-100 text-indigo-700'}`}>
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
            <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${personaSummary.badgeCls}`}>
              {personaSummary.badge}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
