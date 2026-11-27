import { useMemo, useState } from 'react';
import { Clock, MapPin, Pencil, Plus, Trash2, User, X } from 'lucide-react';
import { CAMPUS_DEPARTMENTS, departmentsMatch, useCampus } from '../context/CampusContext';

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
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const [form, setForm] = useState({
    day: 'Monday',
    time: '09:00 AM - 10:00 AM',
    code: 'CS501',
    subject: '',
    room: 'LH-301',
    faculty: 'Dr. Meera Krishnan',
    department: 'Computer Science',
    type: 'Lecture',
  });

  const isAdmin = activeRole === 'admin';

  const roleScopedSlots = useMemo(() => {
    const allSlots = data.timetable || [];
    if (activeRole === 'student') {
      return allSlots.filter(
        (slot) =>
          !slot.department || departmentsMatch(slot.department, activeStudent?.department)
      );
    }
    if (activeRole === 'faculty') {
      return allSlots.filter(
        (slot) =>
          slot.facultyId === currentFaculty?.id ||
          slot.faculty === currentUser?.name ||
          facultyDepartments.some((d) => departmentsMatch(slot.department, d))
      );
    }
    if (deptFilter === 'All') return allSlots;
    return allSlots.filter((slot) => departmentsMatch(slot.department, deptFilter));
  }, [
    data.timetable,
    activeRole,
    activeStudent?.department,
    currentFaculty?.id,
    currentUser?.name,
    facultyDepartments,
    deptFilter,
  ]);

  const daySlots = useMemo(
    () => roleScopedSlots.filter((slot) => slot.day === selectedDay),
    [roleScopedSlots, selectedDay]
  );

  const openAddModal = () => {
    setEditingSlot(null);
    setForm({
      day: selectedDay,
      time: '02:00 PM - 03:00 PM',
      code: 'CS501',
      subject: '',
      room: 'LH-301',
      faculty: 'Dr. Meera Krishnan',
      department: deptFilter !== 'All' ? deptFilter : 'Computer Science',
      type: 'Lecture',
    });
    setModalOpen(true);
  };

  const openEditModal = (slot) => {
    setEditingSlot(slot);
    setForm({ ...slot });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.time.trim()) return;
    if (editingSlot) {
      updateTimetableSlot(editingSlot.id, form);
    } else {
      addTimetableSlot(form);
    }
    setSelectedDay(form.day);
    setModalOpen(false);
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
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Weekly Timetable</h2>
            <p className="text-xs text-slate-500">
              {activeRole === 'student'
                ? `${activeStudent?.courseSemester || activeStudent?.department || 'Department'} class schedule`
                : activeRole === 'faculty'
                ? `Your assigned lecture slots & ${facultyDepartments.join(', ') || 'department'} schedule`
                : 'Monday–Saturday campus class schedule across departments'}
            </p>
          </div>
          {isAdmin ? (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="All">All Departments</option>
                {CAMPUS_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add Time Slot
              </button>
            </div>
          ) : (
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-medium text-slate-500">
              Synced live from MongoDB
            </span>
          )}
        </div>

        {/* Day Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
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
                <span
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${typeBadge(
                    slot.type
                  )}`}
                >
                  {slot.type}
                </span>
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
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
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
                    value={form.department || 'Computer Science'}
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
                  {editingSlot ? 'Update Slot' : 'Add Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
