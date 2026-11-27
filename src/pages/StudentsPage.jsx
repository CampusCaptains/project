import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
  Mail,
  Phone,
  AlertCircle,
} from 'lucide-react';
import { CAMPUS_DEPARTMENTS, departmentsMatch, useCampus } from '../context/CampusContext';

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
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    roll: '',
    department: facultyDepartments[0] || 'Computer Science',
    semester: 5,
    section: 'A',
    email: '',
    phone: '',
    cgpa: '8.50',
    mentor: 'Dr. Meera Krishnan',
    hostel: 'Aryabhatta Block - Room 201',
  });

  const canManage = activeRole === 'admin' || activeRole === 'faculty';
  const query = (localSearch || globalSearch).trim().toLowerCase();

  const deptFilterOptions = useMemo(() => {
    if (activeRole === 'faculty') {
      return facultyDepartments.length > 1
        ? ['All', ...facultyDepartments]
        : facultyDepartments;
    }
    return ['All', ...CAMPUS_DEPARTMENTS];
  }, [activeRole, facultyDepartments]);

  const filteredStudents = useMemo(() => {
    return visibleStudents.filter((student) => {
      const matchesDept =
        activeRole !== 'admin' && facultyDepartments.length === 1
          ? true
          : departmentFilter === 'All' || departmentsMatch(student.department, departmentFilter);
      const matchesQuery =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.roll.toLowerCase().includes(query) ||
        (student.email || '').toLowerCase().includes(query) ||
        (student.department || '').toLowerCase().includes(query);
      return matchesDept && matchesQuery;
    });
  }, [visibleStudents, activeRole, facultyDepartments, departmentFilter, query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.roll.trim()) return;
    addStudent({
      ...form,
      semester: Number(form.semester) || 5,
      cgpa: Number(form.cgpa) || 8.0,
    });
    setForm({
      name: '',
      roll: '',
      department: 'Computer Science',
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
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {activeRole === 'student' ? 'My Student Profile' : 'Student Directory'}
          </h2>
          <p className="text-xs text-slate-500">
            {activeRole === 'student'
              ? 'Your verified academic enrollment and department record'
              : activeRole === 'faculty'
              ? `Department-isolated roster (${facultyDepartments.join(', ') || 'Assigned Dept'}) • Showing ${filteredStudents.length} student${filteredStudents.length === 1 ? '' : 's'}`
              : `Showing ${filteredStudents.length} of ${data.students.length} enrolled students`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeRole !== 'student' && (
            <>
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

              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                {deptFilterOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'All' && activeRole === 'faculty' ? 'All My Departments' : dept}
                  </option>
                ))}
              </select>
            </>
          )}

          {canManage && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Student
            </button>
          )}
        </div>
      </div>

      {/* Student Cards / Table */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredStudents.map((student) => {
          const trackedAtt = (student.attendance || []).filter((a) => (a.total || 0) > 0);
          const avgAttendance = trackedAtt.length
            ? Math.round(
                trackedAtt.reduce((sum, a) => sum + a.percentage, 0) /
                  trackedAtt.length
              )
            : student.attendance?.length
            ? 100
            : 0;
          const hasWarning = trackedAtt.some((a) => a.percentage < 75);
          const isCurrent = student.id === activeStudentId;

          return (
            <div
              key={student.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs transition ${
                isCurrent ? 'border-indigo-300 ring-1 ring-indigo-100' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                      {student.name
                        .split(' ')
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{student.name}</h3>
                      <p className="text-xs font-medium text-indigo-600">
                        {student.roll} • Sem {student.semester} ({student.section})
                      </p>
                    </div>
                  </div>
                  {canManage && student.id !== 'STU-101' && (
                    <button
                      type="button"
                      onClick={() => deleteStudent(student.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove student"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-medium text-slate-500">Department:</span>{' '}
                    {student.department}
                  </p>
                  {student.courseSemester && (
                    <p>
                      <span className="font-medium text-slate-500">Program:</span>{' '}
                      {student.courseSemester}
                    </p>
                  )}
                  <p>
                    <span className="font-medium text-slate-500">Mentor:</span>{' '}
                    {student.mentor}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{student.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{student.phone}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    CGPA {student.cgpa}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                      hasWarning
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {hasWarning && <AlertCircle className="h-3 w-3" />}
                    Avg {avgAttendance}%
                  </span>
                </div>

                {activeRole === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => setActiveStudentId(student.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    <UserCheck className="h-3 w-3" />
                    {isCurrent ? 'Active Preview' : 'Preview'}
                  </button>
                ) : (
                  <span className="font-mono text-[11px] text-slate-400">
                    {student.id}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredStudents.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No students match the current search or department filter.
        </div>
      )}

      {/* Add Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add New Student</h3>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Roll Number *
                  </label>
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
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {CAMPUS_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    University Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kabir@smartcampus.edu.in"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    CGPA
                  </label>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Faculty Mentor
                  </label>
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
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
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
