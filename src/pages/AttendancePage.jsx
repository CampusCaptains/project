import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Save, Users } from 'lucide-react';
import { departmentsMatch, useCampus } from '../context/CampusContext';
import {
  CascadeFilterBar,
  SortBar,
  sortRows,
  useCascadeFilter,
  useTableSort,
} from '../components/CascadeFilterBar';
import { ACADEMIC_DEPARTMENTS, inferSemester } from '../utils/academicStructure';

const DEFAULT_SUBJECTS = [
  { code: 'CS501', name: 'Data Structures & Algorithms', department: 'Computer Science' },
  { code: 'CS502', name: 'Operating Systems', department: 'Computer Science' },
  { code: 'CS503', name: 'Database Management Systems', department: 'Information Technology' },
  { code: 'CS504', name: 'Computer Networks', department: 'Electronics & Comm.' },
  { code: 'CS505', name: 'Software Engineering', department: 'Computer Science' },
];

export default function AttendancePage() {
  const {
    data,
    activeRole,
    activeStudent,
    facultyDepartments,
    facultySubjects,
    visibleStudents,
    backendConnected,
    markBulkAttendance,
  } = useCampus();

  const isStaff = activeRole === 'faculty' || activeRole === 'admin';

  const allowedDepts = useMemo(() => {
    if (activeRole === 'faculty' && facultyDepartments.length > 0) {
      return facultyDepartments;
    }
    return ACADEMIC_DEPARTMENTS;
  }, [activeRole, facultyDepartments]);

  const cascade = useCascadeFilter(activeRole === 'faculty' ? allowedDepts : []);
  const { sortKey, sortDir, toggleSort } = useTableSort('roll', 'asc');
  const {
    sortKey: studentSortKey,
    sortDir: studentSortDir,
    toggleSort: toggleStudentSort,
  } = useTableSort('percentage', 'asc');

  const availableSubjects = useMemo(() => {
    if (activeRole === 'faculty' && facultySubjects.length > 0) {
      return facultySubjects.map((s) => ({
        code: s.subjectCode,
        name: s.subjectName,
        department: s.targetDepartment,
      }));
    }
    const map = new Map();
    DEFAULT_SUBJECTS.forEach((s) => map.set(s.code, s));
    (data.faculty || []).forEach((fac) => {
      (fac.assignedSubjects || []).forEach((asg) => {
        if (asg.subjectCode && !map.has(asg.subjectCode)) {
          map.set(asg.subjectCode, {
            code: asg.subjectCode,
            name: asg.subjectName,
            department: asg.targetDepartment || fac.department,
          });
        }
      });
    });
    (data.timetable || []).forEach((slot) => {
      if (slot.code && !map.has(slot.code)) {
        map.set(slot.code, {
          code: slot.code,
          name: slot.subject,
          department: slot.department || 'Computer Science',
        });
      }
    });
    const all = Array.from(map.values());
    if (cascade.dept !== 'All') {
      const deptFiltered = all.filter((s) => departmentsMatch(s.department, cascade.dept));
      if (deptFiltered.length > 0) return deptFiltered;
    }
    return all;
  }, [activeRole, facultySubjects, data.faculty, data.timetable, cascade.dept]);

  const [selectedSubject, setSelectedSubject] = useState(
    () => availableSubjects[0]?.code || 'CS501'
  );

  useEffect(() => {
    if (
      availableSubjects.length > 0 &&
      !availableSubjects.some((s) => s.code === selectedSubject)
    ) {
      setSelectedSubject(availableSubjects[0].code);
    }
  }, [availableSubjects, selectedSubject]);

  const selectedSubjectObj = useMemo(
    () => availableSubjects.find((s) => s.code === selectedSubject) || availableSubjects[0],
    [availableSubjects, selectedSubject]
  );

  const rosterStudents = useMemo(() => {
    let base;
    if (cascade.isActive) {
      base = visibleStudents.filter((s) => cascade.filterStudent(s));
    } else if (!selectedSubjectObj?.department) {
      base = visibleStudents;
    } else {
      const deptMatches = visibleStudents.filter((s) =>
        departmentsMatch(s.department, selectedSubjectObj.department)
      );
      base = deptMatches.length > 0 ? deptMatches : visibleStudents;
    }
    return sortRows(base, sortKey, sortDir, (student, key) => {
      if (key === 'semester') return inferSemester(student) ?? 0;
      if (key === 'percentage') {
        const subjStats = (student.attendance || []).find((a) => a.code === selectedSubject);
        return subjStats ? Number(subjStats.percentage ?? 0) : -1;
      }
      return student?.[key];
    });
  }, [visibleStudents, selectedSubjectObj, cascade, sortKey, sortDir, selectedSubject]);

  const [records, setRecords] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  const toggleStatus = (studentId, status) => {
    if (!isStaff) return;
    setRecords((prev) => ({ ...prev, [studentId]: status }));
    setSavedMessage('');
  };

  const markAll = (status) => {
    if (!isStaff) return;
    const next = {};
    rosterStudents.forEach((s) => {
      next[s.id] = status;
    });
    setRecords(next);
    setSavedMessage('');
  };

  const handleSaveAttendance = () => {
    if (!isStaff) return;
    const payload = {};
    rosterStudents.forEach((s) => {
      payload[s.id] = records[s.id] || 'Present';
    });
    markBulkAttendance(selectedSubject, payload, selectedSubjectObj?.name || selectedSubject);
    const subjName = selectedSubjectObj?.name || selectedSubject;
    setSavedMessage(
      `Attendance saved for ${subjName} (${rosterStudents.length} students) and persisted to ${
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
    const courses = sortRows(activeStudent?.attendance || [], studentSortKey, studentSortDir);
    return (
      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Subject-Wise Attendance
              </h2>
              <p className="text-xs text-slate-500">
                {activeStudent?.name} ({activeStudent?.roll}) • {activeStudent?.department} • Minimum 75% required
              </p>
            </div>
            <span className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              {activeStudent?.courseSemester || `Semester ${activeStudent?.semester}`}
            </span>
          </div>
          <SortBar
            options={[
              { key: 'percentage', label: 'Attendance %' },
              { key: 'code', label: 'Course Code' },
              { key: 'subject', label: 'Subject' },
            ]}
            sortKey={studentSortKey}
            sortDir={studentSortDir}
            onToggle={toggleStudentSort}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => {
            const hasClasses = (course.total || 0) > 0;
            const isLow = hasClasses && course.percentage < 75;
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
                      !hasClasses
                        ? 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                        : isLow
                        ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                        : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    }`}
                  >
                    {!hasClasses ? (
                      'No sessions yet'
                    ) : (
                      <>
                        {isLow ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {course.percentage}%
                      </>
                    )}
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
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
              {availableSubjects.map((subj) => (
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

        <CascadeFilterBar
          filterState={cascade}
          depts={allowedDepts}
          showCourse
          showSemester
          recordCount={rosterStudents.length}
          recordLabel="student"
        />

        <SortBar
          options={[
            { key: 'roll', label: 'Roll No.' },
            { key: 'name', label: 'Name' },
            { key: 'department', label: 'Department' },
            { key: 'semester', label: 'Semester' },
            { key: 'percentage', label: 'Attendance %' },
          ]}
          sortKey={sortKey}
          sortDir={sortDir}
          onToggle={toggleSort}
        />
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
            <span>
              Department Class Roster ({rosterStudents.length} Student
              {rosterStudents.length === 1 ? '' : 's'})
            </span>
          </div>
          <span className="text-xs text-slate-500">
            Course: {selectedSubject} • {selectedSubjectObj?.department || 'All'}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {rosterStudents.map((student) => {
            const subjStats = (student.attendance || []).find((a) => a.code === selectedSubject);
            const currentStatus = records[student.id] || 'Present';
            const isLow = subjStats && subjStats.total > 0 && subjStats.percentage < 75;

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
          {rosterStudents.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">
              No students match the selected department, course, or semester filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
