import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { departmentsMatch, useCampus } from '../context/CampusContext';
import ApproveAccountModal from '../components/ApproveAccountModal';

export default function Dashboard({ onNavigate, onOpenCopilot }) {
  const {
    data,
    currentUser,
    activeRole,
    activeStudent,
    currentFaculty,
    facultyDepartments,
    visibleStudents,
    pendingUsers,
    rejectUserAccount,
  } = useCampus();

  const [approvingUser, setApprovingUser] = useState(null);

  const studentAttendance = activeStudent?.attendance || [];
  const trackedAttendance = studentAttendance.filter((s) => (s.total || 0) > 0);
  const overallAttendance = trackedAttendance.length
    ? Math.round(
        trackedAttendance.reduce((acc, s) => acc + s.percentage, 0) /
          trackedAttendance.length
      )
    : studentAttendance.length
    ? 100
    : 0;
  const lowAttendance = trackedAttendance.filter((s) => s.percentage < 75);

  const studentAssignments = (data.assignments || []).filter(
    (a) => !a.department || departmentsMatch(a.department, activeStudent?.department)
  );
  const pendingAssignments = studentAssignments.filter((a) => {
    const sub = (a.submissions || []).find((s) => s.studentId === activeStudent?.id);
    return !sub;
  });

  const studentFees = (data.fees || []).filter((f) => f.studentId === activeStudent?.id);
  const pendingFeesTotal = (activeRole === 'student' ? studentFees : data.fees)
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);

  const openComplaints = data.complaints.filter((c) => c.status !== 'Resolved');

  const facultyTimetable = (data.timetable || []).filter(
    (slot) =>
      slot.facultyId === currentFaculty?.id ||
      slot.faculty === currentUser?.name ||
      facultyDepartments.some((d) => departmentsMatch(slot.department, d))
  );

  const facultyMaterials = (data.studyMaterials || []).filter(
    (m) =>
      facultyDepartments.some((d) => departmentsMatch(m.department, d)) ||
      m.uploadedBy === currentUser?.name
  );

  const kpis =
    activeRole === 'student'
      ? [
          {
            label: 'Overall Attendance',
            value: trackedAttendance.length ? `${overallAttendance}%` : 'N/A',
            sub: trackedAttendance.length
              ? lowAttendance.length
                ? `${lowAttendance.length} subject below 75%`
                : 'All subjects above 75%'
              : 'No sessions recorded yet',
            icon: CheckCircle2,
            tone: lowAttendance.length ? 'amber' : 'emerald',
            target: 'attendance',
          },
          {
            label: 'Current CGPA',
            value: activeStudent?.cgpa?.toFixed(2) || '8.20',
            sub: `${activeStudent?.courseSemester || `Sem ${activeStudent?.semester || 5}`} • ${activeStudent?.roll || ''}`,
            icon: GraduationCap,
            tone: 'indigo',
            target: 'students',
          },
          {
            label: 'Pending Assignments',
            value: String(pendingAssignments.length),
            sub: `Next due: ${pendingAssignments[0]?.dueDate || 'None'}`,
            icon: ClipboardList,
            tone: 'violet',
            target: 'assignments',
          },
          {
            label: 'Pending Fee Dues',
            value: `₹${pendingFeesTotal.toLocaleString('en-IN')}`,
            sub:
              pendingFeesTotal > 0
                ? `${studentFees.filter((f) => f.status === 'Pending').length} pending item(s)`
                : 'All dues cleared',
            icon: IndianRupee,
            tone: pendingFeesTotal > 0 ? 'rose' : 'emerald',
            target: 'fees',
          },
        ]
      : activeRole === 'faculty'
      ? [
          {
            label: 'Department Students',
            value: String(visibleStudents.length),
            sub: facultyDepartments.join(', ') || currentUser?.department || 'Assigned Dept',
            icon: Users,
            tone: 'indigo',
            target: 'students',
          },
          {
            label: 'Weekly Lectures & Labs',
            value: String(facultyTimetable.length),
            sub: 'Assigned & dept schedule',
            icon: CalendarDays,
            tone: 'emerald',
            target: 'timetable',
          },
          {
            label: 'Study Notes & Results',
            value: String(facultyMaterials.length),
            sub: 'Published for your dept',
            icon: BookOpen,
            tone: 'violet',
            target: 'study-material',
          },
          {
            label: 'Low Attendance Alerts',
            value: String(
              visibleStudents.filter((st) =>
                (st.attendance || []).some((a) => (a.total || 0) > 0 && a.percentage < 75)
              ).length
            ),
            sub: 'Students needing mentoring',
            icon: AlertTriangle,
            tone: 'amber',
            target: 'attendance',
          },
        ]
      : [
          {
            label: 'Total Students',
            value: String(data.students.length),
            sub: 'Active across departments',
            icon: Users,
            tone: 'indigo',
            target: 'students',
          },
          {
            label: 'Faculty Members',
            value: String(data.faculty.length),
            sub: 'Full-time academic staff',
            icon: GraduationCap,
            tone: 'violet',
            target: 'faculty',
          },
          {
            label: 'Open Helpdesk Tickets',
            value: String(openComplaints.length),
            sub: `${data.complaints.length} total logged tickets`,
            icon: AlertTriangle,
            tone: openComplaints.length ? 'amber' : 'emerald',
            target: 'complaints',
          },
          {
            label: 'Pending Campus Dues',
            value: `₹${pendingFeesTotal.toLocaleString('en-IN')}`,
            sub: 'Active semester ledger',
            icon: IndianRupee,
            tone: 'rose',
            target: 'fees',
          },
        ];

  const toneStyles = {
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    violet: 'bg-violet-50 text-violet-600 ring-violet-100',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  };

  const upcomingClasses =
    activeRole === 'student'
      ? (data.timetable || [])
          .filter(
            (slot) =>
              !slot.department || departmentsMatch(slot.department, activeStudent?.department)
          )
          .slice(0, 5)
      : activeRole === 'faculty'
      ? facultyTimetable.slice(0, 5)
      : (data.timetable || []).slice(0, 5);
  const recentNotices = data.notices.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Main Admin Pending Account Approvals Panel */}
      {activeRole === 'admin' && pendingUsers.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-5 shadow-2xs">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-amber-950">
                  Pending Account Approvals ({pendingUsers.length})
                </h2>
                <p className="text-xs text-amber-800">
                  Review new registration requests before granting SmartCampus portal access.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="self-start text-xs font-semibold text-amber-900 underline hover:text-amber-950 sm:self-center"
            >
              Manage All Accounts →
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {pendingUsers.map((applicant) => (
              <div
                key={applicant.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{applicant.name}</p>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {applicant.role}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {applicant.department}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">
                        {applicant.id}
                      </span>{' '}
                      • {applicant.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => setApprovingUser(applicant)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectUserAccount(applicant.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 capitalize">
            {activeRole} Portal • {currentUser?.id}
          </span>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {activeRole === 'student'
              ? `Welcome back, ${currentUser?.name || activeStudent?.name || 'Aarav Sharma'}`
              : activeRole === 'faculty'
              ? `Welcome, ${currentUser?.name || 'Prof. Rajesh Mehta'}`
              : `Welcome, ${currentUser?.name || 'Main Campus Admin'}`}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {activeRole === 'student'
              ? `${activeStudent?.department || currentUser?.department} • ${activeStudent?.courseSemester || `Semester ${activeStudent?.semester || 5}`} • Roll: ${activeStudent?.roll || '—'}`
              : activeRole === 'faculty'
              ? `${currentFaculty?.designation ? `${currentFaculty.designation} • ` : ''}${currentFaculty?.department || currentUser?.department || 'Computer Science'} • Manage department classes, attendance, and coursework.`
              : 'Overview of user approvals, student records, faculty schedules, and campus operations.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCopilot}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
        >
          <Sparkles className="h-4 w-4 text-amber-200" />
          Launch AI Campus Copilot
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-2xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {kpi.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ${
                    toneStyles[kpi.tone]
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold tracking-tight text-slate-900">
                  {kpi.value}
                </p>
                <p className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{kpi.sub}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Attendance Warning Alert (Student) */}
      {lowAttendance.length > 0 && activeRole === 'student' && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-950">
                Attendance Shortage Warning (&lt;75%)
              </h3>
              <p className="text-xs text-amber-800">
                {lowAttendance.map((s) => `${s.subject} (${s.percentage}%)`).join(', ')} —{' '}
                {lowAttendance[0]?.weakUnit
                  ? `Focus area: ${lowAttendance[0].weakUnit}`
                  : 'Attend upcoming lectures to regain exam eligibility.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            View Attendance
          </button>
        </div>
      )}

      {/* Main Two-Column Grid: Upcoming Classes & Recent Notices */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Classes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Upcoming Classes</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('timetable')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Full Timetable →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingClasses.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700">
                    {slot.day.slice(0, 3)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {slot.subject}{' '}
                      <span className="text-xs font-medium text-slate-400">
                        ({slot.code})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {slot.faculty} • {slot.room}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                    {slot.time}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {slot.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Notices */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Recent Notices</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All →
            </button>
          </div>

          <div className="space-y-3">
            {recentNotices.map((notice) => (
              <div
                key={notice.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {notice.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{notice.date}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-slate-900">
                  {notice.title}
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                  {notice.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {approvingUser && (
        <ApproveAccountModal
          applicant={approvingUser}
          onClose={() => setApprovingUser(null)}
        />
      )}
    </div>
  );
}
