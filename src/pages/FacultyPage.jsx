import { useMemo, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Plus, Trash2, X } from 'lucide-react';
import { CAMPUS_DEPARTMENTS, departmentsMatch, useCampus } from '../context/CampusContext';

const DEPARTMENTS = ['All', ...CAMPUS_DEPARTMENTS];

export default function FacultyPage({ globalSearch = '' }) {
  const { data, activeRole, addFaculty, deleteFaculty } = useCampus();
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    designation: 'Assistant Professor',
    department: 'Computer Science',
    subjects: '',
    officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
    cabin: 'Academic Block A - Cabin 215',
    email: '',
    phone: '',
    experienceYears: 5,
  });

  const canManage = activeRole === 'admin';
  const query = globalSearch.trim().toLowerCase();

  const filteredFaculty = useMemo(() => {
    return data.faculty.filter((member) => {
      const matchesDept =
        departmentFilter === 'All' || departmentsMatch(member.department, departmentFilter);
      const matchesQuery =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query) ||
        member.subjects.some((s) => s.toLowerCase().includes(query));
      return matchesDept && matchesQuery;
    });
  }, [data.faculty, departmentFilter, query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addFaculty({
      ...form,
      subjects: form.subjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: Number(form.experienceYears) || 5,
    });
    setForm({
      name: '',
      designation: 'Assistant Professor',
      department: 'Computer Science',
      subjects: '',
      officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
      cabin: 'Academic Block A - Cabin 215',
      email: '',
      phone: '',
      experienceYears: 5,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Department Pills */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Faculty Directory</h2>
          <p className="text-xs text-slate-500">
            Department heads, professors, office hours, and course allocations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartmentFilter(dept)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                departmentFilter === dept
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {dept}
            </button>
          ))}

          {canManage ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Faculty
            </button>
          ) : (
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-medium text-slate-500">
              Admin role required to add faculty
            </span>
          )}
        </div>
      </div>

      {/* Faculty Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredFaculty.map((member) => (
          <div
            key={member.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-sm font-bold text-violet-700">
                    {member.name
                      .replace(/^Dr\.\s|^Prof\.\s/, '')
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
                    <p className="text-xs font-medium text-indigo-600">
                      {member.designation} • {member.department}
                    </p>
                  </div>
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => deleteFaculty(member.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete faculty"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-1.5">
                {member.assignedSubjects?.length ? (
                  member.assignedSubjects.map((asg, idx) => (
                    <div
                      key={`${asg.subjectCode}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="font-semibold text-indigo-800">
                        {asg.subjectCode} • {asg.subjectName}
                      </span>
                      <span className="text-indigo-600">
                        {asg.day} {asg.time} ({asg.room})
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {(member.subjects || []).map((sub) => (
                      <span
                        key={sub}
                        className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    <strong className="text-slate-700">Office Hours:</strong>{' '}
                    {member.officeHours}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{member.cabin}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{member.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{member.phone}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>Experience: {member.experienceYears} years</span>
              <span className="font-mono text-[11px] text-slate-400">{member.id}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Faculty Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Faculty Member</h3>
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
                    placeholder="e.g. Dr. Kavita Joshi"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Subjects (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.subjects}
                    onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                    placeholder="Machine Learning, AI"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={form.officeHours}
                    onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Cabin Location
                  </label>
                  <input
                    type="text"
                    value={form.cabin}
                    onChange={(e) => setForm({ ...form, cabin: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kavita@smartcampus.edu.in"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone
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
                  Save Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
