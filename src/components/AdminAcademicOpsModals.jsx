import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  History,
  RefreshCw,
  RotateCcw,
  Undo2,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { getMaxSemesterForCourse, inferCourse, inferSemester } from '../utils/academicStructure';

export function SemesterRolloverModal({ open, onClose }) {
  const {
    data,
    academicTerm,
    rolloverHistory,
    runSemesterRollover,
    undoSemesterRollover,
    resetSemesterRollover,
  } = useCampus();

  const [mode, setMode] = useState('odd-to-even');
  const [graduateFinalEven, setGraduateFinalEven] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const preview = useMemo(() => {
    const students = data.students || [];
    let eligibleOdd = 0;
    let eligibleAll = 0;
    let finalSemCount = 0;
    let graduatedAlready = 0;

    students.forEach((st) => {
      if (st.status === 'Graduated') {
        graduatedAlready += 1;
        return;
      }
      if (st.status === 'Inactive') return;
      const course =
        st.course ||
        inferCourse(st.courseSemester || '', st.department || '', st.roll || '') ||
        'B.Tech Computer Science';
      const maxSem = getMaxSemesterForCourse(course);
      const sem = Number(st.semester) || inferSemester(st) || 1;
      if (sem % 2 === 1 && sem < maxSem) eligibleOdd += 1;
      if (sem < maxSem) eligibleAll += 1;
      if (sem >= maxSem) finalSemCount += 1;
    });

    return {
      total: students.length,
      eligibleOdd,
      eligibleAll,
      finalSemCount,
      graduatedAlready,
    };
  }, [data.students]);

  if (!open) return null;

  const handleRun = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await runSemesterRollover({ mode, graduateFinalEven });
      if (res?.ok) {
        const s = res.summary || {};
        setFeedback({
          ok: true,
          message: `Roll-over complete (${res.academicTerm}): ${s.promotedCount ?? 0} promoted, ${s.graduatedCount ?? 0} graduated, ${s.unchangedCount ?? 0} unchanged. Pre-roll-over snapshot saved.`,
        });
      } else {
        setFeedback({ ok: false, message: res?.message || 'Roll-over failed.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUndo = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await undoSemesterRollover();
      if (res?.ok) {
        setFeedback({
          ok: true,
          message: `Reverted last semester roll-over (snapshot ${res.restoredFrom}).`,
        });
      } else {
        setFeedback({ ok: false, message: res?.message || 'Could not undo roll-over.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await resetSemesterRollover();
      if (res?.ok) {
        setFeedback({
          ok: true,
          message: `Restored all student records to the initial pre-roll-over baseline snapshot.`,
        });
      } else {
        setFeedback({ ok: false, message: res?.message || 'Could not reset roll-over.' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <RefreshCw className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Odd-to-Even Semester Roll-Over
              </h3>
              <p className="text-xs text-slate-500">
                Current Term: <strong className="text-indigo-700">{academicTerm}</strong> · Snapshots saved automatically for Undo &amp; Reset
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedback && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              feedback.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3 text-xs">
            <p className="font-semibold text-slate-400">Total Students</p>
            <p className="mt-1 font-heading text-lg font-extrabold text-slate-900">{preview.total}</p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3 text-xs">
            <p className="font-semibold text-indigo-500">Eligible Odd Sem</p>
            <p className="mt-1 font-heading text-lg font-extrabold text-indigo-700">{preview.eligibleOdd}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-xs">
            <p className="font-semibold text-amber-600">Final Sem (4/6/8)</p>
            <p className="mt-1 font-heading text-lg font-extrabold text-amber-700">{preview.finalSemCount}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-xs">
            <p className="font-semibold text-emerald-600">Graduated</p>
            <p className="mt-1 font-heading text-lg font-extrabold text-emerald-700">{preview.graduatedAlready}</p>
          </div>
        </div>

        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Roll-Over Mode
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                  mode === 'odd-to-even'
                    ? 'border-indigo-300 bg-white ring-1 ring-indigo-200'
                    : 'border-slate-200 bg-white/60'
                }`}
              >
                <input
                  type="radio"
                  name="rolloverMode"
                  checked={mode === 'odd-to-even'}
                  onChange={() => setMode('odd-to-even')}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">Odd → Even Semesters</p>
                  <p className="text-[11px] text-slate-500">
                    Advances Sem 1→2, 3→4, 5→6, 7→8; leaves active even semesters untouched.
                  </p>
                </div>
              </label>
              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                  mode === 'advance-all'
                    ? 'border-indigo-300 bg-white ring-1 ring-indigo-200'
                    : 'border-slate-200 bg-white/60'
                }`}
              >
                <input
                  type="radio"
                  name="rolloverMode"
                  checked={mode === 'advance-all'}
                  onChange={() => setMode('advance-all')}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-bold text-slate-900">Advance All Cohorts</p>
                  <p className="text-[11px] text-slate-500">
                    Advances all active students (+1 sem) and graduates final-semester students.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {mode === 'odd-to-even' && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={graduateFinalEven}
                onChange={(e) => setGraduateFinalEven(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>
                Also mark final-semester students (Sem 4 M.Tech / Sem 6 BCA/MCA/B.Sc/Diploma / Sem 8 B.Tech) as <strong>Graduated</strong>
              </span>
            </label>
          )}
        </div>

        {/* Snapshot History */}
        {rolloverHistory.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <History className="h-3.5 w-3.5 text-indigo-600" />
                Saved Roll-Over Snapshots ({rolloverHistory.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100 disabled:opacity-50"
                >
                  <Undo2 className="h-3 w-3" />
                  Undo Last
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 disabled:opacity-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset to Baseline
                </button>
              </div>
            </div>
            <div className="max-h-32 space-y-1.5 overflow-y-auto">
              {rolloverHistory.map((snap, idx) => (
                <div
                  key={snap.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-[11px]"
                >
                  <span className="font-semibold text-slate-800">
                    {idx === 0 ? 'Latest: ' : ''}
                    {snap.label} ({snap.academicTermBefore} → {snap.academicTermAfter})
                  </span>
                  <span className="font-mono text-slate-500">
                    {snap.summary?.promotedCount ?? 0} promoted · {snap.summary?.graduatedCount ?? 0} graduated
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            {busy ? 'Applying Roll-Over...' : 'Execute Semester Roll-Over'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BulkSeedStudentsModal({ open, onClose }) {
  const { data, seedBulkStudents } = useCampus();
  const [mode, setMode] = useState('upsert');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (!open) return null;

  const currentCount = (data.students || []).length;
  const existingBulkCount = (data.students || []).filter((s) =>
    String(s.id || '').startsWith('STU-BULK-')
  ).length;

  const handleSeed = async () => {
    if (!confirmed) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await seedBulkStudents(mode);
      if (res?.ok) {
        setResult({
          ok: true,
          message: `Seed complete (${res.classCount || 30} classes): ${res.insertedCount ?? 0} new student(s) inserted${
            res.removedCount ? `, ${res.removedCount} replaced` : ''
          }. Total roster: ${res.totalStudents ?? (data.students || []).length + (res.insertedCount ?? 0)} students.`,
        });
      } else {
        setResult({ ok: false, message: res?.message || 'Bulk seed failed.' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Bulk Seed ~300 Students
              </h3>
              <p className="text-xs text-slate-500">
                5 Departments × 15 Courses × 2 Batches = 30 Classes (10 students/class)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {result && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              result.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{result.message}</span>
          </div>
        )}

        <div className="space-y-3 text-xs text-slate-600">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <p className="font-semibold text-slate-800">Current Roster Status</p>
            <p className="mt-1">
              Active Directory: <strong>{currentCount}</strong> students (
              <strong>{existingBulkCount}</strong> bulk-seeded records present).
            </p>
          </div>

          <div className="space-y-2">
            <label className="block font-bold text-slate-700">Seed Mode</label>
            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                mode === 'upsert'
                  ? 'border-teal-300 bg-teal-50/40 ring-1 ring-teal-200'
                  : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="seedMode"
                checked={mode === 'upsert'}
                onChange={() => setMode('upsert')}
                className="mt-0.5"
              />
              <div>
                <p className="font-bold text-slate-900">
                  Idempotent Non-Destructive Seed (Recommended)
                </p>
                <p className="text-[11px] text-slate-500">
                  Inserts only missing <code className="font-mono">STU-BULK-*</code> records. Preserves <code className="font-mono">STU-101</code>, custom students, and any admin edits.
                </p>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                mode === 'reset-seeded'
                  ? 'border-amber-300 bg-amber-50/40 ring-1 ring-amber-200'
                  : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="seedMode"
                checked={mode === 'reset-seeded'}
                onChange={() => setMode('reset-seeded')}
                className="mt-0.5"
              />
              <div>
                <p className="font-bold text-slate-900">Reset &amp; Re-Seed Bulk Cohort</p>
                <p className="text-[11px] text-slate-500">
                  Replaces existing <code className="font-mono">STU-BULK-*</code> records with a fresh 300-student cohort while keeping <code className="font-mono">STU-101</code> and manually created accounts.
                </p>
              </div>
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="rounded border-slate-300 text-teal-600"
            />
            <span>
              I confirm seeding 300 student records across all 30 institutional classes.
            </span>
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!confirmed || busy}
            onClick={handleSeed}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50"
          >
            <Database className="h-3.5 w-3.5" />
            {busy ? 'Seeding 300 Students...' : 'Run Bulk Seed (300)'}
          </button>
        </div>
      </div>
    </div>
  );
}
