import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DATA } from '../data/mockData';

const STORAGE_KEY = 'smart_campus_v1';
const USER_STORAGE_KEY = 'smart_campus_current_user_v1';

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

  // Generic helper to update any collection in data
  const updateCollection = (key, updater) => {
    setData((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  };

  // ---------------- AUTHENTICATION & USER APPROVALS ----------------

  const loginWithCredentials = (loginId, password) => {
    const needle = (loginId || '').trim().toLowerCase();
    const pass = password || '';

    if (!needle || !pass) {
      return { ok: false, message: 'Please enter both your User ID/Email and Password.' };
    }

    const matched = (data.users || []).find(
      (u) =>
        u.email.toLowerCase() === needle || u.id.toLowerCase() === needle
    );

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

    // Approved user -> sign in
    setCurrentUser(matched);

    if (matched.role === 'Student') {
      const targetStudent =
        data.students.find(
          (s) =>
            s.id === matched.linkedStudentId ||
            s.id === matched.id ||
            s.email.toLowerCase() === matched.email.toLowerCase()
        ) || data.students[0];
      if (targetStudent) {
        setActiveStudentId(targetStudent.id);
      }
    } else {
      setActiveStudentId('STU-101');
    }

    return { ok: true, user: matched };
  };

  const registerNewAccount = ({ name, email, password, role, department }) => {
    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedDept = (department || 'Computer Science').trim();
    const normalizedRole = role === 'Faculty' ? 'Faculty' : 'Student';

    if (!trimmedName || !trimmedEmail || !password) {
      return { ok: false, message: 'Please fill in all required registration fields.' };
    }

    const exists = (data.users || []).some(
      (u) =>
        u.email.toLowerCase() === trimmedEmail ||
        u.id.toLowerCase() === trimmedEmail
    );
    if (exists) {
      return {
        ok: false,
        message: 'An account with this College Email / ID already exists.',
      };
    }

    const prefix = normalizedRole === 'Faculty' ? 'FAC' : 'STU';
    const newId = `${prefix}-${String(Date.now()).slice(-3)}`;

    const newUser = {
      id: newId,
      name: trimmedName,
      email: trimmedEmail,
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

  const approveUserAccount = (userId) => {
    const targetUser = (data.users || []).find((u) => u.id === userId);
    if (!targetUser) return;

    let linkedStudentId = targetUser.linkedStudentId || targetUser.id;

    if (targetUser.role === 'Student') {
      const existingStudent = data.students.find(
        (s) =>
          s.id === linkedStudentId ||
          s.email.toLowerCase() === targetUser.email.toLowerCase()
      );

      if (!existingStudent) {
        const newRoll = `CS2026${String(data.students.length + 11).padStart(2, '0')}`;
        const newStudentRecord = {
          id: linkedStudentId,
          name: targetUser.name,
          roll: newRoll,
          department: targetUser.department || 'Computer Science',
          semester: 5,
          section: 'A',
          email: targetUser.email,
          phone: '+91 98000 00000',
          cgpa: 8.2,
          mentor: 'Dr. Meera Krishnan',
          hostel: 'Day Scholar',
          attendance: [
            { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 28, total: 35, percentage: 80, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
            { code: 'CS502', subject: 'Operating Systems', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Prof. Rajesh Verma' },
            { code: 'CS503', subject: 'Database Management Systems', attended: 29, total: 35, percentage: 83, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
            { code: 'CS504', subject: 'Computer Networks', attended: 27, total: 35, percentage: 77, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
          ],
        };
        updateCollection('students', (list) => [newStudentRecord, ...list]);
      } else {
        linkedStudentId = existingStudent.id;
      }
    }

    updateCollection('users', (list) =>
      (list || []).map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Approved',
              ...(u.role === 'Student' ? { linkedStudentId } : {}),
            }
          : u
      )
    );
  };

  const rejectUserAccount = (userId) => {
    updateCollection('users', (list) =>
      (list || []).map((u) =>
        u.id === userId ? { ...u, status: 'Rejected' } : u
      )
    );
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
      attendance:
        student.attendance ||
        [
          { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 28, total: 35, percentage: 80, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
          { code: 'CS502', subject: 'Operating Systems', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Prof. Rajesh Verma' },
          { code: 'CS503', subject: 'Database Management Systems', attended: 29, total: 35, percentage: 83, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
          { code: 'CS504', subject: 'Computer Networks', attended: 27, total: 35, percentage: 77, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
        ],
    };
    updateCollection('students', (list) => [newStudent, ...list]);
    return newStudent;
  };

  const updateStudent = (id, patch) => {
    updateCollection('students', (list) =>
      list.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const deleteStudent = (id) => {
    updateCollection('students', (list) => list.filter((s) => s.id !== id));
  };

  // Faculty CRUD
  const addFaculty = (member) => {
    const newMember = {
      ...member,
      id: member.id || `FAC-${String(Date.now()).slice(-4)}`,
    };
    updateCollection('faculty', (list) => [newMember, ...list]);
    return newMember;
  };

  const updateFaculty = (id, patch) => {
    updateCollection('faculty', (list) =>
      list.map((f) => (f.id === id ? { ...f, ...patch } : f))
    );
  };

  const deleteFaculty = (id) => {
    updateCollection('faculty', (list) => list.filter((f) => f.id !== id));
  };

  // Timetable CRUD
  const addTimetableSlot = (slot) => {
    const newSlot = {
      ...slot,
      id: slot.id || `TT-${String(Date.now()).slice(-4)}`,
    };
    updateCollection('timetable', (list) => [...list, newSlot]);
    return newSlot;
  };

  const updateTimetableSlot = (id, patch) => {
    updateCollection('timetable', (list) =>
      list.map((slot) => (slot.id === id ? { ...slot, ...patch } : slot))
    );
  };

  const deleteTimetableSlot = (id) => {
    updateCollection('timetable', (list) => list.filter((slot) => slot.id !== id));
  };

  // Attendance bulk marking for a subject across students
  const markBulkAttendance = (subjectCode, recordsByStudentId) => {
    updateCollection('students', (students) =>
      students.map((student) => {
        const mark = recordsByStudentId[student.id];
        if (!mark) return student;
        const updatedAttendance = student.attendance.map((item) => {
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
        });
        return { ...student, attendance: updatedAttendance };
      })
    );
  };

  // Assignments CRUD
  const addAssignment = (item) =>
    updateCollection('assignments', (list) => [
      { ...item, id: item.id || `ASG-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateAssignment = (id, patch) =>
    updateCollection('assignments', (list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const deleteAssignment = (id) =>
    updateCollection('assignments', (list) => list.filter((a) => a.id !== id));

  // Study Materials CRUD
  const addStudyMaterial = (item) =>
    updateCollection('studyMaterials', (list) => [
      { ...item, id: item.id || `MAT-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateStudyMaterial = (id, patch) =>
    updateCollection('studyMaterials', (list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const deleteStudyMaterial = (id) =>
    updateCollection('studyMaterials', (list) => list.filter((m) => m.id !== id));

  // Buses CRUD
  const addBus = (item) =>
    updateCollection('buses', (list) => [
      { ...item, id: item.id || `BUS-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateBus = (id, patch) =>
    updateCollection('buses', (list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const deleteBus = (id) =>
    updateCollection('buses', (list) => list.filter((b) => b.id !== id));

  // Fees CRUD
  const addFee = (item) =>
    updateCollection('fees', (list) => [
      { ...item, id: item.id || `FEE-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateFee = (id, patch) =>
    updateCollection('fees', (list) => list.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const deleteFee = (id) =>
    updateCollection('fees', (list) => list.filter((f) => f.id !== id));

  // Notices CRUD
  const addNotice = (item) =>
    updateCollection('notices', (list) => [
      { ...item, id: item.id || `NTC-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateNotice = (id, patch) =>
    updateCollection('notices', (list) => list.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  const deleteNotice = (id) =>
    updateCollection('notices', (list) => list.filter((n) => n.id !== id));

  // Complaints CRUD
  const addComplaint = (item) =>
    updateCollection('complaints', (list) => [
      { ...item, id: item.id || `TKT-${String(Date.now()).slice(-4)}` },
      ...list,
    ]);
  const updateComplaint = (id, patch) =>
    updateCollection('complaints', (list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const deleteComplaint = (id) =>
    updateCollection('complaints', (list) => list.filter((c) => c.id !== id));

  const resetDemoData = () => {
    const fresh = JSON.parse(JSON.stringify(INITIAL_DATA));
    setData(fresh);
    setCurrentUser(null);
    setActiveStudentId('STU-101');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const value = {
    data,
    currentUser,
    activeRole,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
    pendingUsers,
    // Auth
    loginWithCredentials,
    registerNewAccount,
    approveUserAccount,
    rejectUserAccount,
    logout,
    resetDemoData,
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
