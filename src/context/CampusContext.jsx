import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_DATA } from '../data/mockData';
import { campusApi } from '../utils/api';
import {
  ACADEMIC_DEPARTMENTS,
  getMaxSemesterForCourse,
  inferCourse,
  inferDepartment,
  inferSemester,
} from '../utils/academicStructure';
import { detectTimetableConflicts } from '../utils/timetableConflicts';
import { computeLetterGrade, generateBulkStudentsLocal, HARD_COPY_STATUSES } from '../utils/studentBulkSeed';

const STORAGE_KEY = 'smart_campus_v2';
const USER_STORAGE_KEY = 'smart_campus_current_user_v1';

const DEFAULT_STUDENT_ATTENDANCE = [
  { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 28, total: 35, percentage: 80, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
  { code: 'CS502', subject: 'Operating Systems', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Prof. Rajesh Verma' },
  { code: 'CS503', subject: 'Database Management Systems', attended: 29, total: 35, percentage: 83, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
  { code: 'CS504', subject: 'Computer Networks', attended: 27, total: 35, percentage: 77, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
];

export const CAMPUS_DEPARTMENTS = ACADEMIC_DEPARTMENTS;

const DEPARTMENT_SUBJECT_DEFAULTS = {
  'Computer Science': [
    { code: 'CS501', subject: 'Data Structures & Algorithms', faculty: 'Dr. Meera Krishnan' },
    { code: 'CS502', subject: 'Operating Systems', faculty: 'Prof. Rajesh Mehta' },
    { code: 'CS505', subject: 'Software Engineering', faculty: 'Dr. Meera Krishnan' },
  ],
  'Information Technology': [
    { code: 'IT401', subject: 'Web Technologies & Cloud', faculty: 'IT Faculty' },
    { code: 'CS503', subject: 'Database Management Systems', faculty: 'Dr. Ananya Deshmukh' },
    { code: 'IT402', subject: 'Information Security', faculty: 'IT Faculty' },
  ],
  'Electronics & Comm.': [
    { code: 'EC501', subject: 'Digital Signal Processing', faculty: 'Prof. Vikramaditya Nair' },
    { code: 'CS504', subject: 'Computer Networks', faculty: 'Prof. Vikramaditya Nair' },
    { code: 'EC502', subject: 'Embedded IoT Systems', faculty: 'Prof. Vikramaditya Nair' },
  ],
  'Mechanical Engineering': [
    { code: 'ME501', subject: 'Thermodynamics & Heat Transfer', faculty: 'Mechanical Faculty' },
    { code: 'ME502', subject: 'CAD/CAM & Robotics', faculty: 'Mechanical Faculty' },
    { code: 'ME503', subject: 'Fluid Mechanics', faculty: 'Mechanical Faculty' },
  ],
  'Civil Engineering': [
    { code: 'CE501', subject: 'Structural Analysis & Design', faculty: 'Civil Faculty' },
    { code: 'CE502', subject: 'Geotechnical Engineering', faculty: 'Civil Faculty' },
    { code: 'CE503', subject: 'Transportation & Surveying', faculty: 'Civil Faculty' },
  ],
};

function parseSemesterNumber(courseSemester, fallback = 5) {
  const match = String(courseSemester || '').match(/sem(?:ester)?\s*[-:]?\s*(\d+)/i);
  if (match && match[1]) {
    const parsed = Number(match[1]);
    if (parsed >= 1 && parsed <= 8) return parsed;
  }
  return fallback;
}

function getDeptPrefix(department) {
  const d = String(department || '').toLowerCase();
  if (d.includes('information')) return 'IT';
  if (d.includes('electron')) return 'EC';
  if (d.includes('mechan')) return 'ME';
  if (d.includes('civil')) return 'CE';
  return 'CS';
}

export function normalizeDept(value) {
  const inferred = inferDepartment(value);
  if (inferred) return inferred.toLowerCase();
  return String(value || '').trim().toLowerCase();
}

export function departmentsMatch(a, b) {
  if (!a || !b) return false;
  return normalizeDept(a) === normalizeDept(b);
}

const CampusContext = createContext(null);

function loadInitialCampusData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(raw);

    // Ensure pre-configured users exist and migrate legacy STU-001 -> STU-101 if needed
    const users =
      Array.isArray(parsed.users) && parsed.users.length > 0
        ? parsed.users
        : INITIAL_DATA.users;

    const students = Array.isArray(parsed.students)
      ? parsed.students.map((s) =>
          s.id === 'STU-001'
            ? { ...s, id: 'STU-101', email: 'aarav@campus.edu' }
            : s
        )
      : INITIAL_DATA.students;

    const fees = Array.isArray(parsed.fees)
      ? parsed.fees.map((f) =>
          f.studentId === 'STU-001' ? { ...f, studentId: 'STU-101' } : f
        )
      : INITIAL_DATA.fees;

    return {
      ...INITIAL_DATA,
      academicTerm: 'Odd Semester',
      rolloverHistory: [],
      ...parsed,
      users,
      students,
      fees,
    };
  } catch {
    return INITIAL_DATA;
  }
}

function loadSavedCurrentUser(usersList) {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved?.id) return null;
    const matched = usersList.find((u) => u.id === saved.id);
    if (matched && matched.status === 'Approved') {
      return matched;
    }
    return null;
  } catch {
    return null;
  }
}

