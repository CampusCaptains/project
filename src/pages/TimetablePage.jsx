import { useMemo, useState } from 'react';
import { AlertTriangle, Clock, MapPin, Pencil, Plus, Trash2, User, X } from 'lucide-react';
import { departmentsMatch, useCampus } from '../context/CampusContext';
import {
  CascadeFilterBar,
  SortBar,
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
import { detectTimetableConflicts } from '../utils/timetableConflicts';

function parseSlotStartMinutes(timeStr = '') {
  const m = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return 0;
  let hours = Number(m[1]);
  const mins = Number(m[2]);
  const meridiem = (m[3] || '').toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TYPES = ['Lecture', 'Lab', 'Tutorial', 'Workshop'];

export default function TimetablePage() {
  const {
    data,
    currentUser,
    activeRole,
    activeStudent,
    currentFaculty,
    facultyDepartments,
    addTimetableSlot,
    updateTimetableSlot,
    deleteTimetableSlot,
  } = useCampus();

  const [selectedDay, setSelectedDay] = useState('Monday');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const isAdmin = activeRole === 'admin';
  const isFaculty = activeRole === 'faculty';
  const isStudent = activeRole === 'student';

  const allowedDepts = useMemo(() => {
    if (isFaculty && facultyDepartments.length > 0) return facultyDepartments;
    return ACADEMIC_DEPARTMENTS;
  }, [isFaculty, facultyDepartments]);

  const cascade = useCascadeFilter(isFaculty ? allowedDepts : []);
  const { sortKey, sortDir, toggleSort } = useTableSort('time', 'asc');

  const [form, setForm] = useState({
    day: 'Monday',
    time: '09:00 AM - 10:00 AM',
    code: 'CS501',
    subject: '',
    room: 'LH-301',
    faculty: 'Dr. Meera Krishnan',
    department: ACADEMIC_DEPARTMENTS[0],
    targetCourse: getCoursesForDept(ACADEMIC_DEPARTMENTS[0])[0] || 'B.Tech Computer Science',
    semester: 5,
    batch: '',
    type: 'Lecture',
  });
  const [allowOverride, setAllowOverride] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [savingSlot, setSavingSlot] = useState(false);

  const roleScopedSlots = useMemo(() => {
    const allSlots = data.timetable || [];
    if (isStudent) {
      return allSlots.filter(
        (slot) =>
          !slot.department || departmentsMatch(slot.department, activeStudent?.department)
      );
    }
    const baseSlots = isFaculty
      ? allSlots.filter(
          (slot) =>
            slot.facultyId === currentFaculty?.id ||
            slot.faculty === currentUser?.name ||
            facultyDepartments.some((d) => departmentsMatch(slot.department, d))
        )
      : allSlots;
    return baseSlots.filter((slot) => cascade.filterAcademicItem(slot));
  }, [
    data.timetable,
    isStudent,
    isFaculty,
    activeStudent?.department,
    currentFaculty?.id,
    currentUser?.name,
    facultyDepartments,
    cascade,
  ]);

  const daySlots = useMemo(() => {
    const matched = roleScopedSlots.filter((slot) => slot.day === selectedDay);
    return sortRows(matched, sortKey, sortDir, (slot, key) => {
      if (key === 'time') return parseSlotStartMinutes(slot.time);
      if (key === 'semester') return inferSemester(slot) ?? 0;
      return slot?.[key];
    });
  }, [roleScopedSlots, selectedDay, sortKey, sortDir]);

  const detectedConflicts = useMemo(() => {
    if (!modalOpen) return [];
    return detectTimetableConflicts(
      { ...form, semester: Number(form.semester) || 5 },
      data.timetable || [],
      editingSlot?.id || null
    );
  }, [modalOpen, form, data.timetable, editingSlot?.id]);

  const openAddModal = () => {
    if (!isAdmin) return;
    const initDept = cascade.dept !== 'All' ? cascade.dept : ACADEMIC_DEPARTMENTS[0];
    const initCourse =
      cascade.course !== 'All'
        ? cascade.course
        : getCoursesForDept(initDept)[0] || 'B.Tech Computer Science';
    const initSem =
      cascade.semester !== 'All'
        ? Number(cascade.semester)
        : getSemestersForCourse(initCourse)[0] || 5;
    setEditingSlot(null);
    setForm({
      day: selectedDay,
      time: '02:00 PM - 03:00 PM',
      code: 'CS501',
      subject: '',
      room: 'LH-301',
      faculty: 'Dr. Meera Krishnan',
      department: initDept,
      targetCourse: initCourse,
      semester: initSem,
      batch: '',
      type: 'Lecture',
    });
    setAllowOverride(false);
    setOverrideReason('');
    setSubmitError('');
    setModalOpen(true);
  };

  const openEditModal = (slot) => {
    if (!isAdmin) return;
    const resolvedDept = slot.department || ACADEMIC_DEPARTMENTS[0];
    const resolvedCourse =
      slot.targetCourse ||
      inferCourse('', resolvedDept, slot.code || '') ||
      getCoursesForDept(resolvedDept)[0] ||
      '';
    const validSems = getSemestersForCourse(resolvedCourse);
    const inferredSem = inferSemester(slot);
    const resolvedSem =
      inferredSem && validSems.includes(inferredSem)
        ? inferredSem
        : validSems[0] || 5;
    setEditingSlot(slot);
    setForm({
      ...slot,
      department: resolvedDept,
      targetCourse: resolvedCourse,
      semester: resolvedSem,
      batch: slot.batch || '',
    });
    setAllowOverride(Boolean(slot.hasConflictOverride));
    setOverrideReason(slot.overrideReason || '');
    setSubmitError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!form.subject.trim() || !form.time.trim()) return;
    setSubmitError('');

    if (detectedConflicts.length > 0) {
      if (!allowOverride) {
        setSubmitError(
          'Scheduling conflict detected. Resolve the overlap or enable conflict override with a reason.'
        );
        return;
      }
      if (!overrideReason.trim()) {
        setSubmitError('Please enter an explicit reason before overriding a timetable conflict.');
        return;
      }
    }

    const payload = {
      ...form,
      semester: Number(form.semester) || 5,
      allowOverride,
      overrideReason: overrideReason.trim(),
    };

    setSavingSlot(true);
    try {
      const res = editingSlot
        ? await updateTimetableSlot(editingSlot.id, payload)
        : await addTimetableSlot(payload);
      if (res && res.ok === false) {
        setSubmitError(res.message || 'Could not save timetable slot due to conflict.');
        return;
      }
      setSelectedDay(form.day);
      setModalOpen(false);
    } finally {
      setSavingSlot(false);
    }
  };

  const typeBadge = (type) => {
    if (type === 'Lab') return 'bg-violet-50 text-violet-700';
    if (type === 'Workshop') return 'bg-amber-50 text-amber-700';
    if (type === 'Tutorial') return 'bg-emerald-50 text-emerald-700';
    return 'bg-indigo-50 text-indigo-700';
  };

  return (
    <div className="space-y-6">
      {/* Header & Day Switcher */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Weekly Timetable</h2>
            <p className="text-xs text-slate-500">
              {isStudent
                ? `${activeStudent?.courseSemester || activeStudent?.department || 'Department'} class schedule`
                : isFaculty
                ? `Your assigned lecture slots & ${facultyDepartments.join(', ') || 'department'} schedule`
                : 'Monday–Saturday campus class schedule across departments'}
            </p>
          </div>
          {isAdmin ? (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Time Slot
            </button>
          ) : (
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-medium text-slate-500">
              Read-only schedule view
            </span>
          )}
        </div>

        {!isStudent && (
          <CascadeFilterBar
            filterState={cascade}
            depts={allowedDepts}
            showCourse
            showSemester
            recordCount={daySlots.length}
            recordLabel="slot"
          />
        )}

        {/* Day Tabs */}
        <div className="flex flex-wrap gap-2">
          {DAYS.map((day) => {
            const count = roleScopedSlots.filter((s) => s.day === day).length;
            const active = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span>{day}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <SortBar
          options={[
            { key: 'time', label: 'Time' },
            { key: 'subject', label: 'Subject' },
            { key: 'code', label: 'Code' },
            { key: 'department', label: 'Department' },
            { key: 'semester', label: 'Semester' },
            { key: 'type', label: 'Type' },
          ]}
          sortKey={sortKey}
          sortDir={sortDir}
          onToggle={toggleSort}
        />
      </div>

      {/* Selected Day Schedule Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {daySlots.map((slot) => (
          <div
            key={slot.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${typeBadge(
                      slot.type
                    )}`}
                  >
                    {slot.type}
                  </span>
                  {slot.batch && (
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {slot.batch === 'odd' ? 'Batch A' : slot.batch === 'even' ? 'Batch B' : slot.batch}
                    </span>
                  )}
                  {slot.hasConflictOverride && (
                    <span
                      title={slot.overrideReason || 'Scheduled with conflict override'}
                      className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200"
                    >
                      Override
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {slot.code}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900">{slot.subject}</h3>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="font-medium text-slate-800">{slot.time}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>Room: {slot.room}</span>
                </p>
                <p className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>{slot.faculty}</span>
                </p>
                {slot.hasConflictOverride && slot.overrideReason && (
                  <p className="rounded-lg bg-amber-50/70 px-2 py-1 text-[11px] text-amber-800">
                    Override note: {slot.overrideReason}
                  </p>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(slot)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteTimetableSlot(slot.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {daySlots.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No classes scheduled for {selectedDay}.
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingSlot ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Day
                  </label>
                  <select
                    value={form.day}
                    onChange={(e) => setForm({ ...form, day: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Code
                  </label>
                  <input
                    required
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Subject Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="e.g. Data Structures & Algorithms"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Time Slot *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    placeholder="09:00 AM - 10:00 AM"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Room / Lab
                  </label>
                  <input
                    required
                    type="text"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Faculty Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.faculty}
                    onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={form.department || ACADEMIC_DEPARTMENTS[0]}
                    onChange={(e) => {
                      const nextDept = e.target.value;
                      const nextCourse = getCoursesForDept(nextDept)[0] || '';
                      const nextSems = getSemestersForCourse(nextCourse);
                      setForm({
                        ...form,
                        department: nextDept,
                        targetCourse: nextCourse,
                        semester: nextSems.includes(Number(form.semester))
                          ? form.semester
                          : nextSems[0] || 1,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {ACADEMIC_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Course
                  </label>
                  <select
                    value={form.targetCourse || ''}
                    onChange={(e) => {
                      const nextCourse = e.target.value;
                      const nextSems = getSemestersForCourse(nextCourse);
                      setForm({
                        ...form,
                        targetCourse: nextCourse,
                        semester: nextSems.includes(Number(form.semester)) ? form.semester : nextSems[0] || 1,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {getCoursesForDept(form.department).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester
                  </label>
                  <select
                    value={String(form.semester || 5)}
                    onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {getSemestersForCourse(form.targetCourse).map((s) => (
                      <option key={s} value={String(s)}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Batch
                  </label>
                  <select
                    value={form.batch || ''}
                    onChange={(e) => setForm({ ...form, batch: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">All Batches</option>
                    <option value="odd">Batch A (Odd)</option>
                    <option value="even">Batch B (Even)</option>
                  </select>
                </div>
              </div>

              {/* Live Overlap / Conflict Warning & Override Controls */}
              {detectedConflicts.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 text-xs">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div>
                      <p className="font-bold text-amber-950">
                        {detectedConflicts.length} Scheduling Conflict{detectedConflicts.length > 1 ? 's' : ''} Detected
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[11px] text-amber-900">
                        {detectedConflicts.map((c) => (
                          <li key={c.slotId} className="rounded-lg bg-white/70 px-2.5 py-1.5">
                            <span className="font-semibold">
                              [{c.time}] {c.code} · {c.subject}
                            </span>
                            {c.reasons.map((r, rIdx) => (
                              <span key={rIdx} className="block text-rose-700">
                                • {r.type}: {r.detail}
                              </span>
                            ))}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 border-t border-amber-200 pt-2 font-semibold text-amber-950">
                    <input
                      type="checkbox"
                      checked={allowOverride}
                      onChange={(e) => setAllowOverride(e.target.checked)}
                      className="rounded border-amber-400 text-amber-600"
                    />
                    <span>Override conflict &amp; schedule anyway</span>
                  </label>

                  {allowOverride && (
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-amber-900">
                        Override Reason *
                      </label>
                      <input
                        required
                        type="text"
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        placeholder="e.g. Combined guest seminar / temporary room swap"
                        className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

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
                  disabled={savingSlot || (detectedConflicts.length > 0 && (!allowOverride || !overrideReason.trim()))}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingSlot
                    ? 'Saving...'
                    : detectedConflicts.length > 0 && allowOverride
                    ? 'Override & Save Slot'
                    : editingSlot
                    ? 'Update Slot'
                    : 'Add Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
