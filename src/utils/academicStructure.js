/**
 * academicStructure.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the SmartCampus institutional academic hierarchy:
 *   5 Academic Departments  →  15 Courses  →  2 Batches  =  30 Classes
 *
 * Also exports:
 *   • ROLE_ALLOWED_PAGES & canAccessPage(role, pageId)
 *   • SORT_DIR & sortRows(rows, key, dir, getter?)
 *   • inferDepartment / inferCourse / inferSemester helpers
 */

// ─── 1. Institutional structure ──────────────────────────────────────────────

export const ACADEMIC_DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Comm.',
  'Mechanical Engineering',
  'Civil Engineering',
];

export const ADMIN_DEPARTMENT = 'Administration';

/** 5 Academic Departments */
export const DEPARTMENTS = ACADEMIC_DEPARTMENTS;

/** Includes non-academic Administration for user accounts */
export const ALL_DEPARTMENTS = [...ACADEMIC_DEPARTMENTS, ADMIN_DEPARTMENT];

/** 15 Courses keyed by the 5 academic departments (3 courses each) */
export const COURSES_BY_DEPARTMENT = {
  'Computer Science': [
    'B.Tech Computer Science',
    'M.Tech AI & Machine Learning',
    'BCA',
  ],
  'Information Technology': [
    'B.Tech Information Technology',
    'MCA',
    'B.Sc Data Science',
  ],
  'Electronics & Comm.': [
    'B.Tech Electronics & Comm.',
    'M.Tech Embedded Systems',
    'B.Tech Electrical Engineering',
  ],
  'Mechanical Engineering': [
    'B.Tech Mechanical Engineering',
    'M.Tech CAD/CAM & Robotics',
    'B.Tech Mechatronics',
  ],
  'Civil Engineering': [
    'B.Tech Civil Engineering',
    'M.Tech Structural Engineering',
    'Diploma Civil Engineering',
  ],
};

/** Semesters available for each of the 15 courses */
export const SEMESTERS_BY_COURSE = {
  // 4-year B.Tech → Semesters 1–8
  'B.Tech Computer Science': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Information Technology': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Electronics & Comm.': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Electrical Engineering': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Mechanical Engineering': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Mechatronics': [1, 2, 3, 4, 5, 6, 7, 8],
  'B.Tech Civil Engineering': [1, 2, 3, 4, 5, 6, 7, 8],
  // 2-year M.Tech → Semesters 1–4
  'M.Tech AI & Machine Learning': [1, 2, 3, 4],
  'M.Tech Embedded Systems': [1, 2, 3, 4],
  'M.Tech CAD/CAM & Robotics': [1, 2, 3, 4],
  'M.Tech Structural Engineering': [1, 2, 3, 4],
  // 3-year BCA / MCA / B.Sc / Diploma → Semesters 1–6
  BCA: [1, 2, 3, 4, 5, 6],
  MCA: [1, 2, 3, 4, 5, 6],
  'B.Sc Data Science': [1, 2, 3, 4, 5, 6],
  'Diploma Civil Engineering': [1, 2, 3, 4, 5, 6],
};

/** All 15 unique courses */
export const ALL_COURSES = [
  ...new Set(Object.values(COURSES_BY_DEPARTMENT).flat()),
];

/** 2 Batches per course (15 courses × 2 batches = 30 active classes) */
export const BATCHES = [
  { id: 'odd', label: 'Batch A (Odd Semesters)', semesters: [1, 3, 5, 7] },
  { id: 'even', label: 'Batch B (Even Semesters)', semesters: [2, 4, 6, 8] },
];

/** Complete catalog of 30 classes (5 depts × 3 courses × 2 batches) */
export const ALL_CLASSES = Object.entries(COURSES_BY_DEPARTMENT).flatMap(
  ([department, courses]) =>
    courses.flatMap((course) => {
      const courseSemesters = SEMESTERS_BY_COURSE[course] || [1, 2, 3, 4, 5, 6, 7, 8];
      return BATCHES.map((batch) => ({
        id: `${course} :: ${batch.id}`,
        department,
        course,
        batch: batch.id,
        batchLabel: batch.label,
        semesters: courseSemesters.filter((s) => batch.semesters.includes(s)),
      }));
    })
);

/**
 * Returns courses available for a given department string (or list of departments).
 * Falls back to full 15-course list when department is 'All' or empty.
 */
