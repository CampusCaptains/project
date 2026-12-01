import { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CAMPUS_DEPARTMENTS, useCampus } from '../context/CampusContext';
import {
  ACADEMIC_DEPARTMENTS,
  getCoursesForDept,
  getSemestersForCourse,
  inferDepartment,
} from '../utils/academicStructure';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDeptPrefix(dept) {
  const d = String(dept || '').toLowerCase();
  if (d.includes('information')) return 'IT';
  if (d.includes('electron')) return 'EC';
  if (d.includes('mechan')) return 'ME';
  if (d.includes('civil')) return 'CE';
  return 'CS';
}

function buildDefaultSlot(dept, index = 0, prefix = getDeptPrefix(dept)) {
  const courses = getCoursesForDept(dept);
  const targetCourseName = courses[0] || `B.Tech ${prefix}`;
  const validSems = getSemestersForCourse(targetCourseName, dept);
  const targetSemester = validSems[0] || 1;
  return {
    subjectName: '',
    subjectCode: `${prefix}40${index + 1}`,
    targetDepartment: dept,
    targetCourseName,
    targetSemester,
    targetCourse: `${targetCourseName} - Sem ${targetSemester}`,
    day: DAYS[index % DAYS.length],
    time: index === 0 ? '10:00 AM - 11:00 AM' : '11:30 AM - 12:30 PM',
    room: index === 0 ? 'LH-301' : 'LH-302',
  };
}

