import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Lock,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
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
import { ACADEMIC_DEPARTMENTS, getCoursesForDept } from '../utils/academicStructure';

const FACULTY_STATUSES = ['Active', 'On Leave', 'Inactive'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ─── Detail Modal ────────────────────────────────────────────────────────────
function FacultyDetailModal({ member, onClose, canManage, onEdit, deleteFaculty }) {
  if (!member) return null;
  const memberStatus = member.status || 'Active';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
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
              <h3 className="font-heading text-base font-bold text-slate-900">{member.name}</h3>
              <p className="font-code text-xs font-medium text-indigo-600">
                {member.id}{member.employeeId ? ` · ${member.employeeId}` : ''}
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
            <span className="badge-indigo">{member.designation}</span>
            <span className="badge-teal">{member.department}</span>
            <span className={memberStatus === 'Active' ? 'badge-emerald' : 'badge-amber'}>
              {memberStatus}
            </span>
            <span className="badge-indigo">{member.experienceYears} yrs exp.</span>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-semibold text-slate-400">Office Hours</p>
              <p className="mt-0.5 font-medium text-slate-800">{member.officeHours}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-semibold text-slate-400">Cabin</p>
              <p className="mt-0.5 font-medium text-slate-800">{member.cabin}</p>
            </div>
          </div>

          {/* Contact & Credentials */}
          <div className="space-y-2">
            {(member.instituteEmail || member.employeeId) && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs space-y-1">
                <p className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Institute Credentials Assigned
                </p>
                {member.instituteEmail && (
                  <p className="font-mono text-[11px] text-emerald-900">
                    Institute Email: {member.instituteEmail}
                  </p>
                )}
                {member.employeeId && (
                  <p className="font-mono text-[11px] text-emerald-900">
                    Employee / ID: {member.employeeId}
                  </p>
                )}
              </div>
            )}
            {(member.personalEmail || member.email) && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {member.instituteEmail && member.personalEmail && member.personalEmail !== member.instituteEmail
                    ? `Personal: ${member.personalEmail}`
                    : member.email}
                </span>
              </div>
            )}
            {member.phone && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{member.phone}</span>
              </div>
            )}
          </div>

          {/* Subjects */}
          {member.assignedSubjects?.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">Assigned Timetable</p>
              <div className="space-y-1.5">
                {member.assignedSubjects.map((asg, idx) => (
                  <div
                    key={`${asg.subjectCode}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-semibold text-indigo-800">
                      {asg.subjectCode} · {asg.subjectName}
                    </span>
                    <span className="text-indigo-600">
                      {asg.day} {asg.time} ({asg.room})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : member.subjects?.length ? (
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">Subjects</p>
              <div className="flex flex-wrap gap-1.5">
                {member.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          <div className="flex gap-2">
            {canManage && (
              <button
                type="button"
                onClick={() => { onEdit(member); onClose(); }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            )}
            {canManage && (
              <button
                type="button"
                onClick={() => { deleteFaculty(member.id); onClose(); }}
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

const EMPTY_FACULTY_FORM = () => ({
  name: '',
  designation: 'Assistant Professor',
  department: ACADEMIC_DEPARTMENTS[0],
  status: 'Active',
  subjects: '',
  assignedSubjects: [],
  officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
  cabin: 'Academic Block A - Cabin 215',
  email: '',
  instituteEmail: '',
  employeeId: '',
  phone: '',
  experienceYears: 5,
});

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function FacultyPage({ globalSearch = '' }) {
  const { data, activeRole, addFaculty, updateFaculty, deleteFaculty } = useCampus();
  const [localSearch, setLocalSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [detailMemberId, setDetailMemberId] = useState(null);

  const cascade = useCascadeFilter();
  const { sortKey, sortDir, toggleSort } = useTableSort('id', 'asc');

  const [form, setForm] = useState(EMPTY_FACULTY_FORM);

  const canManage = activeRole === 'admin';
  const query = (localSearch || globalSearch).trim().toLowerCase();

  const detailMember = useMemo(
    () => (detailMemberId ? (data.faculty || []).find((f) => f.id === detailMemberId) || null : null),
    [data.faculty, detailMemberId]
  );

  const filteredFaculty = useMemo(() => {
    const matched = (data.faculty || []).filter((member) => {
      if (!cascade.filterFaculty(member)) return false;
      const matchesQuery =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query) ||
        (member.email || '').toLowerCase().includes(query) ||
        (member.instituteEmail || '').toLowerCase().includes(query) ||
        (member.subjects || []).some((s) => s.toLowerCase().includes(query));
      return matchesQuery;
    });
    return sortRows(matched, sortKey, sortDir, (row, key) => {
      if (key === 'subjectsCount') {
        return row.assignedSubjects?.length || row.subjects?.length || 0;
      }
      return row?.[key];
    });
  }, [data.faculty, cascade, query, sortKey, sortDir]);

  // Strict guardrail: Faculty Management is restricted to Admin role only
  if (!canManage) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-heading text-base font-bold text-slate-900">
          Faculty Management Restricted
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
          Institutional faculty records, assignments, and staff onboarding controls are accessible only to Campus Administrators.
        </p>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingMember(null);
    setForm(EMPTY_FACULTY_FORM());
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setForm({
      name: member.name || '',
      designation: member.designation || 'Assistant Professor',
      department: member.department || ACADEMIC_DEPARTMENTS[0],
      status: member.status || 'Active',
      subjects: (member.subjects || []).join(', '),
      assignedSubjects: Array.isArray(member.assignedSubjects)
        ? member.assignedSubjects.map((s) => ({ ...s }))
        : [],
      officeHours: member.officeHours || '',
      cabin: member.cabin || '',
      email: member.personalEmail || member.email || '',
      instituteEmail: member.instituteEmail || '',
      employeeId: member.employeeId || '',
      phone: member.phone || '',
      experienceYears: member.experienceYears ?? 5,
    });
    setModalOpen(true);
  };

  const addAssignedSubjectRow = () => {
    const dept = form.department || ACADEMIC_DEPARTMENTS[0];
    setForm((prev) => ({
      ...prev,
      assignedSubjects: [
        ...(prev.assignedSubjects || []),
        {
          subjectName: '',
          subjectCode: '',
          targetDepartment: dept,
          targetCourse: getCoursesForDept(dept)[0] || '',
          day: DAYS[(prev.assignedSubjects?.length || 0) % DAYS.length],
          time: '10:00 AM - 11:00 AM',
          room: 'LH-301',
        },
      ],
    }));
  };

  const updateAssignedSubjectRow = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      assignedSubjects: (prev.assignedSubjects || []).map((row, i) =>
        i === idx ? { ...row, [key]: value } : row
      ),
    }));
  };

  const removeAssignedSubjectRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      assignedSubjects: (prev.assignedSubjects || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canManage || !form.name.trim()) return;

    const cleanAssigned = (form.assignedSubjects || [])
      .filter((s) => s.subjectName?.trim() || s.subjectCode?.trim())
      .map((s) => ({
        subjectName: String(s.subjectName || s.subjectCode).trim(),
        subjectCode: String(s.subjectCode || 'SUB101').trim().toUpperCase(),
        targetDepartment: String(s.targetDepartment || form.department).trim(),
        targetCourse: String(s.targetCourse || '').trim(),
        day: String(s.day || 'Monday').trim(),
        time: String(s.time || '10:00 AM - 11:00 AM').trim(),
        room: String(s.room || 'LH-301').trim(),
      }));

    const textSubjects = form.subjects
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const mergedSubjects = Array.from(
      new Set([
        ...textSubjects,
        ...cleanAssigned.map((s) => s.subjectName).filter(Boolean),
      ])
    );

    const payload = {
      name: form.name.trim(),
      designation: form.designation.trim() || 'Assistant Professor',
      department: form.department,
      status: form.status || 'Active',
      subjects: mergedSubjects,
      assignedSubjects: cleanAssigned,
      officeHours: form.officeHours.trim(),
      cabin: form.cabin.trim(),
      email: form.instituteEmail.trim().toLowerCase() || form.email.trim().toLowerCase(),
      personalEmail: form.email.trim().toLowerCase(),
      instituteEmail: form.instituteEmail.trim().toLowerCase(),
      employeeId: form.employeeId.trim(),
      phone: form.phone.trim(),
      experienceYears: Number(form.experienceYears) || 1,
    };

    if (editingMember) {
      await updateFaculty(editingMember.id, payload);
    } else {
      addFaculty(payload);
    }

    setForm(EMPTY_FACULTY_FORM());
    setEditingMember(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Cascade Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">Faculty Directory</h2>
            <p className="text-xs text-slate-500">
              Department heads, professors, office hours, and course allocations
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search faculty..."
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Add Faculty
            </button>
          </div>
        </div>

        <CascadeFilterBar
          filterState={cascade}
          depts={ACADEMIC_DEPARTMENTS}
          showCourse={false}
          showSemester={false}
          recordCount={filteredFaculty.length}
          recordLabel="faculty member"
        />
      </div>

      {/* ── Faculty Table ───────────────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-left">
                <th
                  onClick={() => toggleSort('id')}
                  className="cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700"
                >
                  Faculty ID <SortIcon colKey="id" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('name')}
                  className="cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700"
                >
                  Name <SortIcon colKey="name" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('department')}
                  className="hidden cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700 md:table-cell"
                >
                  Department <SortIcon colKey="department" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('designation')}
                  className="hidden cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700 lg:table-cell"
                >
                  Designation <SortIcon colKey="designation" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('experienceYears')}
                  className="hidden cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700 xl:table-cell"
                >
                  Exp (yrs) <SortIcon colKey="experienceYears" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('subjectsCount')}
                  className="cursor-pointer select-none px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:text-indigo-700"
                >
                  Subjects <SortIcon colKey="subjectsCount" sortKey={sortKey} sortDir={sortDir} />
                </th>
                {canManage && (
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredFaculty.map((member) => {
                const subjectCount = (member.assignedSubjects?.length || member.subjects?.length || 0);
                const memberStatus = member.status || 'Active';
                return (
                  <tr
                    key={member.id}
                    className="table-row-clickable"
                    onClick={() => setDetailMemberId(member.id)}
                  >
                    {/* ID */}
                    <td className="px-4 py-3.5">
                      <span className="font-code text-xs font-semibold text-indigo-700">
                        {member.id}
                      </span>
                      {member.employeeId && (
                        <span className="block font-code text-[10px] text-slate-400">
                          {member.employeeId}
                        </span>
                      )}
                    </td>

                    {/* Name + avatar */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-xs font-bold text-violet-700">
                          {member.name
                            .replace(/^Dr\.\s|^Prof\.\s/, '')
                            .split(' ')
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <span className="font-medium text-slate-900">{member.name}</span>
                          {memberStatus !== 'Active' && (
                            <span className="ml-2 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
                              {memberStatus}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="hidden px-4 py-3.5 text-xs text-slate-600 md:table-cell">
                      {member.department}
                    </td>

                    {/* Designation */}
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <span className="badge-indigo">{member.designation}</span>
                    </td>

                    {/* Experience */}
                    <td className="hidden px-4 py-3.5 text-xs text-slate-700 xl:table-cell">
                      {member.experienceYears} yrs
                    </td>

                    {/* Subjects count */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                        <span className="text-xs font-semibold text-teal-700">
                          {subjectCount} subject{subjectCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    {canManage && (
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDetailMemberId(member.id); }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                            title="View details"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openEditModal(member); }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700"
                            title="Edit faculty"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); deleteFaculty(member.id); }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete faculty"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredFaculty.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">
              No faculty members match the current filters.
            </div>
          )}
        </div>
      </div>

      {/* ── Detail Modal ─────────────────────────────────────────────────────── */}
      {detailMember && (
        <FacultyDetailModal
          member={detailMember}
          onClose={() => setDetailMemberId(null)}
          canManage={canManage}
          onEdit={openEditModal}
          deleteFaculty={deleteFaculty}
        />
      )}

      {/* ── Add / Edit Faculty Modal ─────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900">
                  {editingMember ? `Edit Faculty — ${editingMember.name}` : 'Add Faculty Member'}
                </h3>
                {editingMember && (
                  <p className="font-mono text-[11px] text-slate-500">ID: {editingMember.id}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingMember(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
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
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Designation</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {FACULTY_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {ACADEMIC_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Experience (yrs)</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Employee / Enroll ID</label>
                  <input
                    type="text"
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    placeholder="e.g. FAC2026CS04"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Subjects (comma separated)</label>
                <input
                  type="text"
                  value={form.subjects}
                  onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                  placeholder="Machine Learning, AI"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Assigned Subject Allocations */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Assigned Subject Allocations ({form.assignedSubjects?.length || 0})
                  </span>
                  <button
                    type="button"
                    onClick={addAssignedSubjectRow}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Plus className="h-3 w-3" />
                    Add Assignment
                  </button>
                </div>

                {(form.assignedSubjects || []).map((asg, idx) => (
                  <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-2.5 sm:grid-cols-6">
                    <input
                      type="text"
                      value={asg.subjectCode || ''}
                      onChange={(e) => updateAssignedSubjectRow(idx, 'subjectCode', e.target.value)}
                      placeholder="Code"
                      className="rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs"
                    />
                    <input
                      type="text"
                      value={asg.subjectName || ''}
                      onChange={(e) => updateAssignedSubjectRow(idx, 'subjectName', e.target.value)}
                      placeholder="Subject Name"
                      className="sm:col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={asg.targetCourse || ''}
                      onChange={(e) => updateAssignedSubjectRow(idx, 'targetCourse', e.target.value)}
                      placeholder="Course / Sem"
                      className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={asg.room || ''}
                      onChange={(e) => updateAssignedSubjectRow(idx, 'room', e.target.value)}
                      placeholder="Room"
                      className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeAssignedSubjectRow(idx)}
                      className="inline-flex items-center justify-center rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Office Hours</label>
                  <input
                    type="text"
                    value={form.officeHours}
                    onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Cabin Location</label>
                  <input
                    type="text"
                    value={form.cabin}
                    onChange={(e) => setForm({ ...form, cabin: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Institute Email (Credential Swap)
                  </label>
                  <input
                    type="email"
                    value={form.instituteEmail}
                    onChange={(e) => setForm({ ...form, instituteEmail: e.target.value })}
                    placeholder="name@smartcampus.edu.in"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Personal / Primary Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kavita@gmail.com"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingMember(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  {editingMember ? 'Save Changes' : 'Save Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