export function getCoursesForDept(dept) {
  if (Array.isArray(dept)) {
    if (dept.length === 0) return ALL_COURSES;
    return [
      ...new Set(
        dept.flatMap((d) => COURSES_BY_DEPARTMENT[inferDepartment(d) || d] ?? [])
      ),
    ];
  }
  if (!dept || dept === 'All') return ALL_COURSES;
  const canonical = inferDepartment(dept) || dept;
  return COURSES_BY_DEPARTMENT[canonical] ?? [];
}

/**
 * Returns semester numbers available for a given course (and optional department).
 * Falls back to [1..8] when course is 'All' or unrecognised.
 */
export function getSemestersForCourse(course, dept = null) {
  if (course && course !== 'All') {
    return SEMESTERS_BY_COURSE[course] ?? [1, 2, 3, 4, 5, 6, 7, 8];
  }
  if (dept && dept !== 'All') {
    const deptCourses = getCoursesForDept(dept);
    const sems = new Set(deptCourses.flatMap((c) => SEMESTERS_BY_COURSE[c] ?? []));
    if (sems.size > 0) return Array.from(sems).sort((a, b) => a - b);
  }
  return [1, 2, 3, 4, 5, 6, 7, 8];
}

/**
 * Normalizes a department string or roll prefix to one of the canonical department names.
 */
export function inferDepartment(value = '') {
  const v = String(value || '').trim().toLowerCase();
  if (!v) return null;
  if (v === 'admin' || v.includes('administration')) return ADMIN_DEPARTMENT;
  if (v === 'it' || v.includes('information')) return 'Information Technology';
  if (v === 'ec' || v === 'ece' || v.includes('electron') || v.includes('electrical')) {
    return 'Electronics & Comm.';
  }
  if (v === 'me' || v.includes('mechan') || v.includes('mechatron') || v.includes('robotics')) {
    return 'Mechanical Engineering';
  }
  if (v === 'ce' || v.includes('civil') || v.includes('struct')) {
    return 'Civil Engineering';
  }
  if (v === 'cs' || v === 'cse' || v.includes('computer') || v.includes('bca') || v.includes('ai')) {
    return 'Computer Science';
  }
  return null;
}

/**
 * Infers a canonical course name from a record's course/courseSemester string,
 * falling back to department or roll prefix when courseSemester is omitted.
 */
export function inferCourse(courseSemesterStr = '', deptStr = '', rollStr = '') {
  const s = String(courseSemesterStr || '').toLowerCase();

  if (s) {
    if (s.includes('m.tech ai') || s.includes('machine learning')) return 'M.Tech AI & Machine Learning';
    if (s.includes('m.tech') && s.includes('embed')) return 'M.Tech Embedded Systems';
    if (s.includes('m.tech') && (s.includes('cad') || s.includes('robotics'))) return 'M.Tech CAD/CAM & Robotics';
    if (s.includes('m.tech') && s.includes('struct')) return 'M.Tech Structural Engineering';
    if (s.includes('m.tech')) return 'M.Tech AI & Machine Learning';
    if (s.includes('mca')) return 'MCA';
    if (s.includes('bca')) return 'BCA';
    if (s.includes('b.sc') || s.includes('data science')) return 'B.Sc Data Science';
    if (s.includes('diploma')) return 'Diploma Civil Engineering';
    if (s.includes('mechatron')) return 'B.Tech Mechatronics';
    if (s.includes('electrical')) return 'B.Tech Electrical Engineering';
    if (s.includes('civil')) return 'B.Tech Civil Engineering';
    if (s.includes('b.tech it') || s.includes('information')) return 'B.Tech Information Technology';
    if (s.includes('b.tech ec') || s.includes('electron')) return 'B.Tech Electronics & Comm.';
    if (s.includes('b.tech me') || s.includes('mechan')) return 'B.Tech Mechanical Engineering';
    if (s.includes('b.tech cs') || s.includes('computer')) return 'B.Tech Computer Science';
  }

  // Fallback: infer primary B.Tech course from department or roll prefix
  const roll = String(rollStr || '').toUpperCase();
  const inferredDept =
    inferDepartment(deptStr) ||
    (roll.startsWith('IT')
      ? 'Information Technology'
      : roll.startsWith('EC')
      ? 'Electronics & Comm.'
      : roll.startsWith('ME')
      ? 'Mechanical Engineering'
      : roll.startsWith('CE')
      ? 'Civil Engineering'
      : roll.startsWith('CS')
      ? 'Computer Science'
      : null);

  if (inferredDept && COURSES_BY_DEPARTMENT[inferredDept]?.length) {
    return COURSES_BY_DEPARTMENT[inferredDept][0];
  }
  return null;
}

