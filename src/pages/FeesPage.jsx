import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Lock,
  Plus,
  Receipt,
  Wallet,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { SortIcon, sortRows, useTableSort } from '../components/CascadeFilterBar';

export default function FeesPage() {
  const {
    data,
    activeRole,
    activeStudent,
    visibleStudents,
    addFee,
    updateFee,
    updateStudent,
  } = useCampus();
  const [modalOpen, setModalOpen] = useState(false);
  const [lastPaidMsg, setLastPaidMsg] = useState('');
  const [selectedAdminStudentId, setSelectedAdminStudentId] = useState('All');

  const [form, setForm] = useState({
    studentId: activeStudent?.id || 'STU-101',
    title: '',
    category: 'Academic',
    amount: '',
    dueDate: '2026-12-20',
  });

  const isAdmin = activeRole === 'admin';
  const isStudent = activeRole === 'student';
  const { sortKey, sortDir, toggleSort } = useTableSort('dueDate', 'asc');

  const scopedFees = useMemo(() => {
    let base = [];
    if (isStudent) {
      base = (data.fees || []).filter((f) => f.studentId === activeStudent?.id);
    } else if (isAdmin) {
      base =
        selectedAdminStudentId === 'All'
          ? data.fees || []
          : (data.fees || []).filter((f) => f.studentId === selectedAdminStudentId);
    }
    return sortRows(base, sortKey, sortDir, (fee, key) => {
      if (key === 'studentName') {
        const owner = (data.students || []).find((s) => s.id === fee.studentId);
        return owner?.name || fee.studentId || '';
      }
      if (key === 'amount') return Number(fee.amount ?? 0);
      return fee?.[key];
    });
  }, [data.fees, data.students, isStudent, isAdmin, activeStudent?.id, selectedAdminStudentId, sortKey, sortDir]);

  const totalFee = scopedFees.reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalPaid = scopedFees
    .filter((f) => f.status === 'Paid')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const pendingBalance = totalFee - totalPaid;

  const handlePayDemo = (fee) => {
    const receiptNo = `RCPT-${Math.floor(10000 + Math.random() * 90000)}`;
    const today = new Date().toISOString().slice(0, 10);
    updateFee(fee.id, {
      status: 'Paid',
      paidDate: today,
      receiptNo,
    });
    const student = (data.students || []).find((s) => s.id === fee.studentId);
    if (student) {
      const studentFeesAfter = (data.fees || []).map((f) =>
        f.id === fee.id ? { ...f, status: 'Paid' } : f
      ).filter((f) => f.studentId === student.id);
      const nextPaid = studentFeesAfter
        .filter((f) => f.status === 'Paid')
        .reduce((sum, f) => sum + Number(f.amount || 0), 0);
      const nextTotal = studentFeesAfter.reduce((sum, f) => sum + Number(f.amount || 0), 0);
      updateStudent(student.id, {
        totalFee: nextTotal,
        paidAmount: nextPaid,
        feeStatus: nextPaid >= nextTotal ? 'Paid' : nextPaid > 0 ? 'Partial' : 'Pending',
      });
    }
    setLastPaidMsg(
      `Payment of ₹${Number(fee.amount).toLocaleString('en-IN')} succeeded for "${fee.title}". Receipt ${receiptNo} generated.`
    );
  };

  const handleAddFee = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount) return;
    addFee({
      studentId: form.studentId || activeStudent?.id || 'STU-101',
      title: form.title,
      category: form.category,
      amount: Number(form.amount) || 0,
      dueDate: form.dueDate,
      paidDate: null,
      status: 'Pending',
      receiptNo: null,
    });
    setForm({
      studentId: activeStudent?.id || 'STU-101',
      title: '',
      category: 'Academic',
      amount: '',
      dueDate: '2026-12-20',
    });
    setModalOpen(false);
  };

  if (activeRole === 'faculty') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-heading text-base font-bold text-slate-900">
          Fee Administration Restricted
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
          Student fee ledgers and financial records are restricted to Administrators and individual students.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Total Semester Fee
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            ₹{totalFee.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isStudent
              ? `${activeStudent?.name} (${activeStudent?.roll})`
              : selectedAdminStudentId === 'All'
              ? 'All enrolled students'
              : (data.students || []).find((s) => s.id === selectedAdminStudentId)?.name || 'Selected Student'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Total Paid
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            ₹{totalPaid.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {scopedFees.filter((f) => f.status === 'Paid').length} receipts issued
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Pending Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700">
            ₹{pendingBalance.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {scopedFees.filter((f) => f.status === 'Pending').length} pending items
          </p>
        </div>
      </div>

      {lastPaidMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{lastPaidMsg}</span>
        </div>
      )}

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Itemized Fee Ledger &amp; Receipts
            </h2>
            <p className="text-xs text-slate-500">
              {isStudent
                ? 'Your personal semester fee ledger and payment receipts'
                : 'Filter by student or add fee entries as Admin'}
            </p>
          </div>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedAdminStudentId}
                onChange={(e) => setSelectedAdminStudentId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="All">All Students</option>
                {(data.students || []).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.roll})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({
                    ...prev,
                    studentId:
                      selectedAdminStudentId !== 'All'
                        ? selectedAdminStudentId
                        : data.students?.[0]?.id || 'STU-101',
                  }));
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add Fee Record
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                {isAdmin && (
                  <th
                    onClick={() => toggleSort('studentName')}
                    className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                  >
                    Student <SortIcon colKey="studentName" sortKey={sortKey} sortDir={sortDir} />
                  </th>
                )}
                <th
                  onClick={() => toggleSort('title')}
                  className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                >
                  Fee Head <SortIcon colKey="title" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('category')}
                  className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                >
                  Category <SortIcon colKey="category" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('dueDate')}
                  className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                >
                  Due Date <SortIcon colKey="dueDate" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th className="px-5 py-3">Receipt</th>
                <th
                  onClick={() => toggleSort('amount')}
                  className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                >
                  Amount <SortIcon colKey="amount" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th
                  onClick={() => toggleSort('status')}
                  className="cursor-pointer select-none px-5 py-3 hover:text-indigo-700"
                >
                  Status <SortIcon colKey="status" sortKey={sortKey} sortDir={sortDir} />
                </th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scopedFees.map((fee) => {
                const owner = (data.students || []).find((s) => s.id === fee.studentId);
                return (
                  <tr key={fee.id} className="hover:bg-slate-50/60">
                    {isAdmin && (
                      <td className="px-5 py-3.5 text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {owner?.name || fee.studentId}
                        </span>
                        {owner?.roll && (
                          <span className="block font-mono text-[10px] text-slate-400">
                            {owner.roll}
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{fee.title}</td>
                  <td className="px-5 py-3.5 text-slate-600">{fee.category}</td>
                  <td className="px-5 py-3.5 text-slate-600">{fee.dueDate}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-600">
                    {fee.receiptNo ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Receipt className="h-3.5 w-3.5" />
                        {fee.receiptNo}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    ₹{Number(fee.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        fee.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {fee.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => handlePayDemo(fee)}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Pay Now (Demo)
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Paid {fee.paidDate}
                      </span>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
          {scopedFees.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              No fee records found for this selection.
            </div>
          )}
        </div>
      </div>

      {/* Add Fee Record Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Fee Record</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddFee} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Student *
                </label>
                <select
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {(data.students || []).map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.roll} • {st.department})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Fee Title *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Industrial Visit & Workshop Fee"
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
                    <option value="Academic">Academic</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Examination">Examination</option>
                    <option value="Transport">Transport</option>
                    <option value="Activity">Activity</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Amount (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="2500"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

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
                  Add Fee Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