export function CampusProvider({ children }) {
  const [data, setData] = useState(loadInitialCampusData);
  const [currentUser, setCurrentUser] = useState(() =>
    loadSavedCurrentUser(loadInitialCampusData().users)
  );
  const [activeStudentId, setActiveStudentId] = useState(() => {
    const initialUser = loadSavedCurrentUser(loadInitialCampusData().users);
    if (initialUser?.role === 'Student') {
      return initialUser.linkedStudentId || initialUser.id || 'STU-101';
    }
    return 'STU-101';
  });
  const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'connected' | 'local'
  const backendConnected = backendStatus === 'connected';
  const backendConnectedRef = useRef(false);
  backendConnectedRef.current = backendConnected;

  // Check backend health & hydrate from MongoDB on mount
  useEffect(() => {
    let cancelled = false;

    async function syncWithBackend() {
      const health = await campusApi.checkHealth();
      if (cancelled) return;

      if (!health.ok || !health.dbConnected) {
        setBackendStatus('local');
        return;
      }

      const bootstrap = await campusApi.fetchBootstrap();
      if (cancelled) return;

      if (bootstrap.ok && bootstrap.data) {
        const merged = {
          ...INITIAL_DATA,
          ...bootstrap.data,
        };
        setData(merged);
        setBackendStatus('connected');

        setCurrentUser((prev) => {
          if (!prev?.id) return prev;
          const matched = (merged.users || []).find((u) => u.id === prev.id);
          if (matched && matched.status === 'Approved') {
            if (matched.role === 'Student') {
              const targetStudent =
                (merged.students || []).find(
                  (s) =>
                    s.id === matched.linkedStudentId ||
                    s.id === matched.id ||
                    (matched.email && s.email?.toLowerCase() === matched.email.toLowerCase())
                ) || merged.students?.[0];
              if (targetStudent) {
                setActiveStudentId(targetStudent.id);
              }
            }
            return matched;
          }
          return null;
        });
      } else {
        setBackendStatus('local');
      }
    }

    syncWithBackend();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [data]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  const activeRole = useMemo(() => {
    if (!currentUser?.role) return 'student';
    return currentUser.role.toLowerCase();
  }, [currentUser]);

  const activeStudent = useMemo(
    () =>
      data.students.find((s) => s.id === activeStudentId) ||
      data.students[0] ||
      null,
    [data.students, activeStudentId]
  );

  const pendingUsers = useMemo(
    () => (data.users || []).filter((u) => u.status === 'Pending'),
    [data.users]
  );

  const currentFaculty = useMemo(() => {
    if (activeRole !== 'faculty' || !currentUser) return null;
    return (
      (data.faculty || []).find(
        (f) =>
          f.id === currentUser.linkedFacultyId ||
          f.id === currentUser.id ||
          (f.email && currentUser.email && f.email.toLowerCase() === currentUser.email.toLowerCase())
      ) || null
    );
  }, [activeRole, currentUser, data.faculty]);

  const facultyDepartments = useMemo(() => {
    if (activeRole !== 'faculty') return [];
    const depts = new Set();
    if (currentFaculty?.department) depts.add(currentFaculty.department);
    else if (currentUser?.department) depts.add(currentUser.department);
    (currentFaculty?.assignedSubjects || []).forEach((s) => {
      if (s.targetDepartment) depts.add(s.targetDepartment);
    });
    return Array.from(depts);
  }, [activeRole, currentFaculty, currentUser]);

  const facultySubjects = useMemo(() => {
    if (activeRole !== 'faculty') return [];
    if (currentFaculty?.assignedSubjects?.length) {
      return currentFaculty.assignedSubjects;
    }
    const dept = currentFaculty?.department || currentUser?.department || 'Computer Science';
    const names = currentFaculty?.subjects || [];
    return names.map((name, idx) => {
      const ttMatch = (data.timetable || []).find(
        (t) => t.subject?.toLowerCase() === name.toLowerCase()
      );
      return {
        subjectName: name,
        subjectCode: ttMatch?.code || `${getDeptPrefix(dept)}${501 + idx}`,
        targetCourse: `B.Tech ${getDeptPrefix(dept)}`,
        targetDepartment: ttMatch?.department || dept,
        day: ttMatch?.day || 'Monday',
        time: ttMatch?.time || '10:00 AM - 11:00 AM',
        room: ttMatch?.room || 'LH-301',
      };
    });
  }, [activeRole, currentFaculty, currentUser, data.timetable]);

  const visibleStudents = useMemo(() => {
    if (activeRole === 'student') {
      return activeStudent ? [activeStudent] : [];
    }
    if (activeRole === 'faculty') {
      if (facultyDepartments.length === 0) return [];
      return (data.students || []).filter((st) =>
        facultyDepartments.some((d) => departmentsMatch(st.department, d))
      );
    }
    return data.students || [];
  }, [activeRole, activeStudent, facultyDepartments, data.students]);

  // Generic helper to update any collection in data
  const updateCollection = (key, updater) => {
    setData((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  };

  const syncRemote = async (promise) => {
    if (!backendConnectedRef.current) return null;
    const res = await promise;
    if (res?.networkError) {
      setBackendStatus('local');
    }
    return res;
  };

  // ---------------- AUTHENTICATION & USER APPROVALS ----------------

  const applySignedInUser = (matched, studentsList) => {
    setCurrentUser(matched);
    if (matched.role === 'Student') {
      const targetStudent =
        (studentsList || []).find(
          (s) =>
            s.id === matched.linkedStudentId ||
            s.id === matched.id ||
            (matched.instituteEmail &&
              s.instituteEmail?.toLowerCase() === matched.instituteEmail.toLowerCase()) ||
            (matched.email && s.email?.toLowerCase() === matched.email.toLowerCase())
        ) || (studentsList || [])[0];
      if (targetStudent) {
        setActiveStudentId(targetStudent.id);
      }
    } else {
      setActiveStudentId('STU-101');
    }
  };

  const loginWithCredentials = async (loginId, password) => {
    const needle = (loginId || '').trim().toLowerCase();
    const pass = password || '';

    if (!needle || !pass) {
      return { ok: false, message: 'Please enter both your User ID/Email and Password.' };
    }

    if (backendConnectedRef.current) {
      const remote = await campusApi.login(loginId, pass);
      if (!remote.networkError) {
        if (!remote.ok) {
          return { ok: false, message: remote.message || 'Invalid ID/Email or Password.' };
        }
        // Re-fetch latest bootstrap from MongoDB on login so multi-device changes appear immediately
        const bootstrap = await campusApi.fetchBootstrap();
        const latestStudents =
          bootstrap.ok && bootstrap.data
            ? (() => {
                const merged = { ...INITIAL_DATA, academicTerm: 'Odd Semester', rolloverHistory: [], ...bootstrap.data };
                setData(merged);
                return merged.students;
              })()
            : data.students;
        applySignedInUser(remote.user, latestStudents);
        return { ok: true, user: remote.user };
      }
      setBackendStatus('local');
    }

    const matched = (data.users || []).find((u) => {
      const idMatch = u.id?.toLowerCase() === needle;
      const emailMatch = u.email?.toLowerCase() === needle;
      const personalMatch = u.personalEmail?.toLowerCase() === needle;
      const instMatch = u.instituteEmail?.toLowerCase() === needle;
      const enrollMatch = u.enrollmentNumber?.toLowerCase() === needle;
      return idMatch || emailMatch || personalMatch || instMatch || enrollMatch;
    });

    if (!matched || matched.password !== pass) {
      return { ok: false, message: 'Invalid ID/Email or Password.' };
    }

    if (matched.status === 'Pending') {
      return {
        ok: false,
        message:
          'Your account is awaiting Main Admin approval. Please contact the administrator.',
      };
    }

    if (matched.status === 'Rejected') {
      return {
        ok: false,
        message:
          'Your registration request was declined by the Main Admin.',
      };
    }

    const hasSwappedCreds = Boolean(
      (matched.instituteEmail && matched.instituteEmail.trim()) ||
        (matched.enrollmentNumber && matched.enrollmentNumber.trim())
    );
    if (hasSwappedCreds) {
      const instEmail = (matched.instituteEmail || '').trim().toLowerCase();
      const enrollNo = (matched.enrollmentNumber || '').trim().toLowerCase();
      const personalEmail = (matched.personalEmail || '').trim().toLowerCase();
      const matchesSwapped =
        (instEmail && needle === instEmail) ||
        (enrollNo && needle === enrollNo) ||
        needle === matched.id.toLowerCase();

      if (!matchesSwapped || (personalEmail && needle === personalEmail && needle !== instEmail)) {
        return {
          ok: false,
          message:
            'Personal email login is disabled for this account. Please sign in using your assigned Institute Email or Enrollment Number.',
        };
      }
    }

    applySignedInUser(matched, data.students);
    return { ok: true, user: matched };
  };

  const registerNewAccount = async ({ name, email, password, role, department }) => {
    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedDept = (department || 'Computer Science').trim();
    const normalizedRole = role === 'Faculty' ? 'Faculty' : 'Student';

    if (!trimmedName || !trimmedEmail || !password) {
      return { ok: false, message: 'Please fill in all required registration fields.' };
    }

    if (backendConnectedRef.current) {
      const remote = await campusApi.register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role: normalizedRole,
        department: trimmedDept,
      });
      if (!remote.networkError) {
        if (!remote.ok) {
          return {
            ok: false,
            message: remote.message || 'Could not complete registration.',
          };
        }
        if (remote.user) {
          updateCollection('users', (list) => [
            remote.user,
            ...(list || []).filter((u) => u.id !== remote.user.id),
          ]);
        }
        return {
          ok: true,
          user: remote.user,
          message:
            remote.message ||
            'Registration submitted! An administrator (admin@campus.edu) must approve your account before you can sign in.',
        };
      }
      setBackendStatus('local');
    }

    const exists = (data.users || []).some(
      (u) =>
        u.email?.toLowerCase() === trimmedEmail ||
        u.personalEmail?.toLowerCase() === trimmedEmail ||
        u.instituteEmail?.toLowerCase() === trimmedEmail ||
        u.id.toLowerCase() === trimmedEmail
    );
    if (exists) {
      return {
        ok: false,
        message: 'An account with this Email / ID already exists.',
      };
    }

    const prefix = normalizedRole === 'Faculty' ? 'FAC' : 'STU';
    const newId = `${prefix}-${String(Date.now()).slice(-3)}`;

    const newUser = {
      id: newId,
      name: trimmedName,
      email: trimmedEmail,
      personalEmail: trimmedEmail,
      instituteEmail: '',
      enrollmentNumber: '',
      password,
      role: normalizedRole,
      department: trimmedDept,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    updateCollection('users', (list) => [newUser, ...(list || [])]);

    return {
      ok: true,
      user: newUser,
      message:
        'Registration submitted! An administrator (admin@campus.edu) must approve your account before you can sign in.',
    };
  };

  const approveUserAccount = async (userId, onboardingConfig = {}) => {
    const targetUser = (data.users || []).find((u) => u.id === userId);
    if (!targetUser) return { ok: false, message: 'User not found.' };

    const dept = (onboardingConfig.department || targetUser.department || 'Computer Science').trim();
    let linkedStudentId = targetUser.linkedStudentId || targetUser.id;
    let linkedFacultyId = targetUser.linkedFacultyId || targetUser.id;

    // Optimistic local state update (also serves localStorage fallback mode)
    if (targetUser.role === 'Student') {
      const courseSemester = (
        onboardingConfig.courseSemester || `B.Tech ${getDeptPrefix(dept)} - Sem 5`
      ).trim();
      const semester =
        Number(onboardingConfig.semester) || parseSemesterNumber(courseSemester, 5);
      const course = (
        onboardingConfig.course ||
        inferCourse(courseSemester, dept) ||
        `B.Tech ${getDeptPrefix(dept)}`
      ).trim();
      const batch = onboardingConfig.batch || (semester % 2 === 1 ? 'odd' : 'even');
      const totalFee = Math.max(0, Number(onboardingConfig.totalFee ?? 68500) || 0);
      const rawPaid = Math.max(0, Number(onboardingConfig.paidAmount ?? 0) || 0);
      const paidAmount = Math.min(totalFee, rawPaid);
      const feeStatus =
        onboardingConfig.feeStatus && ['Paid', 'Partial', 'Pending'].includes(onboardingConfig.feeStatus)
          ? onboardingConfig.feeStatus
          : paidAmount >= totalFee && totalFee > 0
          ? 'Paid'
          : paidAmount > 0
          ? 'Partial'
          : 'Pending';

      const existingStudent = data.students.find(
        (s) =>
          s.id === linkedStudentId ||
          s.email.toLowerCase() === targetUser.email.toLowerCase()
      );

      // Build department-matching attendance subjects
      const subjectMap = new Map();
      (data.faculty || []).forEach((fac) => {
        (fac.assignedSubjects || []).forEach((asg) => {
          if (departmentsMatch(asg.targetDepartment || fac.department, dept)) {
            if (!subjectMap.has(asg.subjectCode)) {
              subjectMap.set(asg.subjectCode, {
                code: asg.subjectCode,
                subject: asg.subjectName,
                attended: 0,
                total: 0,
                percentage: 100,
                weakUnit: null,
                faculty: fac.name,
              });
            }
          }
        });
      });
      (data.timetable || []).forEach((slot) => {
        if (departmentsMatch(slot.department, dept) && slot.code && !subjectMap.has(slot.code)) {
          subjectMap.set(slot.code, {
            code: slot.code,
            subject: slot.subject,
            attended: 0,
            total: 0,
            percentage: 100,
            weakUnit: null,
            faculty: slot.faculty || '',
          });
        }
      });
      const deptAttendance =
        subjectMap.size > 0
          ? Array.from(subjectMap.values())
          : (DEPARTMENT_SUBJECT_DEFAULTS[dept] || DEFAULT_STUDENT_ATTENDANCE).map((d) => ({
              code: d.code,
              subject: d.subject,
              attended: 0,
              total: 0,
              percentage: 100,
              weakUnit: null,
              faculty: d.faculty || '',
            }));

      const newRoll = (
        onboardingConfig.roll ||
        `${getDeptPrefix(dept)}2026${String(data.students.length + 11).padStart(2, '0')}`
      ).trim();

      if (!existingStudent) {
        const newStudentRecord = {
          id: linkedStudentId,
          name: targetUser.name,
          roll: newRoll,
          enrollmentNumber: String(onboardingConfig.enrollmentNumber || '').trim(),
          department: dept,
          course,
          courseSemester,
          semester,
          batch,
          section: 'A',
          status: 'Active',
          email: targetUser.email,
          phone: '+91 98000 00000',
          cgpa: 8.2,
          mentor: 'Department Faculty Advisor',
          hostel: 'Day Scholar',
          totalFee,
          paidAmount,
          feeStatus,
          attendance: deptAttendance,
        };
        updateCollection('students', (list) => [newStudentRecord, ...list]);
      } else {
        linkedStudentId = existingStudent.id;
        updateCollection('students', (list) =>
          list.map((s) =>
            s.id === linkedStudentId
              ? {
                  ...s,
                  department: dept,
                  course,
                  courseSemester,
                  semester,
                  batch,
                  roll: newRoll || s.roll,
                  totalFee,
                  paidAmount,
                  feeStatus,
                }
              : s
          )
        );
      }

      const hasFees = (data.fees || []).some((f) => f.studentId === linkedStudentId);
      if (!hasFees && totalFee > 0) {
        const today = new Date().toISOString().slice(0, 10);
        const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
        const localFees = [];
        if (feeStatus === 'Paid' || paidAmount >= totalFee) {
          localFees.push({
            id: `FEE-${String(Date.now()).slice(-4)}1`,
            studentId: linkedStudentId,
            title: `${courseSemester} — Semester Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate: today,
            paidDate: today,
            status: 'Paid',
            receiptNo: `RCPT-${Math.floor(10000 + Math.random() * 89999)}`,
          });
        } else if (paidAmount > 0) {
          localFees.push(
            {
              id: `FEE-${String(Date.now()).slice(-4)}1`,
              studentId: linkedStudentId,
              title: `${courseSemester} — Paid Installment`,
              category: 'Academic',
              amount: paidAmount,
              dueDate: today,
              paidDate: today,
              status: 'Paid',
              receiptNo: `RCPT-${Math.floor(10000 + Math.random() * 89999)}`,
            },
            {
              id: `FEE-${String(Date.now()).slice(-4)}2`,
              studentId: linkedStudentId,
              title: `${courseSemester} — Remaining Fee Balance`,
              category: 'Academic',
              amount: totalFee - paidAmount,
              dueDate,
              paidDate: null,
              status: 'Pending',
              receiptNo: null,
            }
          );
        } else {
          localFees.push({
            id: `FEE-${String(Date.now()).slice(-4)}1`,
            studentId: linkedStudentId,
            title: `${courseSemester} — Semester Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate,
            paidDate: null,
            status: 'Pending',
            receiptNo: null,
          });
        }
        updateCollection('fees', (list) => [...localFees, ...list]);
      }
    }

    if (targetUser.role === 'Faculty') {
      const designation = (onboardingConfig.designation || 'Assistant Professor').trim();
      const assignedSubjects = (onboardingConfig.assignedSubjects || [])
        .filter((s) => s && (s.subjectName || s.subjectCode))
        .map((s) => ({
          subjectName: String(s.subjectName || s.subjectCode).trim(),
          subjectCode: String(s.subjectCode || 'SUB101').trim().toUpperCase(),
          targetCourse: String(s.targetCourse || `B.Tech ${getDeptPrefix(dept)}`).trim(),
          targetDepartment: String(s.targetDepartment || dept).trim(),
          day: String(s.day || 'Monday').trim(),
          time: String(s.time || '10:00 AM - 11:00 AM').trim(),
          room: String(s.room || 'LH-301').trim(),
        }));
      const subjectNames = Array.from(new Set(assignedSubjects.map((s) => s.subjectName)));

      const existingFac = (data.faculty || []).find(
        (f) =>
          f.id === linkedFacultyId ||
          (f.email && f.email.toLowerCase() === targetUser.email.toLowerCase())
      );

      if (!existingFac) {
        const newFac = {
          id: linkedFacultyId,
          name: targetUser.name,
          designation,
          department: dept,
          subjects: subjectNames,
          assignedSubjects,
          officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
          cabin: `Academic Block - ${getDeptPrefix(dept)} Wing`,
          email: targetUser.email,
          phone: '+91 98000 00000',
          experienceYears: 3,
        };
        updateCollection('faculty', (list) => [newFac, ...list]);
      } else {
        linkedFacultyId = existingFac.id;
        updateCollection('faculty', (list) =>
          list.map((f) =>
            f.id === linkedFacultyId
              ? { ...f, department: dept, designation, subjects: subjectNames, assignedSubjects }
              : f
          )
        );
      }

      const newSlots = assignedSubjects.map((slotSpec, idx) => {
        const inferredSem = inferSemester({
          targetCourse: slotSpec.targetCourse,
          code: slotSpec.subjectCode,
        });
        return {
          id: `TT-${String(Date.now()).slice(-4)}${idx}`,
          day: slotSpec.day,
          time: slotSpec.time,
          code: slotSpec.subjectCode,
          subject: slotSpec.subjectName,
          room: slotSpec.room,
          faculty: targetUser.name,
          facultyId: linkedFacultyId,
          department: slotSpec.targetDepartment || dept,
          targetCourse: slotSpec.targetCourse,
          ...(inferredSem ? { semester: inferredSem } : {}),
          ...(inferredSem ? { batch: inferredSem % 2 === 1 ? 'odd' : 'even' } : {}),
          type: 'Lecture',
        };
      });
      if (newSlots.length > 0) {
        updateCollection('timetable', (list) => [...list, ...newSlots]);
      }
    }

    const reqInstEmail = String(onboardingConfig.instituteEmail || '').trim().toLowerCase();
    const reqEnroll = String(onboardingConfig.enrollmentNumber || '').trim();

    updateCollection('users', (list) =>
      (list || []).map((u) => {
        if (u.id !== userId) return u;
        const personalEmail = u.personalEmail || u.email;
        return {
          ...u,
          department: dept,
          status: 'Approved',
          personalEmail,
          instituteEmail: reqInstEmail || u.instituteEmail || '',
          enrollmentNumber: reqEnroll || u.enrollmentNumber || '',
          email: reqInstEmail || u.email,
          ...(u.role === 'Student' ? { linkedStudentId } : {}),
          ...(u.role === 'Faculty' ? { linkedFacultyId } : {}),
        };
      })
    );

    const remote = await syncRemote(campusApi.approveUser(userId, onboardingConfig));
    if (remote?.ok && remote.user) {
      updateCollection('users', (list) =>
        (list || []).map((u) => (u.id === userId ? remote.user : u))
      );
      if (Array.isArray(remote.students)) {
        updateCollection('students', remote.students);
      } else if (remote.student) {
        updateCollection('students', (list) => {
          const exists = list.some((s) => s.id === remote.student.id);
          return exists
            ? list.map((s) => (s.id === remote.student.id ? remote.student : s))
            : [remote.student, ...list];
        });
      }
      if (remote.faculty) {
        updateCollection('faculty', (list) => {
          const exists = list.some((f) => f.id === remote.faculty.id);
          return exists
            ? list.map((f) => (f.id === remote.faculty.id ? remote.faculty : f))
            : [remote.faculty, ...list];
        });
      }
      if (Array.isArray(remote.timetableSlots) && remote.timetableSlots.length > 0) {
        updateCollection('timetable', (list) => {
          const existingIds = new Set(remote.timetableSlots.map((s) => s.id));
          const filtered = list.filter(
            (s) =>
              !existingIds.has(s.id) &&
              !(
                s.facultyId === remote.faculty?.id &&
                remote.timetableSlots.some(
                  (rs) => rs.day === s.day && rs.time === s.time && rs.code === s.code
                )
              )
          );
          return [...filtered, ...remote.timetableSlots];
        });
      }
      if (Array.isArray(remote.fees) && remote.fees.length > 0) {
        updateCollection('fees', (list) => {
          const studentId = remote.student?.id;
          const withoutOptimistic = studentId
            ? list.filter((f) => f.studentId !== studentId)
            : list;
          return [...remote.fees, ...withoutOptimistic];
        });
      }
    }

    return { ok: true };
  };

  const updateUserCredentials = async (userId, { instituteEmail = '', enrollmentNumber = '' }) => {
    const cleanInst = String(instituteEmail || '').trim().toLowerCase();
    const cleanEnroll = String(enrollmentNumber || '').trim();
    const target = (data.users || []).find((u) => u.id === userId);
    if (!target) return { ok: false, message: 'User not found.' };

    if (cleanInst) {
      const emailCollision = (data.users || []).some(
        (u) =>
          u.id !== userId &&
          (u.instituteEmail?.toLowerCase() === cleanInst || u.email?.toLowerCase() === cleanInst)
      );
      if (emailCollision) {
        return { ok: false, message: `Institute email "${cleanInst}" is already in use.` };
      }
    }

    if (cleanEnroll) {
      const enrollCollision = (data.users || []).some(
        (u) => u.id !== userId && u.enrollmentNumber?.toLowerCase() === cleanEnroll.toLowerCase()
      );
      if (enrollCollision) {
        return { ok: false, message: `Enrollment number "${cleanEnroll}" is already assigned.` };
      }
    }

    if (backendConnectedRef.current) {
      const remote = await syncRemote(
        campusApi.updateUserCredentials(userId, {
          instituteEmail: cleanInst,
          enrollmentNumber: cleanEnroll,
        })
      );
      if (remote && !remote.networkError) {
        if (!remote.ok) {
          return { ok: false, message: remote.message || 'Failed to update credentials.' };
        }
        if (remote.user) {
          updateCollection('users', (list) =>
            (list || []).map((u) => (u.id === userId ? remote.user : u))
          );
        }
        if (remote.student) {
          updateCollection('students', (list) =>
            (list || []).map((s) => (s.id === remote.student.id ? remote.student : s))
          );
        }
        if (remote.faculty) {
          updateCollection('faculty', (list) =>
            (list || []).map((f) => (f.id === remote.faculty.id ? remote.faculty : f))
          );
        }
        return { ok: true, user: remote.user };
      }
    }

    const personalEmail = target.personalEmail || target.email;
    const nextUser = {
      ...target,
      personalEmail,
      instituteEmail: cleanInst,
      enrollmentNumber: cleanEnroll,
      email: cleanInst || personalEmail,
    };

    updateCollection('users', (list) => (list || []).map((u) => (u.id === userId ? nextUser : u)));

    if (target.role === 'Student') {
      const studentId = target.linkedStudentId || target.id;
      updateCollection('students', (list) =>
        (list || []).map((s) =>
          s.id === studentId || s.email?.toLowerCase() === personalEmail.toLowerCase()
            ? {
                ...s,
                personalEmail: s.personalEmail || personalEmail,
                instituteEmail: cleanInst,
                email: cleanInst || s.personalEmail || s.email,
                enrollmentNumber: cleanEnroll,
                ...(cleanEnroll ? { roll: cleanEnroll } : {}),
              }
            : s
        )
      );
    } else if (target.role === 'Faculty') {
      const facId = target.linkedFacultyId || target.id;
      updateCollection('faculty', (list) =>
        (list || []).map((f) =>
          f.id === facId || f.email?.toLowerCase() === personalEmail.toLowerCase()
            ? {
                ...f,
                personalEmail: f.personalEmail || personalEmail,
                instituteEmail: cleanInst,
                email: cleanInst || f.personalEmail || f.email,
                ...(cleanEnroll ? { employeeId: cleanEnroll } : {}),
              }
            : f
        )
      );
    }

    return { ok: true, user: nextUser };
  };

  const rejectUserAccount = (userId) => {
    updateCollection('users', (list) =>
      (list || []).map((u) =>
        u.id === userId ? { ...u, status: 'Rejected' } : u
      )
    );
    syncRemote(campusApi.rejectUser(userId));
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // ---------------- MODULE CRUD OPERATIONS ----------------

  // Students CRUD
  const addStudent = (student) => {
    const newStudent = {
      ...student,
      id: student.id || `STU-${String(Date.now()).slice(-4)}`,
      status: student.status || 'Active',
      batch: student.batch || (Number(student.semester) % 2 === 0 ? 'even' : 'odd'),
      attendance: student.attendance || DEFAULT_STUDENT_ATTENDANCE,
    };
    updateCollection('students', (list) => [newStudent, ...list]);
    syncRemote(campusApi.createItem('students', newStudent));
    return newStudent;
  };

  const updateStudent = async (id, patch) => {
    const normalizedPatch = { ...patch };
    if (normalizedPatch.instituteEmail !== undefined) {
      normalizedPatch.instituteEmail = String(normalizedPatch.instituteEmail || '').trim().toLowerCase();
      if (normalizedPatch.instituteEmail) normalizedPatch.email = normalizedPatch.instituteEmail;
    }
    if (normalizedPatch.enrollmentNumber !== undefined) {
      normalizedPatch.enrollmentNumber = String(normalizedPatch.enrollmentNumber || '').trim();
    }

    updateCollection('students', (list) =>
      list.map((s) => (s.id === id ? { ...s, ...normalizedPatch } : s))
    );

    // Sync linked user locally if relevant fields changed
    updateCollection('users', (list) =>
      (list || []).map((u) => {
        if (u.linkedStudentId !== id && u.id !== id) return u;
        const personalEmail = u.personalEmail || u.email;
        return {
          ...u,
          ...(normalizedPatch.name ? { name: normalizedPatch.name } : {}),
          ...(normalizedPatch.department ? { department: normalizedPatch.department } : {}),
          ...(normalizedPatch.instituteEmail !== undefined
            ? {
                personalEmail,
                instituteEmail: normalizedPatch.instituteEmail,
                email: normalizedPatch.instituteEmail || personalEmail,
              }
            : {}),
          ...(normalizedPatch.enrollmentNumber !== undefined
            ? { enrollmentNumber: normalizedPatch.enrollmentNumber }
            : {}),
        };
      })
    );

    const remote = await syncRemote(campusApi.updateItem('students', id, normalizedPatch));
    if (remote?.ok) {
      if (remote.item) {
        updateCollection('students', (list) =>
          list.map((s) => (s.id === id ? remote.item : s))
        );
      }
      if (remote.user) {
        updateCollection('users', (list) =>
          (list || []).map((u) => (u.id === remote.user.id ? remote.user : u))
        );
      }
    }
    return remote || { ok: true };
  };

  const deleteStudent = (id) => {
    updateCollection('students', (list) => list.filter((s) => s.id !== id));
    syncRemote(campusApi.deleteItem('students', id));
  };

  // Faculty CRUD
  const addFaculty = (member) => {
    const newMember = {
      ...member,
      id: member.id || `FAC-${String(Date.now()).slice(-4)}`,
      status: member.status || 'Active',
    };
    updateCollection('faculty', (list) => [newMember, ...list]);
    syncRemote(campusApi.createItem('faculty', newMember));
    return newMember;
  };

  const updateFaculty = async (id, patch) => {
    const normalizedPatch = { ...patch };
    if (normalizedPatch.instituteEmail !== undefined) {
      normalizedPatch.instituteEmail = String(normalizedPatch.instituteEmail || '').trim().toLowerCase();
      if (normalizedPatch.instituteEmail) normalizedPatch.email = normalizedPatch.instituteEmail;
    }

    updateCollection('faculty', (list) =>
      list.map((f) => (f.id === id ? { ...f, ...normalizedPatch } : f))
    );

    updateCollection('users', (list) =>
      (list || []).map((u) => {
        if (u.linkedFacultyId !== id && u.id !== id) return u;
        const personalEmail = u.personalEmail || u.email;
        return {
          ...u,
          ...(normalizedPatch.name ? { name: normalizedPatch.name } : {}),
          ...(normalizedPatch.department ? { department: normalizedPatch.department } : {}),
          ...(normalizedPatch.instituteEmail !== undefined
            ? {
                personalEmail,
                instituteEmail: normalizedPatch.instituteEmail,
                email: normalizedPatch.instituteEmail || personalEmail,
              }
            : {}),
          ...(normalizedPatch.employeeId !== undefined
            ? { enrollmentNumber: normalizedPatch.employeeId }
            : {}),
        };
      })
    );

    const remote = await syncRemote(campusApi.updateItem('faculty', id, normalizedPatch));
    if (remote?.ok) {
      if (remote.item) {
        updateCollection('faculty', (list) =>
          list.map((f) => (f.id === id ? remote.item : f))
        );
      }
      if (remote.user) {
        updateCollection('users', (list) =>
          (list || []).map((u) => (u.id === remote.user.id ? remote.user : u))
        );
      }
    }
    return remote || { ok: true };
  };

  const deleteFaculty = (id) => {
    updateCollection('faculty', (list) => list.filter((f) => f.id !== id));
    syncRemote(campusApi.deleteItem('faculty', id));
  };

  // Timetable CRUD (with Conflict Detection)
  const addTimetableSlot = async (slot) => {
    const conflicts = detectTimetableConflicts(slot, data.timetable || [], null);
    const allowOverride = Boolean(slot.allowOverride);
    const overrideReason = String(slot.overrideReason || '').trim();

    if (conflicts.length > 0 && (!allowOverride || !overrideReason)) {
      return {
        ok: false,
        code: 'TIMETABLE_CONFLICT',
        conflicts,
        message: 'Scheduling conflict detected. Resolve overlaps or provide an override reason.',
      };
    }

    const newSlot = {
      ...slot,
      id: slot.id || `TT-${String(Date.now()).slice(-4)}`,
      hasConflictOverride: conflicts.length > 0 && allowOverride,
      overrideReason: conflicts.length > 0 && allowOverride ? overrideReason : '',
    };
    delete newSlot.allowOverride;

    if (backendConnectedRef.current) {
      const remote = await syncRemote(
        campusApi.createItem('timetable', {
          ...newSlot,
          allowOverride,
          overrideReason,
        })
      );
      if (remote && !remote.networkError) {
        if (!remote.ok) {
          return remote;
        }
        const saved = remote.item || newSlot;
        updateCollection('timetable', (list) => [...list, saved]);
        return { ok: true, item: saved };
      }
    }

    updateCollection('timetable', (list) => [...list, newSlot]);
    return { ok: true, item: newSlot };
  };

  const updateTimetableSlot = async (id, patch) => {
    const existing = (data.timetable || []).find((s) => s.id === id);
    const mergedCandidate = { ...existing, ...patch };
    const conflicts = detectTimetableConflicts(mergedCandidate, data.timetable || [], id);
    const allowOverride = Boolean(patch.allowOverride);
    const overrideReason = String(patch.overrideReason || '').trim();

    if (conflicts.length > 0 && (!allowOverride || !overrideReason)) {
      return {
        ok: false,
        code: 'TIMETABLE_CONFLICT',
        conflicts,
        message: 'Scheduling conflict detected. Resolve overlaps or provide an override reason.',
      };
    }

    const cleanPatch = {
      ...patch,
      hasConflictOverride: conflicts.length > 0 && allowOverride,
      overrideReason: conflicts.length > 0 && allowOverride ? overrideReason : '',
    };
    delete cleanPatch.allowOverride;

    if (backendConnectedRef.current) {
      const remote = await syncRemote(
        campusApi.updateItem('timetable', id, {
          ...cleanPatch,
          allowOverride,
          overrideReason,
        })
      );
      if (remote && !remote.networkError) {
        if (!remote.ok) return remote;
        const saved = remote.item || { ...existing, ...cleanPatch };
        updateCollection('timetable', (list) =>
          list.map((slot) => (slot.id === id ? saved : slot))
        );
        return { ok: true, item: saved };
      }
    }

    updateCollection('timetable', (list) =>
      list.map((slot) => (slot.id === id ? { ...slot, ...cleanPatch } : slot))
    );
    return { ok: true, item: { ...existing, ...cleanPatch } };
  };

  const deleteTimetableSlot = (id) => {
    updateCollection('timetable', (list) => list.filter((slot) => slot.id !== id));
    syncRemote(campusApi.deleteItem('timetable', id));
  };

  // Attendance bulk marking for a subject across students
  const markBulkAttendance = (subjectCode, recordsByStudentId, subjectName = '') => {
    updateCollection('students', (students) =>
      students.map((student) => {
        const mark = recordsByStudentId[student.id];
        if (!mark) return student;
        const hasSubject = (student.attendance || []).some((item) => item.code === subjectCode);
        const updatedAttendance = hasSubject
          ? student.attendance.map((item) => {
              if (item.code !== subjectCode) return item;
              const nextTotal = item.total + 1;
              const nextAttended = mark === 'Present' ? item.attended + 1 : item.attended;
              const nextPercentage = Math.round((nextAttended / nextTotal) * 100);
              return {
                ...item,
                attended: nextAttended,
                total: nextTotal,
                percentage: nextPercentage,
              };
            })
          : [
              ...(student.attendance || []),
              {
                code: subjectCode,
                subject: subjectName || subjectCode,
                attended: mark === 'Present' ? 1 : 0,
                total: 1,
                percentage: mark === 'Present' ? 100 : 0,
                weakUnit: null,
                faculty: currentUser?.name || 'Faculty',
              },
            ];
        return { ...student, attendance: updatedAttendance };
      })
    );

    syncRemote(
      campusApi.markBulkAttendance({
        subjectCode,
        subjectName,
        markedBy: currentUser?.name || 'Faculty',
        recordsByStudentId,
      })
    ).then((remote) => {
      if (remote?.ok && Array.isArray(remote.students)) {
        updateCollection('students', remote.students);
      }
    });
  };

  // Assignments CRUD & Submissions/Grading
  const addAssignment = (item) => {
    const created = {
      ...item,
      id: item.id || `ASG-${String(Date.now()).slice(-4)}`,
      submissions: item.submissions || [],
    };
    updateCollection('assignments', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('assignments', created));
  };
  const updateAssignment = (id, patch) => {
    updateCollection('assignments', (list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    syncRemote(campusApi.updateItem('assignments', id, patch));
  };
  const deleteAssignment = (id) => {
    updateCollection('assignments', (list) => list.filter((a) => a.id !== id));
    syncRemote(campusApi.deleteItem('assignments', id));
  };

  const submitAssignmentWork = async (assignmentId, submissionPayload) => {
    const today = new Date().toISOString().slice(0, 10);
    updateCollection('assignments', (list) =>
      list.map((asg) => {
        if (asg.id !== assignmentId) return asg;
        const defaultHC = asg.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required';
        const submissions = Array.isArray(asg.submissions) ? [...asg.submissions] : [];
        const idx = submissions.findIndex((s) => s.studentId === submissionPayload.studentId);
        const entry = {
          ...submissionPayload,
          submittedAt: today,
          status: 'Submitted',
          marks: null,
          grade: '',
          feedback: '',
          hardCopyStatus: defaultHC,
          hardCopyReceivedDate: '',
          hardCopyNotes: '',
        };
        if (idx >= 0) {
          const prev = submissions[idx];
          submissions[idx] = {
            ...prev,
            ...entry,
            status: prev.status === 'Graded' ? 'Graded' : 'Submitted',
            marks: prev.status === 'Graded' ? prev.marks : null,
            grade: prev.status === 'Graded' ? prev.grade || '' : '',
            feedback: prev.status === 'Graded' ? prev.feedback || '' : '',
            hardCopyStatus: prev.hardCopyStatus || defaultHC,
            hardCopyReceivedDate: prev.hardCopyReceivedDate || '',
            hardCopyNotes: prev.hardCopyNotes || '',
          };
        } else {
          submissions.push(entry);
        }
        return { ...asg, submissions };
      })
    );

    const remote = await syncRemote(campusApi.submitAssignment(assignmentId, submissionPayload));
    if (remote?.ok && remote.item) {
      updateCollection('assignments', (list) =>
        list.map((a) => (a.id === assignmentId ? remote.item : a))
      );
    }
    return remote || { ok: true };
  };

  const gradeAssignmentSubmission = async (assignmentId, gradePayload) => {
    const today = new Date().toISOString().slice(0, 10);
    updateCollection('assignments', (list) =>
      list.map((asg) => {
        if (asg.id !== assignmentId) return asg;
        const maxMarks = Number(asg.maxMarks) || 25;
        const hasMarksUpdate =
          gradePayload.marks !== undefined &&
          gradePayload.marks !== null &&
          gradePayload.marks !== '';
        const numericMarks = hasMarksUpdate
          ? Math.min(maxMarks, Math.max(0, Number(gradePayload.marks) || 0))
          : null;
        const resolvedGrade =
          gradePayload.grade !== undefined && String(gradePayload.grade).trim() !== ''
            ? String(gradePayload.grade).trim()
            : hasMarksUpdate
            ? computeLetterGrade(numericMarks, maxMarks)
            : '';

        const submissions = Array.isArray(asg.submissions) ? [...asg.submissions] : [];
        const idx = submissions.findIndex((s) => s.studentId === gradePayload.studentId);
        const prev = idx >= 0 ? submissions[idx] : null;

        const nextHCStatus = HARD_COPY_STATUSES.includes(gradePayload.hardCopyStatus)
          ? gradePayload.hardCopyStatus
          : prev?.hardCopyStatus || (asg.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required');
        const nextHCDate =
          gradePayload.hardCopyReceivedDate !== undefined
            ? String(gradePayload.hardCopyReceivedDate || '')
            : nextHCStatus === 'Submitted Hard Copy' || nextHCStatus === 'Verified'
            ? prev?.hardCopyReceivedDate || today
            : prev?.hardCopyReceivedDate || '';
        const nextHCNotes =
          gradePayload.hardCopyNotes !== undefined
            ? String(gradePayload.hardCopyNotes || '')
            : prev?.hardCopyNotes || '';

        if (idx >= 0) {
          submissions[idx] = {
            ...prev,
            status: hasMarksUpdate ? 'Graded' : prev.status || 'Pending',
            marks: hasMarksUpdate ? numericMarks : prev.marks ?? null,
            grade: hasMarksUpdate ? resolvedGrade : prev.grade || '',
            feedback:
              gradePayload.feedback !== undefined
                ? gradePayload.feedback
                : prev.feedback || '',
            gradedAt: hasMarksUpdate ? today : prev.gradedAt || '',
            gradedBy: hasMarksUpdate
              ? gradePayload.gradedBy || currentUser?.name || 'Faculty'
              : prev.gradedBy || '',
            hardCopyStatus: nextHCStatus,
            hardCopyReceivedDate: nextHCDate,
            hardCopyNotes: nextHCNotes,
          };
        } else {
          submissions.push({
            studentId: gradePayload.studentId,
            studentName: gradePayload.studentName || 'Student',
            studentEmail: gradePayload.studentEmail || '',
            studentRoll: gradePayload.studentRoll || '',
            department: gradePayload.department || '',
            submittedAt: hasMarksUpdate ? today : '',
            submissionNote: hasMarksUpdate ? 'Evaluated by Faculty' : 'Physical / Roster Tracking Entry',
            fileName: '',
            fileType: '',
            fileData: '',
            status: hasMarksUpdate ? 'Graded' : 'Pending',
            marks: hasMarksUpdate ? numericMarks : null,
            grade: resolvedGrade,
            feedback: gradePayload.feedback || '',
            gradedAt: hasMarksUpdate ? today : '',
            gradedBy: hasMarksUpdate ? gradePayload.gradedBy || currentUser?.name || 'Faculty' : '',
            hardCopyStatus: nextHCStatus,
            hardCopyReceivedDate: nextHCDate,
            hardCopyNotes: nextHCNotes,
          });
        }
        return { ...asg, submissions };
      })
    );

    const remote = await syncRemote(
      campusApi.gradeAssignment(assignmentId, {
        ...gradePayload,
        gradedBy: gradePayload.gradedBy || currentUser?.name || 'Faculty',
      })
    );
    if (remote?.ok && remote.item) {
      updateCollection('assignments', (list) =>
        list.map((a) => (a.id === assignmentId ? remote.item : a))
      );
    }
    return remote || { ok: true };
  };

  // Study Materials CRUD
  const addStudyMaterial = (item) => {
    const created = { ...item, id: item.id || `MAT-${String(Date.now()).slice(-4)}` };
    updateCollection('studyMaterials', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('study-materials', created));
  };
  const updateStudyMaterial = (id, patch) => {
    updateCollection('studyMaterials', (list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    syncRemote(campusApi.updateItem('study-materials', id, patch));
  };
  const deleteStudyMaterial = (id) => {
    updateCollection('studyMaterials', (list) => list.filter((m) => m.id !== id));
    syncRemote(campusApi.deleteItem('study-materials', id));
  };

  // Buses CRUD
  const addBus = (item) => {
    const created = { ...item, id: item.id || `BUS-${String(Date.now()).slice(-4)}` };
    updateCollection('buses', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('buses', created));
  };
  const updateBus = (id, patch) => {
    updateCollection('buses', (list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    syncRemote(campusApi.updateItem('buses', id, patch));
  };
  const deleteBus = (id) => {
    updateCollection('buses', (list) => list.filter((b) => b.id !== id));
    syncRemote(campusApi.deleteItem('buses', id));
  };

  // Fees CRUD
  const addFee = (item) => {
    const created = { ...item, id: item.id || `FEE-${String(Date.now()).slice(-4)}` };
    updateCollection('fees', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('fees', created));
  };
  const updateFee = (id, patch) => {
    updateCollection('fees', (list) => list.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    syncRemote(campusApi.updateItem('fees', id, patch));
  };
  const deleteFee = (id) => {
    updateCollection('fees', (list) => list.filter((f) => f.id !== id));
    syncRemote(campusApi.deleteItem('fees', id));
  };

  // Notices CRUD
  const addNotice = (item) => {
    const created = { ...item, id: item.id || `NTC-${String(Date.now()).slice(-4)}` };
    updateCollection('notices', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('notices', created));
  };
  const updateNotice = (id, patch) => {
    updateCollection('notices', (list) => list.map((n) => (n.id === id ? { ...n, ...patch } : n)));
    syncRemote(campusApi.updateItem('notices', id, patch));
  };
  const deleteNotice = (id) => {
    updateCollection('notices', (list) => list.filter((n) => n.id !== id));
    syncRemote(campusApi.deleteItem('notices', id));
  };

  // Complaints CRUD
  const addComplaint = (item) => {
    const created = { ...item, id: item.id || `TKT-${String(Date.now()).slice(-4)}` };
    updateCollection('complaints', (list) => [created, ...list]);
    syncRemote(campusApi.createItem('complaints', created));
  };
  const updateComplaint = (id, patch) => {
    updateCollection('complaints', (list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    syncRemote(campusApi.updateItem('complaints', id, patch));
  };
  const deleteComplaint = (id) => {
    updateCollection('complaints', (list) => list.filter((c) => c.id !== id));
    syncRemote(campusApi.deleteItem('complaints', id));
  };

  // ---------------- ADMIN BULK SEED & SEMESTER ROLL-OVER ----------------

  const seedBulkStudents = async (mode = 'upsert') => {
    if (backendConnectedRef.current) {
      const remote = await syncRemote(campusApi.seedStudents(mode));
      if (remote && !remote.networkError) {
        if (!remote.ok) return remote;
        if (Array.isArray(remote.students)) {
          updateCollection('students', remote.students);
        }
        return remote;
      }
    }

    const generated = generateBulkStudentsLocal(10);
    const existing = data.students || [];
    let removedCount = 0;
    const baseList =
      mode === 'reset-seeded'
        ? existing.filter((s) => {
            const isBulk = String(s.id || '').startsWith('STU-BULK-');
            if (isBulk) removedCount += 1;
            return !isBulk;
          })
        : existing;
    const existingIds = new Set(baseList.map((s) => s.id));
    const toInsert = generated.filter((s) => !existingIds.has(s.id));
    const insertedCount = toInsert.length;
    const nextStudents = [...baseList, ...toInsert];

    setData((prev) => ({
      ...prev,
      students: nextStudents,
    }));

    return {
      ok: true,
      mode,
      generatedCount: generated.length,
      insertedCount,
      removedCount,
      totalStudents: nextStudents.length,
      classCount: 30,
    };
  };

  const runSemesterRollover = async ({ mode = 'odd-to-even', graduateFinalEven = false, label = '' } = {}) => {
    if (backendConnectedRef.current) {
      const remote = await syncRemote(
        campusApi.semesterRollover({ mode, graduateFinalEven, label })
      );
      if (remote && !remote.networkError) {
        if (!remote.ok) return remote;
        setData((prev) => ({
          ...prev,
          students: remote.students || prev.students,
          academicTerm: remote.academicTerm || prev.academicTerm,
          rolloverHistory: remote.rolloverHistory || prev.rolloverHistory,
        }));
        return remote;
      }
    }

    const snapshotStudents = JSON.parse(JSON.stringify(data.students || []));
    const currentTerm = data.academicTerm || 'Odd Semester';
    const nextTerm =
      mode === 'odd-to-even'
        ? 'Even Semester'
        : currentTerm === 'Odd Semester'
        ? 'Even Semester'
        : 'Odd Semester';
    const today = new Date().toISOString().slice(0, 10);

    let promotedCount = 0;
    let graduatedCount = 0;
    let unchangedCount = 0;

    const nextStudents = snapshotStudents.map((st) => {
      if (st.status === 'Graduated' || st.status === 'Inactive') {
        unchangedCount += 1;
        return st;
      }
      const course =
        st.course ||
        inferCourse(st.courseSemester || '', st.department || '', st.roll || '') ||
        'B.Tech Computer Science';
      const maxSem = getMaxSemesterForCourse(course);
      const curSem = Number(st.semester) || inferSemester(st) || 1;
      const isOdd = curSem % 2 === 1;

      if ((mode === 'odd-to-even' && isOdd) || mode === 'advance-all') {
        if (curSem >= maxSem) {
          graduatedCount += 1;
          return { ...st, status: 'Graduated', graduatedAt: today };
        }
        const nextSem = curSem + 1;
        const baseCourseName = st.courseSemester
          ? st.courseSemester.replace(/\s*-\s*Sem(?:ester)?\s*\d+/i, '').trim()
          : course;
        promotedCount += 1;
        return {
          ...st,
          semester: nextSem,
          course,
          courseSemester: `${baseCourseName || course} - Sem ${nextSem}`,
          batch: nextSem % 2 === 1 ? 'odd' : 'even',
        };
      }
      if (graduateFinalEven && curSem >= maxSem) {
        graduatedCount += 1;
        return { ...st, status: 'Graduated', graduatedAt: today };
      }
      unchangedCount += 1;
      return st;
    });

    const summary = {
      totalReviewed: snapshotStudents.length,
      promotedCount,
      graduatedCount,
      unchangedCount,
    };

    const snapshotEntry = {
      id: `ROLL-${String(Date.now()).slice(-6)}`,
      createdAt: new Date().toISOString(),
      label:
        label ||
        (mode === 'odd-to-even' ? 'Odd → Even Semester Roll-Over' : 'Full Semester Progression'),
      mode,
      academicTermBefore: currentTerm,
      academicTermAfter: nextTerm,
      summary,
      snapshotCount: snapshotStudents.length,
      studentsSnapshot: snapshotStudents,
    };

    setData((prev) => ({
      ...prev,
      students: nextStudents,
      academicTerm: nextTerm,
      rolloverHistory: [snapshotEntry, ...(prev.rolloverHistory || [])].slice(0, 10),
    }));

    return {
      ok: true,
      snapshotId: snapshotEntry.id,
      academicTerm: nextTerm,
      summary,
    };
  };

  const undoSemesterRollover = async () => {
    if (backendConnectedRef.current) {
      const remote = await syncRemote(campusApi.undoSemesterRollover());
      if (remote && !remote.networkError) {
        if (!remote.ok) return remote;
        setData((prev) => ({
          ...prev,
          students: remote.students || prev.students,
          academicTerm: remote.academicTerm || 'Odd Semester',
          rolloverHistory: remote.rolloverHistory || [],
        }));
        return remote;
      }
    }

    const history = data.rolloverHistory || [];
    if (history.length === 0) {
      return { ok: false, message: 'No roll-over snapshot available to undo.' };
    }
    const [latest, ...rest] = history;
    setData((prev) => ({
      ...prev,
      students: latest.studentsSnapshot || prev.students,
      academicTerm: latest.academicTermBefore || 'Odd Semester',
      rolloverHistory: rest,
    }));
    return { ok: true, restoredFrom: latest.id };
  };

  const resetSemesterRollover = async () => {
    if (backendConnectedRef.current) {
      const remote = await syncRemote(campusApi.resetSemesterRollover());
      if (remote && !remote.networkError) {
        if (!remote.ok) return remote;
        setData((prev) => ({
          ...prev,
          students: remote.students || prev.students,
          academicTerm: remote.academicTerm || 'Odd Semester',
          rolloverHistory: [],
        }));
        return remote;
      }
    }

    const history = data.rolloverHistory || [];
    if (history.length === 0) {
      return { ok: false, message: 'No pre-roll-over baseline snapshot found.' };
    }
    const earliest = history[history.length - 1];
    setData((prev) => ({
      ...prev,
      students: earliest.studentsSnapshot || prev.students,
      academicTerm: earliest.academicTermBefore || 'Odd Semester',
      rolloverHistory: [],
    }));
    return { ok: true, restoredFrom: earliest.id };
  };

  const resetDemoData = () => {
    const fresh = {
      ...JSON.parse(JSON.stringify(INITIAL_DATA)),
      academicTerm: 'Odd Semester',
      rolloverHistory: [],
    };
    setData(fresh);
    setCurrentUser(null);
    setActiveStudentId('STU-101');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    syncRemote(campusApi.resetDemo()).then((remote) => {
      if (remote?.ok && remote.data) {
        setData({ ...INITIAL_DATA, academicTerm: 'Odd Semester', rolloverHistory: [], ...remote.data });
      }
    });
  };

  const value = {
    data,
    academicTerm: data.academicTerm || 'Odd Semester',
    rolloverHistory: data.rolloverHistory || [],
    currentUser,
    activeRole,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
    currentFaculty,
    facultyDepartments,
    facultySubjects,
    visibleStudents,
    pendingUsers,
    backendConnected,
    backendStatus,
    // Auth
    loginWithCredentials,
    registerNewAccount,
    approveUserAccount,
    updateUserCredentials,
    rejectUserAccount,
    logout,
    resetDemoData,
    // Admin bulk seed & roll-over
    seedBulkStudents,
    runSemesterRollover,
    undoSemesterRollover,
    resetSemesterRollover,
    // Students
    addStudent,
    updateStudent,
    deleteStudent,
    // Faculty
    addFaculty,
    updateFaculty,
    deleteFaculty,
    // Timetable
    addTimetableSlot,
    updateTimetableSlot,
    deleteTimetableSlot,
    // Attendance
    markBulkAttendance,
    // Assignments
    addAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignmentWork,
    gradeAssignmentSubmission,
    // Study Material
    addStudyMaterial,
    updateStudyMaterial,
    deleteStudyMaterial,
    // Buses
    addBus,
    updateBus,
    deleteBus,
    // Fees
    addFee,
    updateFee,
    deleteFee,
    // Notices
    addNotice,
    updateNotice,
    deleteNotice,
    // Complaints
    addComplaint,
    updateComplaint,
    deleteComplaint,
  };

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside a CampusProvider');
  }
  return ctx;
}
