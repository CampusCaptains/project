import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronRight,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import {
  CascadeFilterBar,
  SortIcon,
  sortRows,
  useCascadeFilter,
  useTableSort,
} from '../components/CascadeFilterBar';
import {
  ACADEMIC_DEPARTMENTS,
  getCoursesForDept,
  getSemestersForCourse,
  inferCourse,
  inferSemester,
} from '../utils/academicStructure';

// ─── Detail Modal ────────────────────────────────────────────────────────────
function StudentDetailModal({ student, onClose, activeRole, activeStudentId, setActiveStudentId, canManage, deleteStudent }) {
  if (!student) return null;

  const trackedAtt = (student.attendance || []).filter((a) => (a.total || 0) > 0);
  const avgAttendance = trackedAtt.length
    ? Math.round(trackedAtt.reduce((sum, a) => sum + a.percentage, 0) / trackedAtt.length)
    : student.attendance?.length ? 100 : 0;
  const hasWarning = trackedAtt.some((a) => a.percentage < 75);
  const isCurrent = student.id === activeStudentId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-bold text-indigo-700">
              {student.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">{student.name}</h3>
              <p className="font-code text-xs font-medium text-indigo-600">
                {student.id} · {student.roll}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-4">
          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <span className="badge-indigo">Sem {student.semester} {student.section && `· ${student.section}`}</span>
            <span className={hasWarning ? 'badge-amber' : 'badge-emerald'}>
              {hasWarning && '⚠ '}Avg Attendance {avgAttendance}%
            </span>
            {student.cgpa && <span className="badge-indigo">CGPA {student.cgpa}</span>}
            {student.feeStatus && (
              <span className={
                student.feeStatus === 'Paid' ? 'badge-emerald' :
                student.feeStatus === 'Partial' ? 'badge-amber' : 'badge-rose'
              }>{student.feeStatus}</span>
            )}
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-semibold text-slate-400">Department</p>
              <p className="mt-0.5 font-medium text-slate-800">{student.department}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-semibold text-slate-400">Program</p>
              <p className="mt-0.5 font-medium text-slate-800">{student.courseSemester || `Sem ${student.semester}`}</p>
            </div>
            {student.mentor && (
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-semibold text-slate-400">Mentor</p>
                <p className="mt-0.5 font-medium text-slate-800">{student.mentor}</p>
              </div>
            )}
            {student.hostel && (
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-semibold text-slate-400">Hostel</p>
                <p className="mt-0.5 font-medium text-slate-800">{student.hostel}</p>
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="space-y-2">
            {student.email && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{student.email}</span>
              </div>
            )}
            {student.phone && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{student.phone}</span>
              </div>
            )}
          </div>

          {/* Fee info */}
          {student.totalFee != null && (
            <div className="rounded-xl border border-slate-200 p-3 text-xs">
              <p className="font-semibold text-slate-500 mb-1.5">Fee Details</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Total Fee</span>
                <span className="font-bold text-slate-900">₹{student.totalFee?.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-slate-600">Paid</span>
                <span className="font-bold text-emerald-700">₹{student.paidAmount?.toLocaleString()}</span>
              </div>
              {student.paidAmount < student.totalFee && (
                <div className="flex items-center justify-between mt-1">
                  <span className="text-slate-600">Balance</span>
                  <span className="font-bold text-rose-700">₹{(student.totalFee - student.paidAmount).toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          {/* Attendance breakdown */}
          {trackedAtt.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">Attendance by Subject</p>
              <div className="space-y-1.5">
                {trackedAtt.map((a) => (
                  <div key={a.code} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-medium text-slate-700 truncate max-w-[65%]">{a.code} · {a.subject}</span>
                    <span className={`font-bold ${a.percentage < 75 ? 'text-amber-600' : 'text-emerald-700'}`}>
                      {a.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          <div className="flex gap-2">
            {activeRole === 'admin' && (
              <button
                type="button"
                onClick={() => { setActiveStudentId(student.id); onClose(); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isCurrent ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {isCurrent ? 'Active Preview' : 'Set as Preview'}
              </button>
            )}
            {canManage && student.id !== 'STU-101' && (
              <button
                type="button"
                onClick={() => { deleteStudent(student.id); onClose(); }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function StudentsPage({ globalSearch = '' }) {
  const {
    data,
    activeRole,
    activeStudentId,
    setActiveStudentId,
    visibleStudents,
    facultyDepartments,
    addStudent,
    deleteStudent,
  } = useCampus();

  const [localSearch, setLocalSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailStudent, setDetailStudent] = useState(null);

  const isAdmin = activeRole === 'admin';
  const isFaculty = activeRole === 'faculty';
  const isStudent = activeRole === 'student';
  // Only Admin can enroll or remove students; Faculty get dept-scoped read-only roster
  const canManage = isAdmin;

  const allowedDepts = useMemo(() => {
    if (isFaculty && facultyDepartments.length > 0) {
      return facultyDepartments;
    }
    return ACADEMIC_DEPARTMENTS;
  }, [isFaculty, facultyDepartments]);

  const cascade = useCascadeFilter(isFaculty ? allowedDepts : []);
  const { sortKey, sortDir, toggleSort } = useTableSort('roll', 'asc');

  const [form, setForm] = useState({
    name: '',
    roll: '',
    department: ACADEMIC_DEPARTMENTS[0],
    course: getCoursesForDept(ACADEMIC_DEPARTMENTS[0])[0] || 'B.Tech Computer Science',
    semester: 5,
    section: 'A',
    email: '',
    phone: '',
    cgpa: '8.50',
    mentor: 'Dr. Meera Krishnan',
    hostel: 'Aryabhatta Block - Room 201',
  });

  const query = (localSearch || globalSearch).trim().toLowerCase();

  // Helper: compute per-student attendance info for table
  const getStudentAtt = (student) => {
    const trackedAtt = (student.attendance || []).filter((a) => (a.total || 0) > 0);
    const avgAttendance = trackedAtt.length
      ? Math.round(trackedAtt.reduce((sum, a) => sum + a.percentage, 0) / trackedAtt.length)
      : student.attendance?.length ? 100 : 0;
    const hasWarning = trackedAtt.some((a) => a.percentage < 75);
    return { avgAttendance, hasWarning };
  };

  const filteredStudents = useMemo(() => {
    const matched = visibleStudents.filter((student) => {
      if (!isStudent && !cascade.filterStudent(student)) return false;
      const matchesQuery =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.roll.toLowerCase().includes(query) ||
        (student.email || '').toLowerCase().includes(query) ||
        (student.department || '').toLowerCase().includes(query) ||
        (student.courseSemester || '').toLowerCase().includes(query);
      return matchesQuery;
    });
    return sortRows(matched, sortKey, sortDir, (row, key) => {
      if (key === 'course') {
        return inferCourse(row.course || row.courseSemester || '', row.department || '', row.roll || '') || row.courseSemester || '';
      }
      if (key === 'semester') return inferSemester(row) ?? 0;
      if (key === 'cgpa') return Number(row.cgpa ?? 0);
      if (key === 'attendance') return getStudentAtt(row).avgAttendance;
      return row?.[key];
    });
  }, [visibleStudents, isStudent, cascade, query, sortKey, sortDir]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canManage) return;
    if (!form.name.trim() || !form.roll.trim()) return;
    const semNum = Number(form.semester) || 5;
    addStudent({
      ...form,
      semester: semNum,
      courseSemester: `${form.course} - Sem ${semNum}`,
      cgpa: Number(form.cgpa) || 8.0,
    });
    const defaultDept = ACADEMIC_DEPARTMENTS[0];
    setForm({
      name: '',
      roll: '',
      department: defaultDept,
      course: getCoursesForDept(defaultDept)[0] || 'B.Tech Computer Science',
      semester: 5,
      section: 'A',
      email: '',
      phone: '',
      cgpa: '8.50',
      mentor: 'Dr. Meera Krishnan',
      hostel: 'Aryabhatta Block - Room 201',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              {isStudent ? 'My Student Profile' : 'Student Directory'}
            </h2>
            <p className="text-xs text-slate-500">
              {isStudent
                ? 'Your verified academic enrollment and department record'
                : isFaculty
                ? `Department roster (${facultyDepartments.join(', ') || 'Assigned Dept'}) · ${filteredStudents.length} student${filteredStudents.length === 1 ? '' : 's'}`
                : `Showing ${filteredStudents.length} of ${data.students.length} enrolled students`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isStudent && (
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Filter by name or roll..."
                  className="rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {canManage && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </button>
            )}
          </div>
        </div>

        {!isStudent && (
          <CascadeFilterBar
            filterState={cascade}
            depts={allowedDepts}
            showCourse
            showSemester
            recordCount={filteredStudents.length}
            recordLabel="student"
          />
        )}
      </div>

      {/* ── Students Table ──────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left">
                <th
                  onClick={() => toggleSort('roll')}
                  className="cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700"
                >
                  Enrollment / ID <SortIcon colKey="roll" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('name')}
                  className="cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700"
                >
                  Student Name <SortIcon colKey="name" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('department')}
                  className="hidden cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700 md:table-cell"
                >
                  Department <SortIcon colKey="department" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th className="hidden px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 lg:table-cell">
                  <button
                    type="button"
                    onClick={() => toggleSort('course')}
                    className="cursor-pointer select-none uppercase hover:text-indigo-700"
                  >
                    Course <SortIcon colKey="course" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                  <span className="mx-1 text-slate-300">/</span>
                  <button
                    type="button"
                    onClick={() => toggleSort('semester')}
                    className="cursor-pointer select-none uppercase hover:text-indigo-700"
                  >
                    Sem <SortIcon colKey="semester" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <button
                    type="button"
                    onClick={() => toggleSort('attendance')}
                    className="cursor-pointer select-none uppercase hover:text-indigo-700"
                  >
                    Att. <SortIcon colKey="attendance" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                  <span className="mx-1 text-slate-300">/</span>
                  <button
                    type="button"
                    onClick={() => toggleSort('cgpa')}
                    className="cursor-pointer select-none uppercase hover:text-indigo-700"
                  >
                    CGPA <SortIcon colKey="cgpa" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                {!isStudent && (
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredStudents.map((student) => {
                const { avgAttendance, hasWarning } = getStudentAtt(student);
                const isCurrent = student.id === activeStudentId;

                return (
                  <tr
                    key={student.id}
                    className={`table-row-clickable ${isCurrent ? 'bg-indigo-50/40' : ''}`}
                    onClick={() => setDetailStudent(student)}
                  >
                    {/* Enrollment / ID */}
                    <td className="px-4 py-3.5">
                      <span className="font-code text-xs font-semibold text-indigo-700">
                        {student.roll}
                      </span>
                      <br />
                      <span className="font-code text-[11px] text-slate-400">{student.id}</span>
                    </td>

                    {/* Name + avatar */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                          {student.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
                        </div>
                        <span className="font-medium text-slate-900">{student.name}</span>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="hidden px-4 py-3.5 text-xs text-slate-600 md:table-cell">
                      {student.department}
                    </td>

                    {/* Course & Sem */}
                    <td className="hidden px-4 py-3.5 text-xs text-slate-600 lg:table-cell">
                      {student.courseSemester || `Sem ${student.semester}`}
                      {student.section && ` · Sec ${student.section}`}
                    </td>

                    {/* Status badge */}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <span className={hasWarning ? 'badge-amber' : 'badge-emerald'}>
                          {hasWarning && <AlertCircle className="inline h-3 w-3 mr-0.5" />}
                          {avgAttendance}% att.
                        </span>
                        {student.cgpa && (
                          <span className="badge-indigo">CGPA {student.cgpa}</span>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    {!isStudent && (
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDetailStudent(student); }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                            title="View details"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                          {canManage && student.id !== 'STU-101' && (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); deleteStudent(student.id); }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title="Remove student"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredStudents.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">
              No students match the current search or department filter.
            </div>
          )}
        </div>
      </div>

      {/* ── Detail Modal ────────────────────────────────────────────────────── */}
      {detailStudent && (
        <StudentDetailModal
          student={detailStudent}
          onClose={() => setDetailStudent(null)}
          activeRole={activeRole}
          activeStudentId={activeStudentId}
          setActiveStudentId={setActiveStudentId}
          canManage={canManage}
          deleteStudent={deleteStudent}
        />
      )}

      {/* ── Add Student Modal ───────────────────────────────────────────────── */}
      {modalOpen && canManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-slate-900">Add New Student</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Kabir Malhotra"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Roll Number *</label>
                  <input
                    required
                    type="text"
                    value={form.roll}
                    onChange={(e) => setForm({ ...form, roll: e.target.value })}
                    placeholder="e.g. CS202418"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => {
                      const nextDept = e.target.value;
                      const nextCourse = getCoursesForDept(nextDept)[0] || '';
                      const nextSems = getSemestersForCourse(nextCourse);
                      setForm({
                        ...form,
                        department: nextDept,
                        course: nextCourse,
                        semester: nextSems.includes(Number(form.semester)) ? form.semester : nextSems[0] || 1,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {ACADEMIC_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Course</label>
                  <select
                    value={form.course}
                    onChange={(e) => {
                      const nextCourse = e.target.value;
                      const nextSems = getSemestersForCourse(nextCourse);
                      setForm({
                        ...form,
                        course: nextCourse,
                        semester: nextSems.includes(Number(form.semester)) ? form.semester : nextSems[0] || 1,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {getCoursesForDept(form.department).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Semester</label>
                  <select
                    value={String(form.semester)}
                    onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {getSemestersForCourse(form.course).map((s) => (
                      <option key={s} value={String(s)}>Sem {s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">University Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kabir@smartcampus.edu.in"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={form.cgpa}
                    onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Faculty Mentor</label>
                  <input
                    type="text"
                    value={form.mentor}
                    onChange={(e) => setForm({ ...form, mentor: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