/**
 * Extracts a semester number from explicit `semester`, `courseSemester`/`targetCourse`,
 * or subject code digits (e.g. "CS501" → 5).
 */
export function inferSemester(record) {
  if (!record) return null;
  if (record.semester != null && record.semester !== '') {
    const n = Number(record.semester);
    if (!Number.isNaN(n) && n >= 1 && n <= 8) return n;
  }
  const text = String(record.courseSemester || record.targetCourse || record.course || '');
  const semMatch = text.match(/sem(?:ester)?\s*[-:]?\s*(\d+)/i);
  if (semMatch && semMatch[1]) {
    const n = Number(semMatch[1]);
    if (n >= 1 && n <= 8) return n;
  }
  const code = String(record.subjectCode || record.code || '');
  const codeMatch = code.match(/^[A-Z]{2,4}(\d)\d{2}/i);
  if (codeMatch && codeMatch[1]) {
    const n = Number(codeMatch[1]);
    if (n >= 1 && n <= 8) return n;
  }
  return null;
}

export function getMaxSemesterForCourse(course = '') {
  const sems = SEMESTERS_BY_COURSE[course];
  if (Array.isArray(sems) && sems.length > 0) {
    return Math.max(...sems);
  }
  const lower = String(course || '').toLowerCase();
  if (lower.includes('m.tech')) return 4;
  if (lower.includes('bca') || lower.includes('mca') || lower.includes('b.sc') || lower.includes('diploma')) return 6;
  return 8;
}

export function inferBatch(record) {
  if (!record) return 'odd';
  const raw = String(record.batch || '').trim().toLowerCase();
  if (raw === 'even' || raw.includes('batch b')) return 'even';
  if (raw === 'odd' || raw.includes('batch a')) return 'odd';
  const sem = inferSemester(record);
  if (sem != null) return sem % 2 === 0 ? 'even' : 'odd';
  return 'odd';
}

// ─── 2. Navigation role permissions ──────────────────────────────────────────

/**
 * Role → set of page IDs that role is allowed to access.
 * Pages not in this set are hidden from the sidebar and
 * redirected to 'dashboard' if accessed directly.
 */
export const ROLE_ALLOWED_PAGES = {
  admin: new Set([
    'dashboard', 'students', 'faculty', 'timetable', 'assignments',
    'study-material', 'attendance', 'transport', 'fees', 'notices',
    'complaints', 'login',
  ]),
  faculty: new Set([
    'dashboard', 'students', 'timetable', 'assignments',
    'study-material', 'attendance', 'notices', 'complaints', 'login',
  ]),
  student: new Set([
    'dashboard', 'students', 'timetable', 'assignments', 'study-material',
    'attendance', 'transport', 'fees', 'notices', 'complaints', 'login',
  ]),
};

/** Returns true if the given role may access the given page. */
export function canAccessPage(role, pageId) {
  const allowed = ROLE_ALLOWED_PAGES[role?.toLowerCase()] ?? ROLE_ALLOWED_PAGES.student;
  return allowed.has(pageId);
}

// ─── 3. Sorting ───────────────────────────────────────────────────────────────

export const SORT_DIR = { ASC: 'asc', DESC: 'desc' };

/**
 * Pure, non-mutating sort.
 * @param {T[]} rows               – source array (never mutated)
 * @param {string} key             – property key on each row
 * @param {'asc'|'desc'} dir       – direction
 * @param {(row:T)=>any} [getter]  – optional value extractor (overrides key)
 * @returns {T[]}                  – new sorted array
 */
export function sortRows(rows, key, dir = 'asc', getter) {
  if (!key || !Array.isArray(rows)) return rows || [];
  return [...rows].sort((a, b) => {
    const va = getter ? getter(a, key) : a?.[key];
    const vb = getter ? getter(b, key) : b?.[key];

    const aEmpty = va === null || va === undefined || va === '';
    const bEmpty = vb === null || vb === undefined || vb === '';
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;

    if (typeof va === 'number' && typeof vb === 'number') {
      return dir === 'asc' ? va - vb : vb - va;
    }
    const sa = String(va).toLowerCase();
    const sb = String(vb).toLowerCase();
    const cmp = sa.localeCompare(sb, undefined, { numeric: true, sensitivity: 'base' });
    return dir === 'asc' ? cmp : -cmp;
  });
}

// NOTE: useCascadeFilter / useTableSort / SortIcon live in src/components/CascadeFilterBar.jsx
// to keep this util file free of React imports.