export default function ApproveAccountModal({ applicant, onClose }) {
  const { data, approveUserAccount } = useCampus();
  const isFaculty = applicant?.role === 'Faculty';

  const initialDept =
    inferDepartment(applicant?.department) || ACADEMIC_DEPARTMENTS[0] || 'Computer Science';
  const initialPrefix = getDeptPrefix(initialDept);
  const initialCourses = getCoursesForDept(initialDept);
  const initialCourse = initialCourses[0] || 'B.Tech Computer Science';
  const initialSemesters = getSemestersForCourse(initialCourse, initialDept);
  const initialSemester = initialSemesters[0] || 1;
  const suggestedRoll = `${initialPrefix}2026${String((data.students?.length || 0) + 11).padStart(2, '0')}`;

  // Student onboarding state
  const [department, setDepartment] = useState(initialDept);
  const [course, setCourse] = useState(initialCourse);
  const [semester, setSemester] = useState(initialSemester);
  const [roll, setRoll] = useState(suggestedRoll);
  const [totalFee, setTotalFee] = useState('68500');
  const [paidAmount, setPaidAmount] = useState('0');
  const [feeStatus, setFeeStatus] = useState('Pending');
  const [instituteEmail, setInstituteEmail] = useState('');
  const [enrollmentNumber, setEnrollmentNumber] = useState('');

  // Faculty onboarding state
  const [designation, setDesignation] = useState('Assistant Professor');
  const [assignedSubjects, setAssignedSubjects] = useState([
    buildDefaultSlot(initialDept, 0, initialPrefix),
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!applicant) return null;

  const availableCourses = getCoursesForDept(department);
  const availableSemesters = getSemestersForCourse(course, department);

  const handleDepartmentChange = (nextDept) => {
    setDepartment(nextDept);
    const nextPrefix = getDeptPrefix(nextDept);
    const nextCourses = getCoursesForDept(nextDept);
    const nextCourse = nextCourses[0] || '';
    const nextSems = getSemestersForCourse(nextCourse, nextDept);
    const nextSem = nextSems[0] || 1;
    if (!isFaculty) {
      setCourse(nextCourse);
      setSemester(nextSem);
      setRoll(`${nextPrefix}2026${String((data.students?.length || 0) + 11).padStart(2, '0')}`);
    } else {
      setAssignedSubjects((prev) =>
        prev.map((row, idx) =>
          idx === 0
            ? {
                ...row,
                targetDepartment: nextDept,
                targetCourseName: nextCourse,
                targetSemester: nextSem,
                targetCourse: `${nextCourse} - Sem ${nextSem}`,
                subjectCode: row.subjectCode || `${nextPrefix}401`,
              }
            : row
        )
      );
    }
  };

  const handleCourseChange = (nextCourse) => {
    setCourse(nextCourse);
    const validSems = getSemestersForCourse(nextCourse, department);
    if (!validSems.includes(Number(semester))) {
      setSemester(validSems[0] || 1);
    }
  };

  const handleFeeNumbersChange = (nextTotalStr, nextPaidStr) => {
    setTotalFee(nextTotalStr);
    setPaidAmount(nextPaidStr);
    const t = Number(nextTotalStr) || 0;
    const p = Number(nextPaidStr) || 0;
    if (t > 0 && p >= t) setFeeStatus('Paid');
    else if (p > 0) setFeeStatus('Partial');
    else setFeeStatus('Pending');
  };

  const addSubjectSlot = () => {
    setAssignedSubjects((prev) => [
      ...prev,
      buildDefaultSlot(department, prev.length, getDeptPrefix(department)),
    ]);
  };

  const removeSubjectSlot = (idx) => {
    setAssignedSubjects((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateSubjectSlot = (idx, key, value) => {
    setAssignedSubjects((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (key === 'targetDepartment') {
          const nextCourses = getCoursesForDept(value);
          const nextCourseName = nextCourses[0] || '';
          const nextSems = getSemestersForCourse(nextCourseName, value);
          const nextSem = nextSems[0] || 1;
          return {
            ...row,
            targetDepartment: value,
            targetCourseName: nextCourseName,
            targetSemester: nextSem,
            targetCourse: `${nextCourseName} - Sem ${nextSem}`,
          };
        }
        if (key === 'targetCourseName') {
          const nextSems = getSemestersForCourse(value, row.targetDepartment || department);
          const nextSem = nextSems.includes(Number(row.targetSemester))
            ? Number(row.targetSemester)
            : nextSems[0] || 1;
          return {
            ...row,
            targetCourseName: value,
            targetSemester: nextSem,
            targetCourse: `${value} - Sem ${nextSem}`,
          };
        }
        if (key === 'targetSemester') {
          const nextSem = Number(value) || 1;
          return {
            ...row,
            targetSemester: nextSem,
            targetCourse: `${row.targetCourseName} - Sem ${nextSem}`,
          };
        }
        return { ...row, [key]: value };
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isFaculty) {
      const validSlots = assignedSubjects
        .filter((s) => s.subjectName.trim() && s.subjectCode.trim())
        .map(({ targetCourseName: _c, targetSemester: _s, ...rest }) => rest);
      if (validSlots.length === 0) {
        setError('Please assign at least one Subject Name & Code before approving faculty.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await approveUserAccount(applicant.id, {
          department,
          designation,
          assignedSubjects: validSlots,
          instituteEmail: instituteEmail.trim().toLowerCase(),
          enrollmentNumber: enrollmentNumber.trim(),
        });
        if (res && res.ok === false) {
          setError(res.message || 'Could not approve account.');
          return;
        }
        onClose();
      } finally {
        setSubmitting(false);
      }
    } else {
      const semNum = Number(semester) || 1;
      if (!course || !semNum || !roll.trim()) {
        setError('Course, Semester, and Roll Number are required.');
        return;
      }
      const courseSemester = `${course} - Sem ${semNum}`;
      const batch = semNum % 2 === 1 ? 'odd' : 'even';
      setSubmitting(true);
      try {
        const res = await approveUserAccount(applicant.id, {
          department,
          course,
          semester: semNum,
          courseSemester,
          batch,
          roll,
          totalFee: Number(totalFee) || 0,
          paidAmount: Number(paidAmount) || 0,
          feeStatus,
          instituteEmail: instituteEmail.trim().toLowerCase(),
          enrollmentNumber: enrollmentNumber.trim(),
        });
        if (res && res.ok === false) {
          setError(res.message || 'Could not approve account.');
          return;
        }
        onClose();
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Approve &amp; Configure Account
              </h3>
              <p className="text-xs text-slate-500">
                {applicant.name} ({applicant.id}) • {applicant.email} •{' '}
                <span className="font-semibold text-indigo-600">{applicant.role}</span>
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

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isFaculty ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {CAMPUS_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Course *
                  </label>
                  <select
                    required
                    value={course}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {availableCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester *
                  </label>
                  <select
                    required
                    value={String(semester)}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {availableSemesters.map((sem) => (
                      <option key={sem} value={String(sem)}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Roll / Enrollment No. *
                  </label>
                  <input
                    required
                    type="text"
                    value={roll}
                    onChange={(e) => setRoll(e.target.value)}
                    placeholder="e.g. IT202616"
                    className="w-full rounded-xl border border-slate-200 font-mono text-sm px-3 py-2 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Fee Status
                  </label>
                  <select
                    value={feeStatus}
                    onChange={(e) => setFeeStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Total Semester Fee (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={totalFee}
                    onChange={(e) => handleFeeNumbersChange(e.target.value, paidAmount)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Paid Amount (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={paidAmount}
                    onChange={(e) => handleFeeNumbersChange(totalFee, e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-indigo-50/70 px-3.5 py-2.5 text-[11px] text-indigo-800">
                Approving will create the Student profile, enroll them in{' '}
                <strong>{course} — Sem {semester} ({department})</strong>, and generate their itemized fee ledger in MongoDB.
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {CAMPUS_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Designation *
                  </label>
                  <input
                    required
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Assistant Professor"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Assigned Subjects &amp; Lecture Slots *
                  </label>
                  <button
                    type="button"
                    onClick={addSubjectSlot}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Subject Slot
                  </button>
                </div>

                {assignedSubjects.map((slot, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-600 uppercase">
                        Subject Assignment #{idx + 1}
                      </span>
                      {assignedSubjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSubjectSlot(idx)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Subject Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={slot.subjectName}
                          onChange={(e) =>
                            updateSubjectSlot(idx, 'subjectName', e.target.value)
                          }
                          placeholder="e.g. Web Technologies & Cloud"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Subject Code *
                        </label>
                        <input
                          required
                          type="text"
                          value={slot.subjectCode}
                          onChange={(e) =>
                            updateSubjectSlot(idx, 'subjectCode', e.target.value)
                          }
                          placeholder="e.g. IT401"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Target Department
                        </label>
                        <select
                          value={slot.targetDepartment}
                          onChange={(e) =>
                            updateSubjectSlot(idx, 'targetDepartment', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          {CAMPUS_DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Target Course
                        </label>
                        <select
                          value={slot.targetCourseName}
                          onChange={(e) =>
                            updateSubjectSlot(idx, 'targetCourseName', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          {getCoursesForDept(slot.targetDepartment || department).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Semester
                        </label>
                        <select
                          value={String(slot.targetSemester)}
                          onChange={(e) =>
                            updateSubjectSlot(idx, 'targetSemester', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          {getSemestersForCourse(
                            slot.targetCourseName,
                            slot.targetDepartment || department
                          ).map((sem) => (
                            <option key={sem} value={String(sem)}>
                              Sem {sem}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Day of Week
                        </label>
                        <select
                          value={slot.day}
                          onChange={(e) => updateSubjectSlot(idx, 'day', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          {DAYS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Time Slot
                        </label>
                        <input
                          required
                          type="text"
                          value={slot.time}
                          onChange={(e) => updateSubjectSlot(idx, 'time', e.target.value)}
                          placeholder="10:00 AM - 11:00 AM"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Room No.
                        </label>
                        <input
                          required
                          type="text"
                          value={slot.room}
                          onChange={(e) => updateSubjectSlot(idx, 'room', e.target.value)}
                          placeholder="LH-302"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-indigo-50/70 px-3.5 py-2.5 text-[11px] text-indigo-800">
                Approving will create the Faculty profile and automatically publish these lecture slots to the live Timetable across all devices.
              </div>
            </>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div>
              <p className="text-xs font-bold text-slate-800">
                Credential Swap (Optional at Approval)
              </p>
              <p className="text-[11px] text-slate-500">
                Leave blank to allow personal email sign-in until assigned later. Setting either field disables personal email login for this account.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Institute Email
                </label>
                <input
                  type="email"
                  value={instituteEmail}
                  onChange={(e) => setInstituteEmail(e.target.value)}
                  placeholder="name@smartcampus.edu.in"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  {isFaculty ? 'Employee / Enrollment No.' : 'Enrollment Number'}
                </label>
                <input
                  type="text"
                  value={enrollmentNumber}
                  onChange={(e) => setEnrollmentNumber(e.target.value)}
                  placeholder={isFaculty ? 'e.g. FAC2026CS01' : 'e.g. CS202616'}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {submitting ? 'Finalizing Approval...' : 'Approve & Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
