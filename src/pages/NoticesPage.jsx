import { useMemo, useState } from 'react';
import { Bell, ChevronDown, ChevronUp, Pin, Plus, Trash2, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const CATEGORIES = ['All', 'Exam', 'Event', 'Admin', 'Placement'];

export default function NoticesPage({ globalSearch = '' }) {
  const { data, activeRole, addNotice, deleteNotice } = useCampus();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [expanded, setExpanded] = useState(() => ({ 'NTC-01': true }));
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Exam',
    author: 'Academic Dean Office',
    pinned: false,
    description: '',
  });

  const canManage = activeRole === 'admin' || activeRole === 'faculty';
  const query = globalSearch.trim().toLowerCase();

  const filtered = useMemo(() => {
    return data.notices.filter((n) => {
      const matchesCat = categoryFilter === 'All' || n.category === categoryFilter;
      const matchesQuery =
        !query ||
        n.title.toLowerCase().includes(query) ||
        n.description.toLowerCase().includes(query) ||
        n.author.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [data.notices, categoryFilter, query]);

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePostNotice = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    addNotice({
      ...form,
      date: new Date().toISOString().slice(0, 10),
    });
    setForm({
      title: '',
      category: 'Exam',
      author: 'Academic Dean Office',
      pinned: false,
      description: '',
    });
    setModalOpen(false);
  };

  const tagColors = {
    Exam: 'bg-rose-50 text-rose-700',
    Placement: 'bg-indigo-50 text-indigo-700',
    Event: 'bg-violet-50 text-violet-700',
    Admin: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="space-y-6">
      {/* Header & Category Filter Pills */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Campus Notice Board</h2>
          <p className="text-xs text-slate-500">
            Official announcements from Examinations, T&amp;P Cell, and Administration
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}

          {canManage && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Post Notice
            </button>
          )}
        </div>
      </div>

      {/* Notices Feed */}
      <div className="space-y-4">
        {filtered.map((notice) => {
          const isOpen = !!expanded[notice.id];
          return (
            <div
              key={notice.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-indigo-600" />
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${
                      tagColors[notice.category] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {notice.category}
                  </span>
                  {notice.pinned && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{notice.date}</span>
                  <button
                    type="button"
                    onClick={() => toggleExpand(notice.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    {isOpen ? (
                      <>
                        Collapse <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Read More <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteNotice(notice.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete notice"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-2.5 text-base font-bold text-slate-900">{notice.title}</h3>

              {isOpen ? (
                <div className="mt-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  {notice.description}
                </div>
              ) : (
                <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
                  {notice.description}
                </p>
              )}

              <p className="mt-3 text-[11px] font-medium text-slate-400">
                Posted by {notice.author}
              </p>
            </div>
          );
        })}
      </div>

      {/* Post Notice Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Post Campus Notice</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePostNotice} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Headline *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Lab Practical Viva Schedule — Sem 5"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Issuing Authority
                  </label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Announcement Details *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Write the full circular or instructions..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Pin notice to top
              </label>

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
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
