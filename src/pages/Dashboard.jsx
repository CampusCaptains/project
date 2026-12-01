import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Database,
  GraduationCap,
  IndianRupee,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Users2,
  XCircle,
} from 'lucide-react';
import { departmentsMatch, useCampus } from '../context/CampusContext';
import ApproveAccountModal from '../components/ApproveAccountModal';
import { BulkSeedStudentsModal, SemesterRolloverModal } from '../components/AdminAcademicOpsModals';
import {
  ACADEMIC_DEPARTMENTS,
  ALL_CLASSES,
  ALL_COURSES,
} from '../utils/academicStructure';

// ─── Shared KPI card ─────────────────────────────────────────────────────────
const TONE_MAP = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-100', icon: 'text-emerald-600' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   ring: 'ring-amber-100',   icon: 'text-amber-600'   },
  rose:    { bg: 'bg-rose-50',    text: 'text-rose-700',    ring: 'ring-rose-100',    icon: 'text-rose-600'    },
  indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-700',  ring: 'ring-indigo-100',  icon: 'text-indigo-600'  },
  violet:  { bg: 'bg-violet-50',  text: 'text-violet-700',  ring: 'ring-violet-100',  icon: 'text-violet-600'  },
  teal:    { bg: 'bg-teal-50',    text: 'text-teal-700',    ring: 'ring-teal-100',    icon: 'text-teal-600'    },
};

