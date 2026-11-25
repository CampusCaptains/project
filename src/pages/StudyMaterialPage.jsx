import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';

export default function StudyMaterialPage({ globalSearch = '', onAskAIWithNote }) {
  const { data, activeRole, addStudyMaterial, deleteStudyMaterial } = useCampus();

  const [subjectFilter, setSubjectFilter] = useState('All');
  const [expandedIds, setExpandedIds] = useState(() => ({
    'MAT-02': true, // Default expand Unit 3 DSA note
  }));
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    subject: 'Data Structures & Algorithms',
    code: 'CS501',
    unit: '',
    type: 'Lecture Notes',
    uploadedBy: 'Dr. Meera Krishnan',
    content: '',
  });

  const canManage = activeRole === 'faculty' || activeRole === 'admin';
  const query = globalSearch.trim().toLowerCase();

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(data.studyMaterials.map((m) => m.subject)));
    return ['All', ...unique];
  }, [data.studyMaterials]);

  const filtered = useMemo(() => {
    return data.studyMaterials.filter((mat) => {
      const matchesSubj = subjectFilter === 'All' || mat.subject === subjectFilter;
      const matchesQuery =
        !query ||
        mat.unit.toLowerCase().includes(query) ||
        mat.subject.toLowerCase().includes(query) ||
        mat.content.toLowerCase().includes(query);
      return matchesSubj && matchesQuery;
    });
  }, [data.studyMaterials, subjectFilter, query]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!form.unit.trim() || !form.content.trim()) return;
    const created = {
      ...form,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    addStudyMaterial(created);
    setForm({
      subject: 'Data Structures & Algorithms',
      code: 'CS501',
      unit: '',
      type: 'Lecture Notes',
      uploadedBy: 'Dr. Meera Krishnan',
      content: '',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Subject Filter */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Study Material &amp; Syllabi</h2>
          <p className="text-xs text-slate-500">
            Expand unit notes to read or send any module directly to AI Campus Copilot
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          {canManage && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Upload / Add Note
            </button>
          )}
        </div>
      </div>

      {/* Materials List */}
      <div className="space-y-4">
        {filtered.map((mat) => {
          const isExpanded = !!expandedIds[mat.id];
          return (
            <div
              key={mat.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600">
                        {mat.code} • {mat.subject}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {mat.type}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{mat.unit}</h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Uploaded by {mat.uploadedBy} • Updated {mat.updatedAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAskAIWithNote?.(mat)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:from-indigo-700 hover:to-violet-700"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                    Ask AI About This Note
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpand(mat.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {isExpanded ? (
                      <>
                        Hide Notes <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Read Notes <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteStudyMaterial(mat.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete note"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {isExpanded ? (
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs leading-relaxed whitespace-pre-line text-slate-700">
                  {mat.content}
                </div>
              ) : (
                <p className="mt-3 line-clamp-2 text-xs text-slate-500">{mat.content}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Note Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Upload / Add Study Note</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3.5">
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

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Unit / Topic Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="e.g. Unit 4: TCP Congestion Control"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Note Type
                  </label>
                  <input
                    type="text"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Note Content / Syllabus *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Paste lecture summary, key algorithms, formulas, or exam topics..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                  Save Study Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
