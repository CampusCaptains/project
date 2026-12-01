import { useMemo, useState } from 'react';
import { LifeBuoy, MessageSquarePlus, Plus, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const CATEGORIES = ['Hostel', 'IT/Wi-Fi', 'Transport', 'Academics'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

export default function ComplaintsPage() {
  const {
    data,
    currentUser,
    activeRole,
    activeStudent,
    visibleStudents,
    addComplaint,
    updateComplaint,
  } = useCampus();

  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('In Progress');

  const [form, setForm] = useState({
    category: 'IT/Wi-Fi',
    subject: '',
    description: '',
    priority: 'Medium',
  });

  const isStaff = activeRole === 'admin' || activeRole === 'faculty';

  // Scope visible tickets by role so students never view other students' helpdesk records
  const visibleComplaints = useMemo(() => {
    const all = data.complaints || [];
    if (activeRole === 'admin') return all;
    if (activeRole === 'faculty') {
      const deptRolls = new Set(visibleStudents.map((s) => s.roll?.toLowerCase()).filter(Boolean));
      const deptNames = new Set(visibleStudents.map((s) => s.name?.toLowerCase()).filter(Boolean));
      return all.filter(
        (t) =>
          deptRolls.has(String(t.roll || '').toLowerCase()) ||
          deptNames.has(String(t.studentName || '').toLowerCase()) ||
          t.submittedById === currentUser?.id
      );
    }
    const myRoll = String(activeStudent?.roll || '').toLowerCase();
    const myName = String(activeStudent?.name || currentUser?.name || '').toLowerCase();
    return all.filter(
      (t) =>
        (myRoll && String(t.roll || '').toLowerCase() === myRoll) ||
        (myName && String(t.studentName || '').toLowerCase() === myName) ||
        (currentUser?.id && t.submittedById === currentUser.id)
    );
  }, [data.complaints, activeRole, visibleStudents, activeStudent, currentUser]);

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (!form.subject.trim()) return;
    addComplaint({
      studentName: activeStudent?.name || currentUser?.name || 'Student',
      roll: activeStudent?.roll || currentUser?.id || '',
      submittedById: currentUser?.id || '',
      category: form.category,
      subject: form.subject,
      description: form.description,
      priority: form.priority,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
      response: form.description
        ? `Student note: ${form.description} — Ticket queued for campus helpdesk.`
        : 'Ticket logged and queued for campus helpdesk review.',
    });
    setForm({
      category: 'IT/Wi-Fi',
      subject: '',
      description: '',
      priority: 'Medium',
    });
    setNewTicketOpen(false);
  };

  const openReplyModal = (ticket) => {
    setReplyTarget(ticket);
    setReplyStatus(ticket.status);
    setReplyText(ticket.response || '');
  };

  const handleSaveReply = (e) => {
    e.preventDefault();
    if (!replyTarget) return;
    updateComplaint(replyTarget.id, {
      status: replyStatus,
      response: replyText.trim() || replyTarget.response,
    });
    setReplyTarget(null);
  };

  const statusStyles = {
    Open: 'bg-rose-50 text-rose-700 ring-rose-200',
    'In Progress': 'bg-amber-50 text-amber-700 ring-amber-200',
    Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Complaints &amp; Helpdesk</h2>
          <p className="text-xs text-slate-500">
            Submit Hostel, IT/Wi-Fi, Transport, or Academic support tickets and track resolution
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewTicketOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Submit New Ticket
        </button>
      </div>

      {/* Tickets Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {visibleComplaints.map((ticket) => (
          <div
            key={ticket.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <LifeBuoy className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {ticket.id} • {ticket.category}
                    </span>
                    <p className="text-xs font-medium text-slate-600">
                      {ticket.studentName} ({ticket.roll})
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                    statusStyles[ticket.status] || 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ticket.status}
                </span>
              </div>

              <h3 className="mt-3 text-sm font-bold text-slate-900">{ticket.subject}</h3>

              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-700">Official Update: </span>
                {ticket.response}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
              <span>
                Priority: <strong className="text-slate-600">{ticket.priority}</strong> •{' '}
                {ticket.createdAt}
              </span>

              {isStaff && (
                <div className="flex items-center gap-2">
                  <select
                    value={ticket.status}
                    onChange={(e) =>
                      updateComplaint(ticket.id, { status: e.target.value })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openReplyModal(ticket)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <MessageSquarePlus className="h-3 w-3" />
                    Reply
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {visibleComplaints.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No helpdesk tickets found for your scope.
        </div>
      )}

      {/* New Ticket Modal */}
      {newTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Submit Helpdesk Ticket</h3>
              <button
                type="button"
                onClick={() => setNewTicketOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTicket} className="space-y-3.5">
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
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Subject *
                </label>
                <input
                  required
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Brief summary of the issue"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Include block/room number, route, or lab workstation details..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewTicketOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Respond to {replyTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-700">{replyTarget.subject}</p>

            <form onSubmit={handleSaveReply} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ticket Status
                </label>
                <select
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Official Response *
                </label>
                <textarea
                  required
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Update Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
