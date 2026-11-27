import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_DATA } from '../data/mockData';
import { campusApi } from '../utils/api';

const STORAGE_KEY = 'smart_campus_v1';
const USER_STORAGE_KEY = 'smart_campus_current_user_v1';

const DEFAULT_STUDENT_ATTENDANCE = [
  { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 28, total: 35, percentage: 80, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
  { code: 'CS502', subject: 'Operating Systems', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Prof. Rajesh Verma' },
  { code: 'CS503', subject: 'Database Management Systems', attended: 29, total: 35, percentage: 83, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
  { code: 'CS504', subject: 'Computer Networks', attended: 27, total: 35, percentage: 77, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
];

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
                    s.email.toLowerCase() === matched.email.toLowerCase()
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
            s.email.toLowerCase() === matched.email.toLowerCase()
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
        applySignedInUser(remote.user, data.students);
        return { ok: true, user: remote.user };
      }
      setBackendStatus('local');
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
          attendance: DEFAULT_STUDENT_ATTENDANCE,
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

    syncRemote(campusApi.approveUser(userId)).then((remote) => {
      if (remote?.ok && remote.user) {
        updateCollection('users', (list) =>
          (list || []).map((u) => (u.id === userId ? remote.user : u))
        );
        if (remote.student) {
          updateCollection('students', (list) => {
            const exists = list.some((s) => s.id === remote.student.id);
            return exists
              ? list.map((s) => (s.id === remote.student.id ? remote.student : s))
              : [remote.student, ...list];
          });
        }
      }
    });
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
      attendance: student.attendance || DEFAULT_STUDENT_ATTENDANCE,
    };
    updateCollection('students', (list) => [newStudent, ...list]);
    syncRemote(campusApi.createItem('students', newStudent));
    return newStudent;
  };

  const updateStudent = (id, patch) => {
    updateCollection('students', (list) =>
      list.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
    syncRemote(campusApi.updateItem('students', id, patch));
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
    };
    updateCollection('faculty', (list) => [newMember, ...list]);
    syncRemote(campusApi.createItem('faculty', newMember));
    return newMember;
  };

  const updateFaculty = (id, patch) => {
    updateCollection('faculty', (list) =>
      list.map((f) => (f.id === id ? { ...f, ...patch } : f))
    );
    syncRemote(campusApi.updateItem('faculty', id, patch));
  };

  const deleteFaculty = (id) => {
    updateCollection('faculty', (list) => list.filter((f) => f.id !== id));
    syncRemote(campusApi.deleteItem('faculty', id));
  };

  // Timetable CRUD
  const addTimetableSlot = (slot) => {
    const newSlot = {
      ...slot,
      id: slot.id || `TT-${String(Date.now()).slice(-4)}`,
    };
    updateCollection('timetable', (list) => [...list, newSlot]);
    syncRemote(campusApi.createItem('timetable', newSlot));
    return newSlot;
  };

  const updateTimetableSlot = (id, patch) => {
    updateCollection('timetable', (list) =>
      list.map((slot) => (slot.id === id ? { ...slot, ...patch } : slot))
    );
    syncRemote(campusApi.updateItem('timetable', id, patch));
  };

  const deleteTimetableSlot = (id) => {
    updateCollection('timetable', (list) => list.filter((slot) => slot.id !== id));
    syncRemote(campusApi.deleteItem('timetable', id));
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

    syncRemote(
      campusApi.markBulkAttendance({
        subjectCode,
        markedBy: currentUser?.name || 'Faculty',
        recordsByStudentId,
      })
    ).then((remote) => {
      if (remote?.ok && Array.isArray(remote.students)) {
        updateCollection('students', remote.students);
      }
    });
  };

  // Assignments CRUD
  const addAssignment = (item) => {
    const created = { ...item, id: item.id || `ASG-${String(Date.now()).slice(-4)}` };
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

    syncRemote(campusApi.resetDemo()).then((remote) => {
      if (remote?.ok && remote.data) {
        setData({ ...INITIAL_DATA, ...remote.data });
      }
    });
  };

  const value = {
    data,
    currentUser,
    activeRole,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
    pendingUsers,
    backendConnected,
    backendStatus,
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
