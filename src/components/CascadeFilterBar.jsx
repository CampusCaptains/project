import { useState } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, RotateCcw } from 'lucide-react';
import {
  ACADEMIC_DEPARTMENTS,
  getCoursesForDept,
  getSemestersForCourse,
  inferCourse,
  inferDepartment,
  inferSemester,
  SORT_DIR,
  sortRows,
} from '../utils/academicStructure';

// ─── Re-export so pages can import everything from one place ─────────────────
export { sortRows, SORT_DIR };

function deptMatches(recordDept, filterDept) {
  if (!filterDept || filterDept === 'All') return true;
  if (!recordDept) return false;
  const normRecord = inferDepartment(recordDept) || String(recordDept).trim().toLowerCase();
  const normFilter = inferDepartment(filterDept) || String(filterDept).trim().toLowerCase();
  return normRecord === normFilter;
}

// ─────────────────────────────────────────────────────────────────────────────
// useCascadeFilter  –  React hook for Dept → Course → Semester filter state
// ─────────────────────────────────────────────────────────────────────────────
/**
 * @param {string[]} allowedDepts  – departments to offer (omit / empty = all 5 academic depts)
 */
export function useCascadeFilter(allowedDepts = []) {
  const [dept, setDeptRaw] = useState('All');
  const [course, setCourseRaw] = useState('All');
  const [semester, setSemesterRaw] = useState('All');

  const effectiveDeptScope =
    dept !== 'All'
      ? dept
      : allowedDepts && allowedDepts.length > 0
      ? allowedDepts
      : null;

  const availableCourses = getCoursesForDept(effectiveDeptScope);
  const availableSemesters = getSemestersForCourse(
    course === 'All' ? null : course,
    dept === 'All' ? null : dept
  );

  /** Setting department resets course and semester */
  const setDept = (d) => {
    setDeptRaw(d);
    setCourseRaw('All');
    setSemesterRaw('All');
  };

  /** Setting course resets semester */
  const setCourse = (c) => {
    setCourseRaw(c);
    setSemesterRaw('All');
  };

  const setSemester = (s) => setSemesterRaw(s);

  const reset = () => {
    setDeptRaw('All');
    setCourseRaw('All');
    setSemesterRaw('All');
  };

  const isActive = dept !== 'All' || course !== 'All' || semester !== 'All';

  /**
   * Returns true if a student record matches the current Dept → Course → Semester cascade.
   */
  const filterStudent = (student) => {
    if (!student) return false;

    if (!deptMatches(student.department, dept)) return false;

    if (course !== 'All') {
      const studentCourse = inferCourse(
        student.course || student.courseSemester || '',
        student.department || '',
        student.roll || ''
      );
      if (studentCourse !== course) return false;
    }

    if (semester !== 'All') {
      const sem = Number(semester);
      const studentSem = inferSemester(student);
      if (studentSem !== sem) return false;
    }

    return true;
  };

  /**
   * Returns true if a faculty record matches the current filter cascade.
   */
  const filterFaculty = (member) => {
    if (!member) return false;
    if (!deptMatches(member.department, dept)) return false;

    if (course !== 'All') {
      const assigned = member.assignedSubjects || [];
      const matchesCourse = assigned.some(
        (asg) =>
          inferCourse(asg.targetCourse || '', asg.targetDepartment || member.department) === course
      );
      if (!matchesCourse) return false;
    }

    if (semester !== 'All') {
      const sem = Number(semester);
      const assigned = member.assignedSubjects || [];
      const matchesSem = assigned.some(
        (asg) =>
          inferSemester({
            targetCourse: asg.targetCourse,
            code: asg.subjectCode,
          }) === sem
      );
      if (assigned.length > 0 && !matchesSem) return false;
    }

    return true;
  };

  /**
   * Returns true if an academic item (timetable slot, assignment, study material)
   * matches the current Dept → Course → Semester cascade.
   */
  const filterAcademicItem = (item) => {
    if (!item) return false;

    if (dept !== 'All' && !deptMatches(item.department, dept)) return false;

    if (course !== 'All') {
      const itemCourse = inferCourse(
        item.targetCourse || item.course || item.courseSemester || '',
        item.department || '',
        item.subjectCode || item.code || ''
      );
      if (itemCourse !== course) return false;
    }

    if (semester !== 'All') {
      const sem = Number(semester);
      const itemSem = inferSemester(item);
      if (itemSem !== null && itemSem !== sem) return false;
    }

    return true;
  };

  return {
    dept,
    course,
    semester,
    setDept,
    setCourse,
    setSemester,
    availableCourses,
    availableSemesters,
    reset,
    isActive,
    filterStudent,
    filterFaculty,
    filterAcademicItem,
    allowedDepts,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// useTableSort  –  React hook for column sort state
// ─────────────────────────────────────────────────────────────────────────────
export function useTableSort(defaultKey = '', defaultDir = 'asc') {
  const [sortKey, setSortKey] = useState(defaultKey);
  const [sortDir, setSortDir] = useState(defaultDir);

  const toggleSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return { sortKey, sortDir, toggleSort };
}

// ─────────────────────────────────────────────────────────────────────────────
// SortIcon  –  Inline sort indicator icon (import and use in table headers)
// ─────────────────────────────────────────────────────────────────────────────
export function SortIcon({ colKey, sortKey, sortDir }) {
  if (colKey !== sortKey) {
    return <ChevronsUpDown className="ml-1 inline h-3 w-3 text-slate-300" />;
  }
  return sortDir === 'asc' ? (
    <ChevronUp className="ml-1 inline h-3 w-3 text-indigo-500" />
  ) : (
    <ChevronDown className="ml-1 inline h-3 w-3 text-indigo-500" />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SortBar  –  Multi-column sort pills for card/list views
// ─────────────────────────────────────────────────────────────────────────────
/**
 * @param {{
 *   options: Array<{ key: string, label: string }>,
 *   sortKey: string,
 *   sortDir: 'asc'|'desc',
 *   onToggle: (key: string) => void,
 *   label?: string,
 * }} props
 */
export function SortBar({ options = [], sortKey, sortDir, onToggle, label = 'Sort by' }) {
  if (!options.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}:
      </span>
      {options.map((opt) => {
        const active = sortKey === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onToggle(opt.key)}
            aria-label={`Sort by ${opt.label} (${active && sortDir === 'asc' ? 'descending' : 'ascending'})`}
            className={`inline-flex items-center rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
              active
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 shadow-2xs'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span>{opt.label}</span>
            <SortIcon colKey={opt.key} sortKey={sortKey} sortDir={sortDir} />
          </button>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CascadeFilterBar  –  Reusable cascading Department → Course → Semester UI
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Props:
 *   filterState   – return value of useCascadeFilter()
 *   depts         – string[] of departments to show (defaults to ACADEMIC_DEPARTMENTS)
 *   showCourse    – boolean (default true) – hide for faculty-only views
 *   showSemester  – boolean (default true)
 *   recordCount   – number | null – shown as "N records" when provided
 *   recordLabel   – string (default 'record')
 *   compact       – boolean – smaller pill variant
 */
export function CascadeFilterBar({
  filterState,
  depts = ACADEMIC_DEPARTMENTS,
  showCourse = true,
  showSemester = true,
  recordCount = null,
  recordLabel = 'record',
  compact = false,
}) {
  const {
    dept,
    course,
    semester,
    setDept,
    setCourse,
    setSemester,
    availableCourses,
    availableSemesters,
    reset,
    isActive,
  } = filterState;

  const deptList = depts && depts.length > 0 ? depts : ACADEMIC_DEPARTMENTS;

  const selectCls = compact
    ? 'rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none shadow-xs transition'
    : 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none shadow-xs transition';

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 ${
        compact
          ? ''
          : 'rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3'
      }`}
    >
      {/* Department */}
      <div className="flex flex-col gap-0.5">
        {!compact && (
          <span className="pl-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Department
          </span>
        )}
        <select
          aria-label="Filter by Department"
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className={`${selectCls} ${
            dept !== 'All' ? 'border-indigo-300 bg-indigo-50/60 text-indigo-800' : ''
          }`}
        >
          <option value="All">
            All Departments ({deptList.length})
          </option>
          {deptList.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Chevron separator */}
      {showCourse && (
        <ChevronDown className="mt-3 h-3.5 w-3.5 shrink-0 -rotate-90 text-slate-300" />
      )}

      {/* Course */}
      {showCourse && (
        <div className="flex flex-col gap-0.5">
          {!compact && (
            <span className="pl-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Course
            </span>
          )}
          <select
            aria-label="Filter by Course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            disabled={availableCourses.length === 0}
            className={`${selectCls} ${
              course !== 'All' ? 'border-indigo-300 bg-indigo-50/60 text-indigo-800' : ''
            }`}
          >
            <option value="All">
              All Courses ({availableCourses.length})
            </option>
            {availableCourses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Chevron separator */}
      {showCourse && showSemester && (
        <ChevronDown className="mt-3 h-3.5 w-3.5 shrink-0 -rotate-90 text-slate-300" />
      )}

      {/* Semester */}
      {showSemester && (
        <div className="flex flex-col gap-0.5">
          {!compact && (
            <span className="pl-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Semester
            </span>
          )}
          <select
            aria-label="Filter by Semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            disabled={availableSemesters.length === 0}
            className={`${selectCls} ${
              semester !== 'All' ? 'border-indigo-300 bg-indigo-50/60 text-indigo-800' : ''
            }`}
          >
            <option value="All">All Semesters</option>
            {availableSemesters.map((s) => (
              <option key={s} value={String(s)}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Record count + Reset Filters */}
      <div className="ml-auto flex items-center gap-2 self-end pb-0.5">
        {recordCount != null && (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-100">
            {recordCount} {recordLabel}
            {recordCount !== 1 ? 's' : ''}
          </span>
        )}
        <button
          type="button"
          onClick={reset}
          disabled={!isActive}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
            isActive
              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'cursor-default border-slate-200 bg-white/70 text-slate-400'
          }`}
        >
          <RotateCcw className="h-3 w-3" />
          Reset Filters
        </button>
      </div>
    </div>
  );
}