function KpiCard({ kpi, onNavigate }) {
  const c = TONE_MAP[kpi.tone] || TONE_MAP.indigo;
  const Icon = kpi.icon;
  return (
    <button
      type="button"
      onClick={() => kpi.target && onNavigate(kpi.target)}
      className={`group flex flex-col gap-3 rounded-2xl border p-5 text-left shadow-xs transition card-hover ${c.bg} ring-1 ${c.ring} border-transparent`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 ring-1 ${c.ring}`}>
          <Icon className={`h-5 w-5 ${c.icon}`} />
        </div>
        {kpi.target && (
          <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
        )}
      </div>
      <div>
        <p className={`font-heading text-2xl font-extrabold ${c.text}`}>{kpi.value}</p>
        <p className="text-xs font-semibold text-slate-700">{kpi.label}</p>
        <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{kpi.sub}</p>
      </div>
    </button>
  );
}

// ─── Access-denied placeholder ────────────────────────────────────────────────
function AccessDenied({ feature }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-500">
      <Lock className="h-4 w-4 shrink-0 text-slate-400" />
      <span><strong className="text-slate-700">{feature}</strong> is not available for your role.</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function AdminDashboard({
  data,
  academicTerm,
  rolloverHistory,
  pendingUsers,
  onNavigate,
  rejectUserAccount,
  setApprovingUser,
  onOpenRollover,
  onOpenBulkSeed,
}) {
  const totalStudents = data.students.length;
  const totalFaculty  = data.faculty.length;
  const openComplaints = data.complaints.filter((c) => c.status !== 'Resolved').length;
  const pendingFeesTotal = (data.fees || [])
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const recentNotices = (data.notices || []).slice(0, 4);

  const kpis = [
    {
      label: 'Total Students',
      value: String(totalStudents),
      sub: `Across ${[...new Set(data.students.map(s => s.department))].length} departments`,
      icon: Users, tone: 'indigo', target: 'students',
    },
    {
      label: 'Faculty Members',
      value: String(totalFaculty),
      sub: 'Active teaching staff',
      icon: GraduationCap, tone: 'violet', target: 'faculty',
    },
    {
      label: 'Pending Registrations',
      value: String(pendingUsers.length),
      sub: pendingUsers.length ? 'Awaiting admin approval' : 'No pending requests',
      icon: UserCheck, tone: pendingUsers.length ? 'amber' : 'emerald', target: 'login',
    },
    {
      label: 'Open Complaints',
      value: String(openComplaints),
      sub: openComplaints ? 'Helpdesk tickets open' : 'All tickets resolved',
      icon: CheckCircle2, tone: openComplaints ? 'rose' : 'emerald', target: 'complaints',
    },
    {
      label: 'Pending Fee Dues',
      value: `₹${pendingFeesTotal.toLocaleString('en-IN')}`,
      sub: `${(data.fees || []).filter(f => f.status === 'Pending').length} unpaid items`,
      icon: IndianRupee, tone: pendingFeesTotal > 0 ? 'rose' : 'emerald', target: 'fees',
    },
    {
      label: 'Campus Notices',
      value: String((data.notices || []).length),
      sub: 'Published this semester',
      icon: Bell, tone: 'teal', target: 'notices',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-rose-600" />
            <h2 className="font-heading text-lg font-bold text-slate-900">Admin Overview</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Full institutional access · {ACADEMIC_DEPARTMENTS.length} Departments · {ALL_COURSES.length} Courses · {ALL_CLASSES.length} Active Classes
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
            Term: {academicTerm}
          </span>
          <button
            type="button"
            onClick={onOpenRollover}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Semester Roll-Over{rolloverHistory?.length ? ` (${rolloverHistory.length})` : ''}
          </button>
          <button
            type="button"
            onClick={onOpenBulkSeed}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Database className="h-3.5 w-3.5" />
            Seed ~300 Students
          </button>
          {pendingUsers.length > 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 ring-1 ring-amber-200">
              <span className="font-heading text-sm font-bold text-amber-800">
                {pendingUsers.length} pending approval{pendingUsers.length > 1 ? 's' : ''}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="ml-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700"
              >
                Review
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} onNavigate={onNavigate} />
        ))}
      </div>

      {/* Pending registrations table */}
      {pendingUsers.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
          <h3 className="font-heading mb-3 text-sm font-bold text-amber-900">
            Pending Registration Approvals
          </h3>
          <div className="overflow-hidden rounded-xl border border-amber-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-amber-100 bg-amber-50 text-left text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="hidden px-4 py-2.5 md:table-cell">Role / Dept</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-50">
                {pendingUsers.slice(0, 6).map((u) => (
                  <tr key={u.id} className="text-xs">
                    <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-500">{u.email}</td>
                    <td className="hidden px-4 py-3 text-slate-500 md:table-cell">
                      {u.role} · {u.department}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setApprovingUser(u)}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectUserAccount(u.id)}
                          className="rounded-lg bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-200"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Two-col: quick links + recent notices */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick access */}
        <div className="card p-5 shadow-sm">
          <h3 className="font-heading mb-4 text-sm font-bold text-slate-900">Quick Access</h3>
          <div className="space-y-2">
            {[
              { id: 'students', label: 'Student Directory', icon: Users },
              { id: 'faculty', label: 'Faculty Management', icon: GraduationCap },
              { id: 'attendance', label: 'Mark / Review Attendance', icon: CheckCircle2 },
              { id: 'notices', label: 'Post Campus Notice', icon: Bell },
              { id: 'timetable', label: 'Manage Timetable', icon: CalendarDays },
              { id: 'complaints', label: 'Helpdesk Tickets', icon: ClipboardList },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                {label}
                <ArrowRight className="ml-auto h-3.5 w-3.5 text-slate-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent notices */}
        <div className="card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              <h3 className="font-heading text-sm font-bold text-slate-900">Recent Notices</h3>
            </div>
            <button type="button" onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View All →
            </button>
          </div>
          <div className="space-y-3">
            {recentNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {notice.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{notice.date}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-slate-900">{notice.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FACULTY DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function FacultyDashboard({ data, currentUser, currentFaculty, facultyDepartments, visibleStudents, onNavigate, onOpenCopilot }) {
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
  const myAssignments = (data.assignments || []).filter(
    (a) => a.createdById === currentUser?.id || a.createdBy === currentUser?.name || a.faculty === currentUser?.name
  );
  const recentNotices = (data.notices || []).slice(0, 3);

  const lowAttStudents = visibleStudents.filter((s) => {
    const att = (s.attendance || []).filter((a) => (a.total || 0) > 0);
    return att.some((a) => a.percentage < 75);
  });

  const kpis = [
    {
      label: 'Dept. Students',
      value: String(visibleStudents.length),
      sub: facultyDepartments.join(', ') || currentUser?.department || 'Assigned Dept',
      icon: Users, tone: 'indigo', target: 'students',
    },
    {
      label: 'Weekly Schedule',
      value: String(facultyTimetable.length),
      sub: 'Assigned timetable slots',
      icon: CalendarDays, tone: 'emerald', target: 'timetable',
    },
    {
      label: 'Assignments Posted',
      value: String(myAssignments.length),
      sub: `${myAssignments.filter(a => (a.submissions || []).length > 0).length} with submissions`,
      icon: ClipboardList, tone: 'violet', target: 'assignments',
    },
    {
      label: 'Study Materials',
      value: String(facultyMaterials.length),
      sub: 'Notes & PDFs published',
      icon: BookOpen, tone: 'teal', target: 'study-material',
    },
    {
      label: 'At-Risk Students',
      value: String(lowAttStudents.length),
      sub: lowAttStudents.length ? 'Below 75% attendance' : 'All students above 75%',
      icon: AlertTriangle, tone: lowAttStudents.length ? 'amber' : 'emerald', target: 'attendance',
    },
    {
      label: 'Campus Notices',
      value: String((data.notices || []).length),
      sub: 'Latest from administration',
      icon: Bell, tone: 'teal', target: 'notices',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-violet-600" />
            <h2 className="font-heading text-lg font-bold text-slate-900">Faculty Dashboard</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {currentUser?.name} · {facultyDepartments.join(', ') || currentUser?.department || 'Assigned Department'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCopilot}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
        >
          <Sparkles className="h-4 w-4 text-amber-200" />
          AI Copilot
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} onNavigate={onNavigate} />
        ))}
      </div>

      {/* At-risk students alert */}
      {lowAttStudents.length > 0 && (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:flex-row sm:items-center">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">
              {lowAttStudents.length} student{lowAttStudents.length > 1 ? 's' : ''} with attendance below 75%
            </p>
            <p className="text-xs text-amber-700">
              {lowAttStudents.slice(0, 3).map(s => s.name).join(', ')}
              {lowAttStudents.length > 3 && ` and ${lowAttStudents.length - 3} more`}
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('attendance')}
            className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700">
            View Attendance
          </button>
        </div>
      )}

      {/* Two-col: upcoming timetable + notices */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-indigo-600" />
              <h3 className="font-heading text-sm font-bold text-slate-900">My Timetable</h3>
            </div>
            <button type="button" onClick={() => onNavigate('timetable')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Full Timetable →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {facultyTimetable.slice(0, 5).map((slot) => (
              <div key={slot.id} className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700">
                    {slot.day?.slice(0, 3)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {slot.subject} <span className="text-xs font-medium text-slate-400">({slot.code})</span>
                    </p>
                    <p className="text-xs text-slate-500">{slot.room}</p>
                  </div>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  {slot.time}
                </span>
              </div>
            ))}
            {facultyTimetable.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">No timetable slots assigned yet.</p>
            )}
          </div>
        </div>

        <div className="card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              <h3 className="font-heading text-sm font-bold text-slate-900">Notices</h3>
            </div>
            <button type="button" onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">View All →</button>
          </div>
          <div className="space-y-3">
            {recentNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {notice.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{notice.date}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-slate-900">{notice.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Faculty cannot access admin controls */}
      <AccessDenied feature="User Role Management, Fee Administration, and Transport Management" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function StudentDashboard({ data, currentUser, activeStudent, onNavigate, onOpenCopilot }) {
  const studentAttendance = activeStudent?.attendance || [];
  const trackedAttendance = studentAttendance.filter((s) => (s.total || 0) > 0);
  const overallAttendance = trackedAttendance.length
    ? Math.round(trackedAttendance.reduce((acc, s) => acc + s.percentage, 0) / trackedAttendance.length)
    : studentAttendance.length ? 100 : 0;
  const lowAttendance = trackedAttendance.filter((s) => s.percentage < 75);

  const studentAssignments = (data.assignments || []).filter(
    (a) => !a.department || departmentsMatch(a.department, activeStudent?.department)
  );
  const pendingAssignments = studentAssignments.filter((a) => {
    const sub = (a.submissions || []).find((s) => s.studentId === activeStudent?.id);
    return !sub;
  });

  const studentFees = (data.fees || []).filter((f) => f.studentId === activeStudent?.id);
  const pendingFeesTotal = studentFees
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);

  const recentNotices = (data.notices || []).slice(0, 3);

  // Personal timetable scoped to student's department
  const myTimetable = (data.timetable || []).filter(
    (slot) => departmentsMatch(slot.department, activeStudent?.department)
  );

  const kpis = [
    {
      label: 'Overall Attendance',
      value: trackedAttendance.length ? `${overallAttendance}%` : 'N/A',
      sub: trackedAttendance.length
        ? lowAttendance.length
          ? `${lowAttendance.length} subject below 75% — action needed`
          : 'All subjects above 75% ✓'
        : 'No sessions recorded yet',
      icon: CheckCircle2, tone: lowAttendance.length ? 'amber' : 'emerald', target: 'attendance',
    },
    {
      label: 'Current CGPA',
      value: activeStudent?.cgpa?.toFixed(2) || '—',
      sub: `${activeStudent?.courseSemester || `Sem ${activeStudent?.semester || 5}`} · ${activeStudent?.roll || ''}`,
      icon: GraduationCap, tone: 'indigo', target: 'students',
    },
    {
      label: 'Pending Assignments',
      value: String(pendingAssignments.length),
      sub: pendingAssignments.length ? `Next due: ${pendingAssignments[0]?.dueDate || '—'}` : 'All assignments submitted',
      icon: ClipboardList, tone: pendingAssignments.length ? 'violet' : 'emerald', target: 'assignments',
    },
    {
      label: 'Fee Dues',
      value: `₹${pendingFeesTotal.toLocaleString('en-IN')}`,
      sub: pendingFeesTotal > 0
        ? `${studentFees.filter(f => f.status === 'Pending').length} pending item(s) — pay before due date`
        : 'All dues cleared ✓',
      icon: IndianRupee, tone: pendingFeesTotal > 0 ? 'rose' : 'emerald', target: 'fees',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-900 p-5 text-white shadow-md sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-indigo-200">Welcome back,</p>
          <h2 className="font-heading text-xl font-extrabold">{activeStudent?.name || currentUser?.name}</h2>
          <p className="mt-0.5 text-xs text-indigo-200">
            {activeStudent?.courseSemester || `Sem ${activeStudent?.semester || 5}`} ·{' '}
            {activeStudent?.department} · {activeStudent?.roll}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCopilot}
          className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
        >
          <Sparkles className="h-4 w-4 text-amber-200" />
          AI Study Copilot
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} onNavigate={onNavigate} />
        ))}
      </div>

      {/* Low attendance alert */}
      {lowAttendance.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">Attendance Warning</p>
            <p className="text-xs text-amber-700">
              {lowAttendance.map((s) => `${s.subject} (${s.percentage}%)`).join(' · ')} — attend upcoming lectures.
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('attendance')}
            className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700">
            View Attendance
          </button>
        </div>
      )}

      {/* Two-col: timetable + notices */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-indigo-600" />
              <h3 className="font-heading text-sm font-bold text-slate-900">Upcoming Classes</h3>
            </div>
            <button type="button" onClick={() => onNavigate('timetable')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Full Timetable →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {myTimetable.slice(0, 5).map((slot) => (
              <div key={slot.id} className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700">
                    {slot.day?.slice(0, 3)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {slot.subject} <span className="text-xs font-medium text-slate-400">({slot.code})</span>
                    </p>
                    <p className="text-xs text-slate-500">{slot.faculty} · {slot.room}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                    {slot.time}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                    {slot.type}
                  </span>
                </div>
              </div>
            ))}
            {myTimetable.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">No timetable available for your department.</p>
            )}
          </div>
        </div>

        <div className="card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              <h3 className="font-heading text-sm font-bold text-slate-900">Notices</h3>
            </div>
            <button type="button" onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">View All →</button>
          </div>
          <div className="space-y-3">
            {recentNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {notice.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{notice.date}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-slate-900">{notice.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student cannot see other students' records or admin controls */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-xs text-slate-500">
        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
        <span>
          Your portal shows only <strong className="text-slate-700">your personal records</strong>.
          Other students' data, Faculty Management, and Admin controls are not accessible from this role.
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Dashboard  –  dispatches to role-specific view
// ─────────────────────────────────────────────────────────────────────────────
export default function Dashboard({ onNavigate, onOpenCopilot }) {
  const {
    data,
    academicTerm,
    rolloverHistory,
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
  const [rolloverOpen, setRolloverOpen] = useState(false);
  const [bulkSeedOpen, setBulkSeedOpen] = useState(false);

  if (activeRole === 'admin') {
    return (
      <>
        <AdminDashboard
          data={data}
          academicTerm={academicTerm}
          rolloverHistory={rolloverHistory}
          pendingUsers={pendingUsers}
          onNavigate={onNavigate}
          rejectUserAccount={rejectUserAccount}
          setApprovingUser={setApprovingUser}
          onOpenRollover={() => setRolloverOpen(true)}
          onOpenBulkSeed={() => setBulkSeedOpen(true)}
        />
        {approvingUser && (
          <ApproveAccountModal
            applicant={approvingUser}
            onClose={() => setApprovingUser(null)}
          />
        )}
        <SemesterRolloverModal
          open={rolloverOpen}
          onClose={() => setRolloverOpen(false)}
        />
        <BulkSeedStudentsModal
          open={bulkSeedOpen}
          onClose={() => setBulkSeedOpen(false)}
        />
      </>
    );
  }

  if (activeRole === 'faculty') {
    return (
      <FacultyDashboard
        data={data}
        currentUser={currentUser}
        currentFaculty={currentFaculty}
        facultyDepartments={facultyDepartments}
        visibleStudents={visibleStudents}
        onNavigate={onNavigate}
        onOpenCopilot={onOpenCopilot}
      />
    );
  }

  // Default: student
  return (
    <StudentDashboard
      data={data}
      currentUser={currentUser}
      activeStudent={activeStudent}
      onNavigate={onNavigate}
      onOpenCopilot={onOpenCopilot}
    />
  );
}
