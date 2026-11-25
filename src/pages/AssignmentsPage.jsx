import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const STATUS_FILTERS = ['All', 'Pending', 'Submitted', 'Graded'];

export default function AssignmentsPage({ globalSearch = '' }) {
  const { data, activeRole, addAssignment, updateAssignment, deleteAssignment } =
    useCampus();

  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [gradingItem, setGradingItem] = useState(null);
  const [marksInput, setMarksInput] = useState('');

  const [form, setForm] = useState({
    title: '',
    subject: 'Data Structures & Algorithms',
    code: 'CS501',
    dueDate: '2026-12-08',
    maxMarks: 25,
    faculty: 'Dr. Meera Krishnan',
    description: '',
  });

  const canManage = activeRole === 'faculty' || activeRole === 'admin';
  const query = globalSearch.trim().toLowerCase();

  const filtered = useMemo(() => {
    return data.assignments.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [data.assignments, statusFilter, query]);

  const handleSubmitAssignment = (id) => {
    updateAssignment(id, {
      status: 'Submitted',
      submittedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addAssignment({
      ...form,
      maxMarks: Number(form.maxMarks) || 20,
      status: 'Pending',
      marks: null,
    });
    setForm({
      title: '',
      subject: 'Data Structures & Algorithms',
      code: 'CS501',
      dueDate: '2026-12-08',
      maxMarks: 25,
      faculty: 'Dr. Meera Krishnan',
      description: '',
    });
    setCreateOpen(false);
  };

  const openGradeModal = (item) => {
    setGradingItem(item);
    setMarksInput(item.marks !== null ? String(item.marks) : String(item.maxMarks));
  };

  const handleSaveGrade = (e) => {
    e.preventDefault();
    if (!gradingItem) return;
    const numeric = Math.min(
      gradingItem.maxMarks,
      Math.max(0, Number(marksInput) || 0)
    );
    updateAssignment(gradingItem.id, {
      status: 'Graded',
      marks: numeric,
    });
    setGradingItem(null);
  };

  const statusStyles = {
    Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    Submitted: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    Graded: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Assignments</h2>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {data.assignments.length} coursework tasks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((status) => {
            const count =
              status === 'All'
                ? data.assignments.length
                : data.assignments.filter((a) => a.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span>{status}</span>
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

          {canManage && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Create Assignment
            </button>
          )}
        </div>
      </div>

      {/* Assignments Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <ClipboardList className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {item.code} • {item.faculty}
                    </span>
                    <p className="text-xs font-semibold text-slate-700">{item.subject}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                      statusStyles[item.status] || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.status}
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteAssignment(item.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete assignment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {item.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Due: {item.dueDate}
                </span>
                <span className="font-semibold text-slate-800">
                  {item.marks !== null
                    ? `Score: ${item.marks}/${item.maxMarks}`
                    : `Max: ${item.maxMarks}`}
                </span>
              </div>

              {activeRole === 'student' && item.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => handleSubmitAssignment(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit Assignment
                </button>
              )}

              {activeRole === 'student' && item.status === 'Submitted' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Awaiting Grading
                </span>
              )}

              {canManage && item.status !== 'Graded' && (
                <button
                  type="button"
                  onClick={() => openGradeModal(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Award className="h-3.5 w-3.5" />
                  Grade Work
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No assignments match the selected status filter.
        </div>
      )}

      {/* Create Assignment Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create Assignment</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Assignment Title *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Red-Black Tree Insertion Benchmark"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                    Subject
                  </label>
                  <input
                    required
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Max Marks
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={form.maxMarks}
                    onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Faculty
                  </label>
                  <input
                    type="text"
                    value={form.faculty}
                    onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe deliverables, test cases, and submission format..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {gradingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Grade Assignment</h3>
              <button
                type="button"
                onClick={() => setGradingItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs font-medium text-slate-600">{gradingItem.title}</p>

            <form onSubmit={handleSaveGrade} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Marks Awarded (out of {gradingItem.maxMarks})
                </label>
                <input
                  type="number"
                  min="0"
                  max={gradingItem.maxMarks}
                  required
                  value={marksInput}
                  onChange={(e) => setMarksInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGradingItem(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Save Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
