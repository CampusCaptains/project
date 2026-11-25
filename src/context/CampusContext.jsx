import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DATA } from '../data/mockData';

const STORAGE_KEY = 'smart_campus_v1';
const ROLE_STORAGE_KEY = 'smart_campus_role_v1';

const CampusContext = createContext(null);

function loadInitialCampusData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(raw);
    return { ...INITIAL_DATA, ...parsed };
  } catch {
    return INITIAL_DATA;
  }
}

export function CampusProvider({ children }) {
  const [data, setData] = useState(loadInitialCampusData);
  const [activeRole, setActiveRole] = useState(() => {
    try {
      return localStorage.getItem(ROLE_STORAGE_KEY) || 'student';
    } catch {
      return 'student';
    }
  });
  const [activeStudentId, setActiveStudentId] = useState('STU-001');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, activeRole);
    } catch {
      // Ignore storage errors
    }
  }, [activeRole]);

  const activeStudent = useMemo(
    () => data.students.find((s) => s.id === activeStudentId) || data.students[0] || null,
    [data.students, activeStudentId]
  );

  // Generic helper to update any collection in data
  const updateCollection = (key, updater) => {
    setData((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  };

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
    // recordsByStudentId: { [studentId]: 'Present' | 'Absent' }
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
    setActiveStudentId('STU-001');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  };

  const value = {
    data,
    activeRole,
    setActiveRole,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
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
