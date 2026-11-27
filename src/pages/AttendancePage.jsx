import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Save, Users } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const SUBJECTS = [
  { code: 'CS501', name: 'Data Structures & Algorithms' },
  { code: 'CS502', name: 'Operating Systems' },
  { code: 'CS503', name: 'Database Management Systems' },
  { code: 'CS504', name: 'Computer Networks' },
  { code: 'CS505', name: 'Software Engineering' },
];

export default function AttendancePage() {
  const { data, activeRole, activeStudent, backendConnected, markBulkAttendance } = useCampus();
  const [selectedSubject, setSelectedSubject] = useState('CS501');
  const [records, setRecords] = useState(() => {
    const initial = {};
    data.students.forEach((s) => {
      initial[s.id] = 'Present';
    });
    return initial;
  });
  const [savedMessage, setSavedMessage] = useState('');

  const isStaff = activeRole === 'faculty' || activeRole === 'admin';

  const toggleStatus = (studentId, status) => {
    setRecords((prev) => ({ ...prev, [studentId]: status }));
    setSavedMessage('');
  };

  const markAll = (status) => {
    const next = {};
    data.students.forEach((s) => {
      next[s.id] = status;
    });
    setRecords(next);
    setSavedMessage('');
  };

  const handleSaveAttendance = () => {
    markBulkAttendance(selectedSubject, records);
    const subjName =
      SUBJECTS.find((s) => s.code === selectedSubject)?.name || selectedSubject;
    setSavedMessage(
      `Attendance saved for ${subjName} and persisted to ${
        backendConnected ? 'MongoDB' : 'localStorage'
      }.`
    );
  };

  const classesNeededFor75 = (attended, total) => {
    if (total === 0 || attended / total >= 0.75) return 0;
    // Solve (attended + x) / (total + x) >= 0.75 => x >= 3*total - 4*attended
    return Math.max(0, Math.ceil(3 * total - 4 * attended));
  };

  if (!isStaff) {
    const courses = activeStudent?.attendance || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              My Subject-Wise Attendance
            </h2>
            <p className="text-xs text-slate-500">
              {activeStudent?.name} ({activeStudent?.roll}) • Minimum 75% required for End-Sem Exams
            </p>
          </div>
          <span className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            Semester {activeStudent?.semester}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => {
            const isLow = course.percentage < 75;
            const needed = classesNeededFor75(course.attended, course.total);

            return (
              <div
                key={course.code}
                className={`rounded-2xl border bg-white p-5 shadow-2xs ${
                  isLow ? 'border-amber-300 ring-1 ring-amber-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {course.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{course.subject}</h3>
                    <p className="text-xs text-slate-500">{course.faculty}</p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                      isLow
                        ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                        : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    }`}
                  >
                    {isLow ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {course.percentage}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-600">
                    <span>
                      Attended: {course.attended} / {course.total} lectures
                    </span>
                    <span>Target: 75%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isLow ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, course.percentage)}%` }}
                    />
                  </div>
                </div>

                {isLow && (
                  <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-semibold">
                      Below 75% threshold — attend {needed} consecutive class
                      {needed === 1 ? '' : 'es'} to recover.
                    </p>
                    {course.weakUnit && (
                      <p className="mt-1 text-amber-800">
                        Weak topic flagged: <span className="font-semibold">{course.weakUnit}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Faculty / Admin Attendance Marker
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Mark Today&apos;s Attendance</h2>
          <p className="text-xs text-slate-500">
            Toggle Present / Absent per student and save to persist updated percentages
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setSavedMessage('');
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {SUBJECTS.map((subj) => (
              <option key={subj.code} value={subj.code}>
                {subj.code} — {subj.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => markAll('Present')}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            All Present
          </button>

          <button
            type="button"
            onClick={handleSaveAttendance}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Save className="h-3.5 w-3.5" />
            Save Attendance
          </button>
        </div>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Users className="h-4 w-4 text-indigo-600" />
            <span>Class Roster ({data.students.length} Students)</span>
          </div>
          <span className="text-xs text-slate-500">Course: {selectedSubject}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {data.students.map((student) => {
            const subjStats = student.attendance.find((a) => a.code === selectedSubject);
            const currentStatus = records[student.id] || 'Present';
            const isLow = (subjStats?.percentage ?? 100) < 75;

            return (
              <div
                key={student.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{student.name}</p>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {student.roll}
                    </span>
                    {isLow && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                        <AlertTriangle className="h-3 w-3" />
                        &lt;75%
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Current: {subjStats ? `${subjStats.attended}/${subjStats.total} (${subjStats.percentage}%)` : 'No record'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus(student.id, 'Present')}
                    className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                      currentStatus === 'Present'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStatus(student.id, 'Absent')}
                    className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                      currentStatus === 'Absent'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
