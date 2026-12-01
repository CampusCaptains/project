const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { generateBulkStudents, getBuiltInInitialData } = require('./seedGenerator');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ---------------- MONGOOSE SCHEMAS & MODELS ----------------

const cleanJsonTransform = (_doc, ret) => {
  delete ret._id;
  delete ret.__v;
  return ret;
};

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    personalEmail: { type: String, default: '', lowercase: true, trim: true },
    instituteEmail: { type: String, default: '', lowercase: true, trim: true },
    enrollmentNumber: { type: String, default: '', trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Student', 'Faculty'], default: 'Student' },
    status: { type: String, enum: ['Approved', 'Pending', 'Rejected'], default: 'Pending' },
    isMainAdmin: { type: Boolean, default: false },
    linkedStudentId: { type: String },
    linkedFacultyId: { type: String },
    department: { type: String, default: 'Computer Science' },
    createdAt: { type: String },
  },
  {
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

const studentAttendanceSubSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    subject: { type: String, required: true },
    attended: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    weakUnit: { type: String, default: null },
    faculty: { type: String, default: '' },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    roll: { type: String, required: true, trim: true },
    enrollmentNumber: { type: String, default: '', trim: true },
    department: { type: String, default: 'Computer Science' },
    course: { type: String, default: '' },
    courseSemester: { type: String, default: 'B.Tech CS - Sem 5' },
    semester: { type: Number, default: 5 },
    batch: { type: String, default: '' },
    section: { type: String, default: 'A' },
    status: { type: String, enum: ['Active', 'Graduated', 'On Leave', 'Inactive'], default: 'Active' },
    graduatedAt: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true, trim: true },
    personalEmail: { type: String, default: '', lowercase: true, trim: true },
    instituteEmail: { type: String, default: '', lowercase: true, trim: true },
    phone: { type: String, default: '' },
    cgpa: { type: Number, default: 8.0 },
    mentor: { type: String, default: '' },
    hostel: { type: String, default: '' },
    totalFee: { type: Number, default: 68500 },
    paidAmount: { type: Number, default: 0 },
    feeStatus: { type: String, enum: ['Paid', 'Partial', 'Pending'], default: 'Pending' },
    attendance: { type: [studentAttendanceSubSchema], default: [] },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const assignedSubjectSubSchema = new mongoose.Schema(
  {
    subjectName: { type: String, required: true },
    subjectCode: { type: String, required: true },
    targetCourse: { type: String, default: '' },
    targetDepartment: { type: String, default: '' },
    day: { type: String, default: 'Monday' },
    time: { type: String, default: '10:00 AM - 11:00 AM' },
    room: { type: String, default: 'LH-301' },
  },
  { _id: false }
);

const facultySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, default: 'Assistant Professor' },
    department: { type: String, default: 'Computer Science' },
    status: { type: String, enum: ['Active', 'On Leave', 'Inactive'], default: 'Active' },
    subjects: { type: [String], default: [] },
    assignedSubjects: { type: [assignedSubjectSubSchema], default: [] },
    officeHours: { type: String, default: '' },
    cabin: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true, trim: true },
    personalEmail: { type: String, default: '', lowercase: true, trim: true },
    instituteEmail: { type: String, default: '', lowercase: true, trim: true },
    employeeId: { type: String, default: '', trim: true },
    phone: { type: String, default: '' },
    experienceYears: { type: Number, default: 1 },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const timetableSlotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    day: { type: String, required: true },
    time: { type: String, required: true },
    code: { type: String, required: true },
    subject: { type: String, required: true },
    room: { type: String, default: '' },
    faculty: { type: String, default: '' },
    facultyId: { type: String, default: '' },
    department: { type: String, default: 'Computer Science' },
    targetCourse: { type: String, default: '' },
    semester: { type: Number },
    batch: { type: String, default: '' },
    section: { type: String, default: '' },
    type: { type: String, default: 'Lecture' },
    hasConflictOverride: { type: Boolean, default: false },
    overrideReason: { type: String, default: '' },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const assignmentSubmissionSubSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    studentEmail: { type: String, default: '' },
    studentRoll: { type: String, default: '' },
    department: { type: String, default: '' },
    submittedAt: { type: String, default: '' },
    submissionNote: { type: String, default: '' },
    fileName: { type: String, default: '' },
    fileType: { type: String, default: '' },
    fileData: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Submitted', 'Graded'], default: 'Submitted' },
    marks: { type: Number, default: null },
    grade: { type: String, default: '' },
    feedback: { type: String, default: '' },
    gradedAt: { type: String, default: '' },
    gradedBy: { type: String, default: '' },
    hardCopyStatus: {
      type: String,
      enum: ['Not Required', 'Pending Hard Copy', 'Submitted Hard Copy', 'Verified'],
      default: 'Not Required',
    },
    hardCopyReceivedDate: { type: String, default: '' },
    hardCopyNotes: { type: String, default: '' },
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    code: { type: String, default: '' },
    subjectCode: { type: String, default: '' },
    department: { type: String, default: 'Computer Science' },
    targetCourse: { type: String, default: '' },
    semester: { type: Number },
    dueDate: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Submitted', 'Graded'], default: 'Pending' },
    marks: { type: Number, default: null },
    maxMarks: { type: Number, default: 25 },
    hardCopyRequired: { type: Boolean, default: false },
    faculty: { type: String, default: '' },
    createdBy: { type: String, default: '' },
    createdById: { type: String, default: '' },
    description: { type: String, default: '' },
    fileName: { type: String, default: '' },
    fileType: { type: String, default: '' },
    fileData: { type: String, default: '' },
    submittedAt: { type: String },
    submissions: { type: [assignmentSubmissionSubSchema], default: [] },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const studyMaterialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, required: true },
    code: { type: String, default: '' },
    department: { type: String, default: 'Computer Science' },
    targetCourse: { type: String, default: '' },
    semester: { type: Number },
    category: { type: String, default: 'Unit Notes' },
    unit: { type: String, required: true },
    uploadedBy: { type: String, default: '' },
    uploadedById: { type: String, default: '' },
    updatedAt: { type: String, default: '' },
    type: { type: String, default: 'Unit Notes' },
    content: { type: String, default: '' },
    fileName: { type: String, default: '' },
    fileType: { type: String, default: '' },
    fileData: { type: String, default: '' },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const busRouteSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    routeNo: { type: String, required: true },
    busNumber: { type: String, required: true },
    driverName: { type: String, default: '' },
    driverPhone: { type: String, default: '' },
    stops: { type: [String], default: [] },
    departureTime: { type: String, default: '' },
    etaCampus: { type: String, default: '' },
    status: { type: String, enum: ['On Route', 'Arrived', 'Delayed'], default: 'On Route' },
    occupancy: { type: String, default: '0 / 45' },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const feeRecordSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Academic' },
    amount: { type: Number, required: true },
    dueDate: { type: String, default: '' },
    paidDate: { type: String, default: null },
    status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
    receiptNo: { type: String, default: null },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const noticeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Admin' },
    date: { type: String, default: '' },
    author: { type: String, default: '' },
    pinned: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const complaintSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentName: { type: String, required: true },
    roll: { type: String, default: '' },
    submittedById: { type: String, default: '' },
    category: { type: String, default: 'IT/Wi-Fi' },
    subject: { type: String, required: true },
    description: { type: String, default: '' },
    createdAt: { type: String, default: '' },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    response: { type: String, default: '' },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const attendanceRecordSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    date: { type: String, required: true },
    subjectCode: { type: String, required: true },
    subjectName: { type: String, default: '' },
    markedBy: { type: String, default: '' },
    entries: {
      type: [
        {
          studentId: { type: String, required: true },
          status: { type: String, enum: ['Present', 'Absent'], required: true },
        },
      ],
      default: [],
    },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const rolloverSnapshotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    createdAt: { type: String, required: true },
    label: { type: String, default: '' },
    mode: { type: String, default: 'odd-to-even' },
    academicTermBefore: { type: String, default: 'Odd Semester' },
    academicTermAfter: { type: String, default: 'Even Semester' },
    summary: { type: mongoose.Schema.Types.Mixed, default: {} },
    studentsSnapshot: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const systemSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: mongoose.Schema.Types.Mixed },
  },
  { versionKey: false, toJSON: { transform: cleanJsonTransform } }
);

const User = mongoose.model('User', userSchema);
const Student = mongoose.model('Student', studentSchema);
const Faculty = mongoose.model('Faculty', facultySchema);
const TimetableSlot = mongoose.model('TimetableSlot', timetableSlotSchema);
const Assignment = mongoose.model('Assignment', assignmentSchema);
const StudyMaterial = mongoose.model('StudyMaterial', studyMaterialSchema);
const BusRoute = mongoose.model('BusRoute', busRouteSchema);
const FeeRecord = mongoose.model('FeeRecord', feeRecordSchema);
const Notice = mongoose.model('Notice', noticeSchema);
const Complaint = mongoose.model('Complaint', complaintSchema);
const AttendanceRecord = mongoose.model('AttendanceRecord', attendanceRecordSchema);
const RolloverSnapshot = mongoose.model('RolloverSnapshot', rolloverSnapshotSchema);
const SystemSetting = mongoose.model('SystemSetting', systemSettingSchema);

// ---------------- SEED DATA ----------------

const DEFAULT_ATTENDANCE_TEMPLATE = [
  { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 28, total: 35, percentage: 80, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
  { code: 'CS502', subject: 'Operating Systems', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Prof. Rajesh Verma' },
  { code: 'CS503', subject: 'Database Management Systems', attended: 29, total: 35, percentage: 83, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
  { code: 'CS504', subject: 'Computer Networks', attended: 27, total: 35, percentage: 77, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
];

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

function getDeptCodePrefix(department) {
  const d = String(department || '').toLowerCase();
  if (d.includes('information')) return 'IT';
  if (d.includes('electron')) return 'EC';
  if (d.includes('mechan')) return 'ME';
  if (d.includes('civil')) return 'CE';
  return 'CS';
}

async function buildDepartmentAttendance(department) {
  const deptLower = String(department || 'Computer Science').trim().toLowerCase();
  const [faculties, slots] = await Promise.all([Faculty.find(), TimetableSlot.find()]);

  const subjectMap = new Map();

  for (const fac of faculties) {
    for (const asg of fac.assignedSubjects || []) {
      const targetDept = String(asg.targetDepartment || fac.department || '').trim().toLowerCase();
      if (targetDept === deptLower && asg.subjectCode && asg.subjectName) {
        if (!subjectMap.has(asg.subjectCode)) {
          subjectMap.set(asg.subjectCode, {
            code: asg.subjectCode,
            subject: asg.subjectName,
            attended: 0,
            total: 0,
            percentage: 100,
            weakUnit: null,
            faculty: fac.name || '',
          });
        }
      }
    }
  }

  for (const slot of slots) {
    if (String(slot.department || '').trim().toLowerCase() === deptLower && slot.code && slot.subject) {
      if (!subjectMap.has(slot.code)) {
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
    }
  }

  if (subjectMap.size > 0) {
    return Array.from(subjectMap.values());
  }

  const defaults =
    DEPARTMENT_SUBJECT_DEFAULTS[department] ||
    DEPARTMENT_SUBJECT_DEFAULTS['Computer Science'];
  return defaults.map((d) => ({
    code: d.code,
    subject: d.subject,
    attended: 0,
    total: 0,
    percentage: 100,
    weakUnit: null,
    faculty: d.faculty,
  }));
}

function getInitialSeedData() {
  return getBuiltInInitialData();
}

async function seedAllCollections() {
  const seed = getInitialSeedData();
  await Promise.all([
    User.insertMany(seed.users),
    Student.insertMany(seed.students),
    Faculty.insertMany(seed.faculty),
    TimetableSlot.insertMany(seed.timetable),
    Assignment.insertMany(seed.assignments),
    StudyMaterial.insertMany(seed.studyMaterials),
    BusRoute.insertMany(seed.buses),
    FeeRecord.insertMany(seed.fees),
    Notice.insertMany(seed.notices),
    Complaint.insertMany(seed.complaints),
  ]);
}

let seedPromise = null;

async function ensureSeeded() {
  if (mongoose.connection.readyState !== 1) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const userCount = await User.countDocuments();
    const studentCount = await Student.countDocuments();
    if (userCount === 0 && studentCount === 0) {
      await seedAllCollections();
      console.log('Seeded SmartCampus initial demo data into MongoDB.');
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

async function getAcademicTermSetting() {
  const doc = await SystemSetting.findOne({ key: 'academicTerm' });
  return doc?.value || 'Odd Semester';
}

async function getRolloverHistoryMeta() {
  const snaps = await RolloverSnapshot.find().sort({ createdAt: -1 });
  return snaps.map((s) => {
    const plain = typeof s.toJSON === 'function' ? s.toJSON() : s;
    return {
      id: plain.id,
      createdAt: plain.createdAt,
      label: plain.label,
      mode: plain.mode,
      academicTermBefore: plain.academicTermBefore,
      academicTermAfter: plain.academicTermAfter,
      summary: plain.summary,
      snapshotCount: Array.isArray(plain.studentsSnapshot) ? plain.studentsSnapshot.length : 0,
    };
  });
}

async function getBootstrapPayload() {
  const [
    users,
    students,
    faculty,
    timetable,
    assignments,
    studyMaterials,
    buses,
    fees,
    notices,
    complaints,
    attendanceRecords,
    academicTerm,
    rolloverHistory,
  ] = await Promise.all([
    User.find(),
    Student.find(),
    Faculty.find(),
    TimetableSlot.find(),
    Assignment.find(),
    StudyMaterial.find(),
    BusRoute.find(),
    FeeRecord.find(),
    Notice.find(),
    Complaint.find(),
    AttendanceRecord.find(),
    getAcademicTermSetting(),
    getRolloverHistoryMeta(),
  ]);

  return {
    users,
    students,
    faculty,
    timetable,
    assignments,
    studyMaterials,
    buses,
    fees,
    notices,
    complaints,
    attendanceRecords,
    academicTerm,
    rolloverHistory,
  };
}

// ---------------- HELPERS & MIDDLEWARE ----------------

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateId(prefix) {
  return `${prefix}-${String(Date.now()).slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
}

function requireDb(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      ok: false,
      dbConnected: false,
      message: 'MongoDB is not connected.',
    });
  }
  return next();
}

// ---------------- ACADEMIC QUERY, SORT & ROLE-SCOPING HELPERS ----------------

const PRIMARY_COURSE_BY_DEPT = {
  'Computer Science': 'B.Tech Computer Science',
  'Information Technology': 'B.Tech Information Technology',
  'Electronics & Comm.': 'B.Tech Electronics & Comm.',
  'Mechanical Engineering': 'B.Tech Mechanical Engineering',
  'Civil Engineering': 'B.Tech Civil Engineering',
};

function inferDepartment(value = '') {
  const v = String(value || '').trim().toLowerCase();
  if (!v) return null;
  if (v === 'admin' || v.includes('administration')) return 'Administration';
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

function departmentsMatch(a, b) {
  if (!a || !b) return false;
  const na = inferDepartment(a) || String(a).trim().toLowerCase();
  const nb = inferDepartment(b) || String(b).trim().toLowerCase();
  return na === nb;
}

function inferCourse(courseStr = '', deptStr = '', rollStr = '') {
  const s = String(courseStr || '').toLowerCase();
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

  return inferredDept ? PRIMARY_COURSE_BY_DEPT[inferredDept] || null : null;
}

function inferSemester(record) {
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

function parseSlotStartMinutes(timeStr = '') {
  const m = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return 0;
  let hours = Number(m[1]);
  const mins = Number(m[2]);
  const meridiem = (m[3] || '').toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

const MAX_SEMESTER_BY_COURSE = {
  'B.Tech Computer Science': 8,
  'B.Tech Information Technology': 8,
  'B.Tech Electronics & Comm.': 8,
  'B.Tech Electrical Engineering': 8,
  'B.Tech Mechanical Engineering': 8,
  'B.Tech Mechatronics': 8,
  'B.Tech Civil Engineering': 8,
  'M.Tech AI & Machine Learning': 4,
  'M.Tech Embedded Systems': 4,
  'M.Tech CAD/CAM & Robotics': 4,
  'M.Tech Structural Engineering': 4,
  BCA: 6,
  MCA: 6,
  'B.Sc Data Science': 6,
  'Diploma Civil Engineering': 6,
};

function getMaxSemesterForCourse(course = '') {
  if (MAX_SEMESTER_BY_COURSE[course]) return MAX_SEMESTER_BY_COURSE[course];
  const lower = String(course || '').toLowerCase();
  if (lower.includes('m.tech')) return 4;
  if (lower.includes('bca') || lower.includes('mca') || lower.includes('b.sc') || lower.includes('diploma')) return 6;
  return 8;
}

function parseSingleTimeMinutes(part = '', fallbackMeridiem = '') {
  const m = String(part).trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let hours = Number(m[1]);
  const mins = Number(m[2]);
  const meridiem = (m[3] || fallbackMeridiem || '').toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

function parseTimeRangeMinutes(timeStr = '') {
  const raw = String(timeStr || '').trim();
  if (!raw) return null;
  const parts = raw.split(/\s*(?:-|–|—|\bto\b)\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    const startMatch = parts[0].match(/(AM|PM)/i);
    const endMatch = parts[1].match(/(AM|PM)/i);
    const start = parseSingleTimeMinutes(parts[0], endMatch ? endMatch[1] : '');
    let end = parseSingleTimeMinutes(parts[1], startMatch ? startMatch[1] : '');
    if (start !== null && end !== null) {
      if (end <= start && !endMatch && end + 12 * 60 > start) {
        end += 12 * 60;
      }
      if (end > start) return { start, end };
    }
  }
  const singleStart = parseSingleTimeMinutes(raw);
  if (singleStart !== null) {
    return { start: singleStart, end: singleStart + 60 };
  }
  return null;
}

function normalizeBatchValue(batch = '', section = '') {
  const b = String(batch || '').trim().toLowerCase();
  const s = String(section || '').trim().toLowerCase();
  if (b === 'all' || b === 'all batches') return '';
  if (b.includes('batch a') || b === 'odd' || b === 'a') return 'odd';
  if (b.includes('batch b') || b === 'even' || b === 'b') return 'even';
  return b || s || '';
}

function detectTimetableConflicts(candidate, existingSlots = [], excludeId = null) {
  if (!candidate || !candidate.day || !candidate.time) return [];
  const candDay = String(candidate.day).trim().toLowerCase();
  const candRange = parseTimeRangeMinutes(candidate.time);
  if (!candRange) return [];

  const candFaculty = String(candidate.faculty || '').trim().toLowerCase();
  const candFacultyId = String(candidate.facultyId || '').trim();
  const candRoom = String(candidate.room || '').trim().toLowerCase();
  const candDept = inferDepartment(candidate.department || '') || String(candidate.department || '').trim().toLowerCase();
  const candCourse = inferCourse(candidate.targetCourse || '', candidate.department || '', candidate.code || '') || String(candidate.targetCourse || '').trim().toLowerCase();
  const candSem = inferSemester(candidate);
  const candBatch = normalizeBatchValue(candidate.batch, candidate.section);

  const conflicts = [];

  for (const slot of existingSlots) {
    if (!slot || (excludeId && slot.id === excludeId)) continue;
    if (String(slot.day || '').trim().toLowerCase() !== candDay) continue;
    const slotRange = parseTimeRangeMinutes(slot.time);
    if (!slotRange) continue;

    const overlaps = candRange.start < slotRange.end && slotRange.start < candRange.end;
    if (!overlaps) continue;

    const reasons = [];

    const slotFaculty = String(slot.faculty || '').trim().toLowerCase();
    const slotFacultyId = String(slot.facultyId || '').trim();
    if ((candFacultyId && slotFacultyId && candFacultyId === slotFacultyId) || (candFaculty && slotFaculty && candFaculty === slotFaculty)) {
      reasons.push({
        type: 'Faculty',
        detail: `${slot.faculty || candFaculty} is already scheduled (${slot.code} · ${slot.subject})`,
      });
    }

    const slotRoom = String(slot.room || '').trim().toLowerCase();
    if (candRoom && slotRoom && candRoom === slotRoom) {
      reasons.push({
        type: 'Room/Lab',
        detail: `Room ${slot.room} is already occupied (${slot.code} · ${slot.subject})`,
      });
    }

    const slotDept = inferDepartment(slot.department || '') || String(slot.department || '').trim().toLowerCase();
    const slotCourse = inferCourse(slot.targetCourse || '', slot.department || '', slot.code || '') || String(slot.targetCourse || '').trim().toLowerCase();
    const slotSem = inferSemester(slot);
    const slotBatch = normalizeBatchValue(slot.batch, slot.section);

    const sameDept = candDept && slotDept && candDept === slotDept;
    const sameCourse = candCourse && slotCourse && String(candCourse).toLowerCase() === String(slotCourse).toLowerCase();
    const sameSem = candSem && slotSem && candSem === slotSem;
    const sameBatch = !candBatch || !slotBatch || candBatch === slotBatch;

    if (sameDept && sameCourse && sameSem && sameBatch) {
      reasons.push({
        type: 'Class/Course/Sem/Batch',
        detail: `${slot.targetCourse || slot.department} Sem ${slotSem}${slot.batch ? ` (${slot.batch})` : ''} already has ${slot.code} (${slot.subject})`,
      });
    }

    if (reasons.length > 0) {
      conflicts.push({
        slotId: slot.id,
        code: slot.code,
        subject: slot.subject,
        day: slot.day,
        time: slot.time,
        room: slot.room,
        faculty: slot.faculty,
        reasons,
      });
    }
  }

  return conflicts;
}

function computeLetterGrade(marks, maxMarks = 25) {
  if (marks === null || marks === undefined || marks === '') return '';
  const max = Number(maxMarks) || 25;
  const pct = max > 0 ? (Number(marks) / max) * 100 : 0;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

function hasCredentialSwap(user) {
  if (!user) return false;
  return Boolean(
    (user.instituteEmail && String(user.instituteEmail).trim()) ||
      (user.enrollmentNumber && String(user.enrollmentNumber).trim())
  );
}

function computeAvgAttendance(student) {
  const tracked = (student?.attendance || []).filter((a) => (a.total || 0) > 0);
  if (tracked.length > 0) {
    return Math.round(tracked.reduce((sum, a) => sum + (a.percentage || 0), 0) / tracked.length);
  }
  return student?.attendance?.length ? 100 : 0;
}

function sortPlainItems(items, sortBy, sortDir = 'asc') {
  if (!sortBy || !Array.isArray(items)) return items || [];
  const dir = String(sortDir || 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';

  const extractValue = (item) => {
    if (sortBy === 'course') {
      return (
        inferCourse(
          item.course || item.courseSemester || item.targetCourse || '',
          item.department || '',
          item.roll || item.subjectCode || item.code || ''
        ) || ''
      );
    }
    if (sortBy === 'semester') return inferSemester(item);
    if (sortBy === 'subjectsCount') {
      return (item.assignedSubjects?.length || item.subjects?.length || 0);
    }
    if (sortBy === 'submissionsCount') {
      return (item.submissions?.length || 0);
    }
    if (sortBy === 'avgAttendance' || sortBy === 'attendance') {
      return computeAvgAttendance(item);
    }
    if (sortBy === 'time') return parseSlotStartMinutes(item.time);
    return item?.[sortBy];
  };

  return [...items].sort((a, b) => {
    const va = extractValue(a);
    const vb = extractValue(b);

    const aEmpty = va === null || va === undefined || va === '';
    const bEmpty = vb === null || vb === undefined || vb === '';
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;

    if (typeof va === 'number' && typeof vb === 'number') {
      return dir === 'asc' ? va - vb : vb - va;
    }
    const cmp = String(va).toLowerCase().localeCompare(String(vb).toLowerCase(), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
    return dir === 'asc' ? cmp : -cmp;
  });
}

async function resolveRoleScope(req) {
  const role = String(req.query?.role || req.headers['x-campus-role'] || '')
    .trim()
    .toLowerCase();

  if (!role || !['admin', 'faculty', 'student'].includes(role)) {
    return { role: '' };
  }

  const userId = String(req.query?.userId || req.headers['x-campus-user-id'] || '').trim();
  const studentIdParam = String(req.query?.studentId || '').trim();
  const facultyIdParam = String(req.query?.facultyId || '').trim();
  const userDeptHeader = String(
    req.query?.userDepartment || req.headers['x-campus-department'] || ''
  ).trim();

  if (role === 'admin') {
    return { role: 'admin', userId };
  }

  if (role === 'student') {
    const lookupId = studentIdParam || userId;
    let studentDoc = null;
    let userDoc = null;
    if (lookupId) {
      [studentDoc, userDoc] = await Promise.all([
        Student.findOne({ id: lookupId }),
        User.findOne({ id: lookupId }),
      ]);
      if (!studentDoc && userDoc?.linkedStudentId) {
        studentDoc = await Student.findOne({ id: userDoc.linkedStudentId });
      }
      if (!studentDoc && userDoc?.email) {
        studentDoc = await Student.findOne({ email: userDoc.email.toLowerCase() });
      }
    }
    const resolvedDept = studentDoc?.department || userDoc?.department || userDeptHeader || '';
    const enrolledCodes = new Set(
      (studentDoc?.attendance || []).map((a) => String(a.code || '').toUpperCase()).filter(Boolean)
    );
    return {
      role: 'student',
      userId,
      studentId: studentDoc?.id || studentIdParam || userDoc?.linkedStudentId || '',
      studentRoll: studentDoc?.roll || '',
      studentName: studentDoc?.name || userDoc?.name || '',
      department: resolvedDept,
      enrolledCodes,
    };
  }

  // Faculty role
  const lookupId = facultyIdParam || userId;
  let facultyDoc = null;
  let userDoc = null;
  if (lookupId) {
    [facultyDoc, userDoc] = await Promise.all([
      Faculty.findOne({ id: lookupId }),
      User.findOne({ id: lookupId }),
    ]);
    if (!facultyDoc && userDoc?.linkedFacultyId) {
      facultyDoc = await Faculty.findOne({ id: userDoc.linkedFacultyId });
    }
    if (!facultyDoc && userDoc?.email) {
      facultyDoc = await Faculty.findOne({ email: userDoc.email.toLowerCase() });
    }
  }

  const depts = new Set();
  if (facultyDoc?.department) depts.add(facultyDoc.department);
  else if (userDoc?.department) depts.add(userDoc.department);
  else if (userDeptHeader) depts.add(userDeptHeader);
  (facultyDoc?.assignedSubjects || []).forEach((s) => {
    if (s.targetDepartment) depts.add(s.targetDepartment);
  });

  const subjectCodes = new Set(
    (facultyDoc?.assignedSubjects || [])
      .map((s) => String(s.subjectCode || '').toUpperCase())
      .filter(Boolean)
  );
  const subjectNames = new Set([
    ...(facultyDoc?.subjects || []).map((s) => String(s || '').toLowerCase()),
    ...(facultyDoc?.assignedSubjects || []).map((s) => String(s.subjectName || '').toLowerCase()),
  ].filter(Boolean));

  const departmentList = Array.from(depts);
  let deptStudentRolls = new Set();
  let deptStudentNames = new Set();
  if (departmentList.length > 0) {
    const allStudents = await Student.find();
    allStudents.forEach((st) => {
      if (departmentList.some((d) => departmentsMatch(st.department, d))) {
        if (st.roll) deptStudentRolls.add(String(st.roll).toLowerCase());
        if (st.name) deptStudentNames.add(String(st.name).toLowerCase());
      }
    });
  }

  return {
    role: 'faculty',
    userId,
    facultyId: facultyDoc?.id || facultyIdParam || userDoc?.linkedFacultyId || '',
    facultyName: facultyDoc?.name || userDoc?.name || '',
    departments: departmentList,
    subjectCodes,
    subjectNames,
    deptStudentRolls,
    deptStudentNames,
  };
}

function applyRoleScoping(resourceKey, plainItems, scope) {
  if (!scope || !scope.role || scope.role === 'admin') {
    return plainItems;
  }

  if (scope.role === 'student') {
    switch (resourceKey) {
      case 'students':
        return scope.studentId
          ? plainItems.filter((s) => s.id === scope.studentId)
          : [];
      case 'faculty':
        return [];
      case 'fees':
        return scope.studentId
          ? plainItems.filter((f) => f.studentId === scope.studentId)
          : [];
      case 'complaints': {
        const roll = String(scope.studentRoll || '').toLowerCase();
        const name = String(scope.studentName || '').toLowerCase();
        if (!roll && !name && !scope.userId) return [];
        return plainItems.filter(
          (c) =>
            (roll && String(c.roll || '').toLowerCase() === roll) ||
            (name && String(c.studentName || '').toLowerCase() === name) ||
            (scope.userId && c.submittedById === scope.userId)
        );
      }
      case 'timetable':
        return scope.department
          ? plainItems.filter((s) => !s.department || departmentsMatch(s.department, scope.department))
          : [];
      case 'assignments':
        return plainItems.filter((a) => {
          const code = String(a.subjectCode || a.code || '').toUpperCase();
          return (
            (scope.department && departmentsMatch(a.department, scope.department)) ||
            (code && scope.enrolledCodes.has(code))
          );
        });
      case 'study-materials':
        return scope.department
          ? plainItems.filter((m) => !m.department || departmentsMatch(m.department, scope.department))
          : [];
      default:
        return plainItems;
    }
  }

  if (scope.role === 'faculty') {
    switch (resourceKey) {
      case 'students':
        if (!scope.departments.length) return [];
        return plainItems.filter((st) =>
          scope.departments.some((d) => departmentsMatch(st.department, d))
        );
      case 'faculty':
      case 'fees':
      case 'buses':
        return [];
      case 'complaints':
        return plainItems.filter(
          (t) =>
            scope.deptStudentRolls.has(String(t.roll || '').toLowerCase()) ||
            scope.deptStudentNames.has(String(t.studentName || '').toLowerCase()) ||
            (scope.userId && t.submittedById === scope.userId)
        );
      case 'timetable':
        return plainItems.filter(
          (slot) =>
            (scope.facultyId && slot.facultyId === scope.facultyId) ||
            (scope.facultyName && slot.faculty === scope.facultyName) ||
            scope.departments.some((d) => departmentsMatch(slot.department, d))
        );
      case 'assignments':
        return plainItems.filter((item) => {
          const code = String(item.subjectCode || item.code || '').toUpperCase();
          const subj = String(item.subject || '').toLowerCase();
          return (
            scope.subjectCodes.has(code) ||
            scope.subjectNames.has(subj) ||
            (scope.userId && item.createdById === scope.userId) ||
            (scope.facultyName &&
              (item.createdBy === scope.facultyName || item.faculty === scope.facultyName))
          );
        });
      case 'study-materials':
        return plainItems.filter((m) => {
          const code = String(m.code || '').toUpperCase();
          const subj = String(m.subject || '').toLowerCase();
          return (
            scope.subjectCodes.has(code) ||
            scope.subjectNames.has(subj) ||
            scope.departments.some((d) => departmentsMatch(m.department, d)) ||
            (scope.userId && m.uploadedById === scope.userId) ||
            (scope.facultyName && m.uploadedBy === scope.facultyName)
          );
        });
      default:
        return plainItems;
    }
  }

  return plainItems;
}

function getSearchableText(resourceKey, item) {
  switch (resourceKey) {
    case 'students':
      return [item.id, item.name, item.roll, item.email, item.department, item.courseSemester]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'faculty':
      return [item.id, item.name, item.department, item.designation, ...(item.subjects || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'timetable':
      return [item.code, item.subject, item.faculty, item.room, item.department, item.day, item.targetCourse]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'assignments':
      return [item.title, item.subject, item.code, item.subjectCode, item.department, item.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'study-materials':
      return [item.unit, item.subject, item.code, item.department, item.category, item.content, item.fileName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'buses':
      return [item.routeNo, item.busNumber, item.driverName, ...(item.stops || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'fees':
      return [item.id, item.studentId, item.title, item.category, item.receiptNo, item.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'notices':
      return [item.title, item.description, item.author, item.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    case 'complaints':
      return [item.id, item.studentName, item.roll, item.category, item.subject, item.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    default:
      return JSON.stringify(item).toLowerCase();
  }
}

function applyCollectionQuery(resourceKey, docs, query = {}, scope = { role: '' }) {
  const plain = docs.map((d) => (typeof d.toJSON === 'function' ? d.toJSON() : d));
  let result = applyRoleScoping(resourceKey, plain, scope);

  const deptParam = String(query.department || '').trim();
  const courseParam = String(query.course || '').trim();
  const semParam = String(query.semester || '').trim();
  const statusParam = String(query.status || '').trim();
  const categoryParam = String(query.category || '').trim();
  const dayParam = String(query.day || '').trim();
  const studentIdParam = String(query.studentId || '').trim();
  const searchParam = String(query.search || '').trim().toLowerCase();
  const sortBy = String(query.sortBy || '').trim();
  const sortDir = String(query.sortDir || 'asc').trim();

  if (deptParam && deptParam.toLowerCase() !== 'all') {
    const deptFilters = deptParam.split(',').map((d) => d.trim()).filter(Boolean);
    result = result.filter((item) =>
      deptFilters.some((d) => departmentsMatch(item.department, d))
    );
  }

  if (courseParam && courseParam.toLowerCase() !== 'all') {
    const courseLower = courseParam.toLowerCase();
    result = result.filter((item) => {
      if (resourceKey === 'faculty') {
        const assigned = item.assignedSubjects || [];
        return assigned.some((asg) => {
          const inferred = inferCourse(
            asg.targetCourse || '',
            asg.targetDepartment || item.department
          );
          return (
            (inferred && inferred.toLowerCase() === courseLower) ||
            String(asg.targetCourse || '').toLowerCase().includes(courseLower)
          );
        });
      }
      const inferred = inferCourse(
        item.course || item.courseSemester || item.targetCourse || '',
        item.department || '',
        item.roll || item.subjectCode || item.code || ''
      );
      return (
        (inferred && inferred.toLowerCase() === courseLower) ||
        String(item.courseSemester || item.targetCourse || '')
          .toLowerCase()
          .includes(courseLower)
      );
    });
  }

  if (semParam && semParam.toLowerCase() !== 'all') {
    const targetSem = Number(semParam);
    if (!Number.isNaN(targetSem)) {
      result = result.filter((item) => {
        if (resourceKey === 'faculty') {
          const assigned = item.assignedSubjects || [];
          return assigned.some(
            (asg) =>
              inferSemester({ targetCourse: asg.targetCourse, code: asg.subjectCode }) === targetSem
          );
        }
        const sem = inferSemester(item);
        return sem === targetSem;
      });
    }
  }

  if (statusParam && statusParam.toLowerCase() !== 'all') {
    const stLower = statusParam.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.status || item.feeStatus || '').toLowerCase() === stLower
    );
  }

  if (categoryParam && categoryParam.toLowerCase() !== 'all') {
    const catLower = categoryParam.toLowerCase();
    result = result.filter(
      (item) => String(item.category || item.type || '').toLowerCase() === catLower
    );
  }

  if (dayParam && dayParam.toLowerCase() !== 'all') {
    const dayLower = dayParam.toLowerCase();
    result = result.filter((item) => String(item.day || '').toLowerCase() === dayLower);
  }

  if (studentIdParam && resourceKey === 'fees') {
    result = result.filter((item) => item.studentId === studentIdParam);
  }

  if (searchParam) {
    result = result.filter((item) =>
      getSearchableText(resourceKey, item).includes(searchParam)
    );
  }

  if (sortBy) {
    result = sortPlainItems(result, sortBy, sortDir);
  }

  return result;
}

// ---------------- HEALTH & BOOTSTRAP ROUTES ----------------

app.get('/api/health', (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    ok: dbConnected,
    status: dbConnected ? 'ok' : 'degraded',
    dbConnected,
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/bootstrap', requireDb, async (req, res) => {
  try {
    await ensureSeeded();
    const payload = await getBootstrapPayload();
    const scope = await resolveRoleScope(req);
    const hasFilters = Boolean(
      req.query?.department ||
        req.query?.course ||
        req.query?.semester ||
        req.query?.search ||
        req.query?.sortBy
    );

    if (!scope.role && !hasFilters) {
      return res.json({ ok: true, data: payload });
    }

    const q = req.query || {};
    const scopedUsers =
      !scope.role || scope.role === 'admin'
        ? payload.users
        : payload.users.filter((u) => u.id === scope.userId);

    return res.json({
      ok: true,
      data: {
        users: scopedUsers,
        students: applyCollectionQuery('students', payload.students, q, scope),
        faculty: applyCollectionQuery('faculty', payload.faculty, q, scope),
        timetable: applyCollectionQuery('timetable', payload.timetable, q, scope),
        assignments: applyCollectionQuery('assignments', payload.assignments, q, scope),
        studyMaterials: applyCollectionQuery('study-materials', payload.studyMaterials, q, scope),
        buses: applyCollectionQuery('buses', payload.buses, q, scope),
        fees: applyCollectionQuery('fees', payload.fees, q, scope),
        notices: applyCollectionQuery('notices', payload.notices, q, scope),
        complaints: applyCollectionQuery('complaints', payload.complaints, q, scope),
        attendanceRecords: payload.attendanceRecords,
        academicTerm: payload.academicTerm,
        rolloverHistory: payload.rolloverHistory,
      },
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to load campus data.' });
  }
});

app.post('/api/reset-demo', requireDb, async (_req, res) => {
  try {
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Faculty.deleteMany({}),
      TimetableSlot.deleteMany({}),
      Assignment.deleteMany({}),
      StudyMaterial.deleteMany({}),
      BusRoute.deleteMany({}),
      FeeRecord.deleteMany({}),
      Notice.deleteMany({}),
      Complaint.deleteMany({}),
      AttendanceRecord.deleteMany({}),
      RolloverSnapshot.deleteMany({}),
      SystemSetting.deleteMany({}),
    ]);
    await seedAllCollections();
    const payload = await getBootstrapPayload();
    res.json({ ok: true, data: payload });
  } catch (err) {
    console.error('Reset demo error:', err);
    res.status(500).json({ ok: false, message: 'Failed to reset demo data.' });
  }
});

// ---------------- AUTH & USER APPROVAL ROUTES ----------------

app.post('/api/auth/login', requireDb, async (req, res) => {
  try {
    const loginId = (req.body?.loginId || '').trim();
    const password = req.body?.password || '';

    if (!loginId || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Please enter both your User ID/Email and Password.',
      });
    }

    const needle = loginId.toLowerCase();
    const candidates = await User.find({
      $or: [
        { instituteEmail: needle },
        { enrollmentNumber: new RegExp(`^${escapeRegex(loginId)}$`, 'i') },
        { email: needle },
        { personalEmail: needle },
        { id: new RegExp(`^${escapeRegex(loginId)}$`, 'i') },
      ],
    });

    const matched = candidates.find((u) => u.password === password);

    if (!matched) {
      return res.status(401).json({
        ok: false,
        message: 'Invalid ID/Email or Password.',
      });
    }

    if (matched.status === 'Pending') {
      return res.status(403).json({
        ok: false,
        message:
          'Your account is awaiting Main Admin approval. Please contact the administrator.',
      });
    }

    if (matched.status === 'Rejected') {
      return res.status(403).json({
        ok: false,
        message: 'Your registration request was declined by the Main Admin.',
      });
    }

    // Post-approval credential swap enforcement:
    // Once instituteEmail and/or enrollmentNumber are set, personal-email login is disabled.
    if (hasCredentialSwap(matched)) {
      const instEmail = String(matched.instituteEmail || '').trim().toLowerCase();
      const enrollNo = String(matched.enrollmentNumber || '').trim().toLowerCase();
      const personalEmail = String(matched.personalEmail || '').trim().toLowerCase();
      const matchesSwappedCred =
        (instEmail && needle === instEmail) ||
        (enrollNo && needle === enrollNo) ||
        needle === matched.id.toLowerCase();

      if (!matchesSwappedCred || (personalEmail && needle === personalEmail && needle !== instEmail)) {
        return res.status(403).json({
          ok: false,
          code: 'PERSONAL_EMAIL_DISABLED',
          message:
            'Personal email login is disabled for this account. Please sign in using your assigned Institute Email or Enrollment Number.',
        });
      }
    }

    return res.json({ ok: true, user: matched.toJSON() });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ ok: false, message: 'Server error during sign in.' });
  }
});

app.post('/api/auth/register', requireDb, async (req, res) => {
  try {
    const trimmedName = (req.body?.name || '').trim();
    const trimmedEmail = (req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password || '';
    const trimmedDept = (req.body?.department || 'Computer Science').trim();
    const normalizedRole = req.body?.role === 'Faculty' ? 'Faculty' : 'Student';

    if (!trimmedName || !trimmedEmail || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Please fill in all required registration fields.',
      });
    }

    const existing = await User.findOne({
      $or: [
        { email: trimmedEmail },
        { personalEmail: trimmedEmail },
        { instituteEmail: trimmedEmail },
        { id: new RegExp(`^${escapeRegex(trimmedEmail)}$`, 'i') },
      ],
    });

    if (existing) {
      return res.status(409).json({
        ok: false,
        message: 'An account with this Email / ID already exists.',
      });
    }

    const prefix = normalizedRole === 'Faculty' ? 'FAC' : 'STU';
    let newId = `${prefix}-${String(Date.now()).slice(-3)}`;
    if (await User.exists({ id: newId })) {
      newId = generateId(prefix);
    }

    const newUser = await User.create({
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
    });

    return res.status(201).json({
      ok: true,
      user: newUser.toJSON(),
      message:
        'Registration submitted! An administrator (admin@campus.edu) must approve your account before you can sign in.',
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ ok: false, message: 'Server error during registration.' });
  }
});

app.post('/api/auth/users/:id/approve', requireDb, async (req, res) => {
  try {
    const targetUser = await User.findOne({ id: req.params.id });
    if (!targetUser) {
      return res.status(404).json({ ok: false, message: 'User not found.' });
    }

    const body = req.body || {};
    const dept = (body.department || targetUser.department || 'Computer Science').trim();
    targetUser.department = dept;

    // Preserve personalEmail if not already captured
    if (!targetUser.personalEmail && targetUser.email) {
      targetUser.personalEmail = targetUser.email.toLowerCase();
    }

    const reqInstituteEmail = String(body.instituteEmail || '').trim().toLowerCase();
    const reqEnrollmentNumber = String(body.enrollmentNumber || '').trim();

    if (reqInstituteEmail) {
      const collision = await User.findOne({
        id: { $ne: targetUser.id },
        $or: [{ instituteEmail: reqInstituteEmail }, { email: reqInstituteEmail }],
      });
      if (collision) {
        return res.status(409).json({
          ok: false,
          message: `Institute email "${reqInstituteEmail}" is already assigned to another account.`,
        });
      }
      targetUser.instituteEmail = reqInstituteEmail;
      targetUser.email = reqInstituteEmail;
    }

    if (reqEnrollmentNumber) {
      const enrollCollision = await User.findOne({
        id: { $ne: targetUser.id },
        enrollmentNumber: new RegExp(`^${escapeRegex(reqEnrollmentNumber)}$`, 'i'),
      });
      if (enrollCollision) {
        return res.status(409).json({
          ok: false,
          message: `Enrollment number "${reqEnrollmentNumber}" is already assigned to another account.`,
        });
      }
      targetUser.enrollmentNumber = reqEnrollmentNumber;
    }

    let createdStudent = null;
    let createdFaculty = null;
    const createdTimetableSlots = [];
    const createdFees = [];

    if (targetUser.role === 'Student') {
      let linkedStudentId = targetUser.linkedStudentId || targetUser.id;
      const courseSemester = (body.courseSemester || `B.Tech ${getDeptCodePrefix(dept)} - Sem 5`).trim();
      const semester = parseSemesterNumber(courseSemester, 5);
      const course = (body.course || inferCourse(courseSemester, dept) || `B.Tech ${getDeptCodePrefix(dept)}`).trim();
      const batch = body.batch || (semester % 2 === 1 ? 'odd' : 'even');
      const totalFee = Math.max(0, Number(body.totalFee ?? 68500) || 0);
      const rawPaid = Math.max(0, Number(body.paidAmount ?? 0) || 0);
      const paidAmount = Math.min(totalFee, rawPaid);
      const feeStatus =
        body.feeStatus && ['Paid', 'Partial', 'Pending'].includes(body.feeStatus)
          ? body.feeStatus
          : paidAmount >= totalFee && totalFee > 0
          ? 'Paid'
          : paidAmount > 0
          ? 'Partial'
          : 'Pending';

      const studentCount = await Student.countDocuments();
      const defaultRoll = `${getDeptCodePrefix(dept)}2026${String(studentCount + 11).padStart(2, '0')}`;
      const roll = (reqEnrollmentNumber || body.roll || defaultRoll).trim();

      const existingStudent = await Student.findOne({
        $or: [
          { id: linkedStudentId },
          ...(targetUser.personalEmail ? [{ email: targetUser.personalEmail.toLowerCase() }] : []),
          { email: targetUser.email.toLowerCase() },
        ],
      });

      const deptAttendance = await buildDepartmentAttendance(dept);

      if (!existingStudent) {
        createdStudent = await Student.create({
          id: linkedStudentId,
          name: targetUser.name,
          roll,
          enrollmentNumber: reqEnrollmentNumber || '',
          department: dept,
          course,
          courseSemester,
          semester,
          batch,
          section: 'A',
          status: 'Active',
          email: targetUser.instituteEmail || targetUser.email,
          personalEmail: targetUser.personalEmail || targetUser.email,
          instituteEmail: targetUser.instituteEmail || '',
          phone: '+91 98000 00000',
          cgpa: 8.2,
          mentor: 'Department Faculty Advisor',
          hostel: 'Day Scholar',
          totalFee,
          paidAmount,
          feeStatus,
          attendance: deptAttendance,
        });
      } else {
        linkedStudentId = existingStudent.id;
        existingStudent.department = dept;
        existingStudent.course = course;
        existingStudent.courseSemester = courseSemester;
        existingStudent.semester = semester;
        existingStudent.batch = batch;
        existingStudent.roll = roll || existingStudent.roll;
        if (reqEnrollmentNumber) existingStudent.enrollmentNumber = reqEnrollmentNumber;
        if (targetUser.instituteEmail) {
          existingStudent.instituteEmail = targetUser.instituteEmail;
          existingStudent.email = targetUser.instituteEmail;
        }
        existingStudent.personalEmail = targetUser.personalEmail || existingStudent.personalEmail || existingStudent.email;
        existingStudent.totalFee = totalFee;
        existingStudent.paidAmount = paidAmount;
        existingStudent.feeStatus = feeStatus;
        if (!existingStudent.attendance || existingStudent.attendance.length === 0) {
          existingStudent.attendance = deptAttendance;
        }
        await existingStudent.save();
        createdStudent = existingStudent;
      }

      targetUser.linkedStudentId = linkedStudentId;

      const existingFeeCount = await FeeRecord.countDocuments({ studentId: linkedStudentId });
      if (existingFeeCount === 0 && totalFee > 0) {
        const today = new Date().toISOString().slice(0, 10);
        const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

        if (feeStatus === 'Paid' || paidAmount >= totalFee) {
          const paidRec = await FeeRecord.create({
            id: generateId('FEE'),
            studentId: linkedStudentId,
            title: `${courseSemester} — Semester Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate: today,
            paidDate: today,
            status: 'Paid',
            receiptNo: `RCPT-${Math.floor(10000 + Math.random() * 89999)}`,
          });
          createdFees.push(paidRec.toJSON());
        } else if (paidAmount > 0) {
          const paidPart = await FeeRecord.create({
            id: generateId('FEE'),
            studentId: linkedStudentId,
            title: `${courseSemester} — Paid Installment`,
            category: 'Academic',
            amount: paidAmount,
            dueDate: today,
            paidDate: today,
            status: 'Paid',
            receiptNo: `RCPT-${Math.floor(10000 + Math.random() * 89999)}`,
          });
          const pendingPart = await FeeRecord.create({
            id: generateId('FEE'),
            studentId: linkedStudentId,
            title: `${courseSemester} — Remaining Fee Balance`,
            category: 'Academic',
            amount: totalFee - paidAmount,
            dueDate,
            paidDate: null,
            status: 'Pending',
            receiptNo: null,
          });
          createdFees.push(paidPart.toJSON(), pendingPart.toJSON());
        } else {
          const pendingRec = await FeeRecord.create({
            id: generateId('FEE'),
            studentId: linkedStudentId,
            title: `${courseSemester} — Semester Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate,
            paidDate: null,
            status: 'Pending',
            receiptNo: null,
          });
          createdFees.push(pendingRec.toJSON());
        }
      }
    }

    if (targetUser.role === 'Faculty') {
      let linkedFacultyId = targetUser.linkedFacultyId || targetUser.id;
      const designation = (body.designation || 'Assistant Professor').trim();
      const rawAssigned = Array.isArray(body.assignedSubjects) ? body.assignedSubjects : [];
      const assignedSubjects = rawAssigned
        .filter((s) => s && (s.subjectName || s.subjectCode))
        .map((s) => ({
          subjectName: String(s.subjectName || s.subjectCode).trim(),
          subjectCode: String(s.subjectCode || 'SUB101').trim().toUpperCase(),
          targetCourse: String(s.targetCourse || `B.Tech ${getDeptCodePrefix(dept)}`).trim(),
          targetDepartment: String(s.targetDepartment || dept).trim(),
          day: String(s.day || 'Monday').trim(),
          time: String(s.time || '10:00 AM - 11:00 AM').trim(),
          room: String(s.room || 'LH-301').trim(),
        }));

      const subjectNames = Array.from(
        new Set(assignedSubjects.map((s) => s.subjectName).filter(Boolean))
      );

      const existingFaculty = await Faculty.findOne({
        $or: [
          { id: linkedFacultyId },
          ...(targetUser.personalEmail ? [{ email: targetUser.personalEmail.toLowerCase() }] : []),
          { email: targetUser.email.toLowerCase() },
        ],
      });

      if (!existingFaculty) {
        createdFaculty = await Faculty.create({
          id: linkedFacultyId,
          name: targetUser.name,
          designation,
          department: dept,
          status: 'Active',
          subjects: subjectNames,
          assignedSubjects,
          officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
          cabin: `Academic Block - ${getDeptCodePrefix(dept)} Wing`,
          email: targetUser.instituteEmail || targetUser.email,
          personalEmail: targetUser.personalEmail || targetUser.email,
          instituteEmail: targetUser.instituteEmail || '',
          employeeId: reqEnrollmentNumber || '',
          phone: '+91 98000 00000',
          experienceYears: 3,
        });
      } else {
        linkedFacultyId = existingFaculty.id;
        existingFaculty.department = dept;
        existingFaculty.designation = designation;
        existingFaculty.assignedSubjects = assignedSubjects;
        existingFaculty.subjects = subjectNames;
        if (reqEnrollmentNumber) existingFaculty.employeeId = reqEnrollmentNumber;
        if (targetUser.instituteEmail) {
          existingFaculty.instituteEmail = targetUser.instituteEmail;
          existingFaculty.email = targetUser.instituteEmail;
        }
        existingFaculty.personalEmail = targetUser.personalEmail || existingFaculty.personalEmail || existingFaculty.email;
        await existingFaculty.save();
        createdFaculty = existingFaculty;
      }

      targetUser.linkedFacultyId = linkedFacultyId;

      // Auto-create TimetableSlots for each assigned subject
      for (const slotSpec of assignedSubjects) {
        const existingSlot = await TimetableSlot.findOne({
          day: slotSpec.day,
          time: slotSpec.time,
          code: slotSpec.subjectCode,
          facultyId: linkedFacultyId,
        });
        if (!existingSlot) {
          const inferredSem = inferSemester({
            targetCourse: slotSpec.targetCourse,
            code: slotSpec.subjectCode,
          });
          const newSlot = await TimetableSlot.create({
            id: generateId('TT'),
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
            type: 'Lecture',
          });
          createdTimetableSlots.push(newSlot.toJSON());
        }

        // Ensure students in targetDepartment have this subject in their attendance list
        const targetDept = slotSpec.targetDepartment || dept;
        const deptStudents = await Student.find({ department: targetDept });
        for (const st of deptStudents) {
          const hasSubject = (st.attendance || []).some((a) => a.code === slotSpec.subjectCode);
          if (!hasSubject) {
            st.attendance.push({
              code: slotSpec.subjectCode,
              subject: slotSpec.subjectName,
              attended: 0,
              total: 0,
              percentage: 100,
              weakUnit: null,
              faculty: targetUser.name,
            });
            await st.save();
          }
        }
      }
    }

    targetUser.status = 'Approved';
    await targetUser.save();

    const refreshedStudents = await Student.find();

    return res.json({
      ok: true,
      user: targetUser.toJSON(),
      student: createdStudent ? createdStudent.toJSON() : null,
      faculty: createdFaculty ? createdFaculty.toJSON() : null,
      timetableSlots: createdTimetableSlots,
      fees: createdFees,
      students: refreshedStudents,
    });
  } catch (err) {
    console.error('Approve user error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to approve user.' });
  }
});

app.patch('/api/auth/users/:id/credentials', requireDb, async (req, res) => {
  try {
    const targetUser = await User.findOne({ id: req.params.id });
    if (!targetUser) {
      return res.status(404).json({ ok: false, message: 'User not found.' });
    }
    if (targetUser.status !== 'Approved') {
      return res.status(400).json({
        ok: false,
        message: 'Credentials can only be swapped for Approved accounts.',
      });
    }

    const instituteEmail = String(req.body?.instituteEmail ?? '').trim().toLowerCase();
    const enrollmentNumber = String(req.body?.enrollmentNumber ?? '').trim();

    if (!targetUser.personalEmail) {
      targetUser.personalEmail = String(targetUser.email || '').toLowerCase();
    }

    if (instituteEmail) {
      const collision = await User.findOne({
        id: { $ne: targetUser.id },
        $or: [{ instituteEmail }, { email: instituteEmail }],
      });
      if (collision) {
        return res.status(409).json({
          ok: false,
          message: `Institute email "${instituteEmail}" is already in use by another user.`,
        });
      }
    }

    if (enrollmentNumber) {
      const enrollCollision = await User.findOne({
        id: { $ne: targetUser.id },
        enrollmentNumber: new RegExp(`^${escapeRegex(enrollmentNumber)}$`, 'i'),
      });
      if (enrollCollision) {
        return res.status(409).json({
          ok: false,
          message: `Enrollment number "${enrollmentNumber}" is already assigned to another user.`,
        });
      }
    }

    targetUser.instituteEmail = instituteEmail;
    targetUser.enrollmentNumber = enrollmentNumber;
    targetUser.email = instituteEmail || targetUser.personalEmail || targetUser.email;
    await targetUser.save();

    let updatedStudent = null;
    let updatedFaculty = null;

    if (targetUser.role === 'Student') {
      const student = await Student.findOne({
        $or: [
          { id: targetUser.linkedStudentId || targetUser.id },
          ...(targetUser.personalEmail ? [{ email: targetUser.personalEmail }] : []),
          ...(targetUser.personalEmail ? [{ personalEmail: targetUser.personalEmail }] : []),
        ],
      });
      if (student) {
        if (!student.personalEmail) student.personalEmail = targetUser.personalEmail || student.email;
        student.instituteEmail = instituteEmail;
        student.email = instituteEmail || student.personalEmail || student.email;
        if (enrollmentNumber) {
          student.enrollmentNumber = enrollmentNumber;
          student.roll = enrollmentNumber;
        } else {
          student.enrollmentNumber = '';
        }
        await student.save();
        updatedStudent = student.toJSON();
      }
    } else if (targetUser.role === 'Faculty') {
      const fac = await Faculty.findOne({
        $or: [
          { id: targetUser.linkedFacultyId || targetUser.id },
          ...(targetUser.personalEmail ? [{ email: targetUser.personalEmail }] : []),
          ...(targetUser.personalEmail ? [{ personalEmail: targetUser.personalEmail }] : []),
        ],
      });
      if (fac) {
        if (!fac.personalEmail) fac.personalEmail = targetUser.personalEmail || fac.email;
        fac.instituteEmail = instituteEmail;
        fac.email = instituteEmail || fac.personalEmail || fac.email;
        if (enrollmentNumber) fac.employeeId = enrollmentNumber;
        await fac.save();
        updatedFaculty = fac.toJSON();
      }
    }

    return res.json({
      ok: true,
      user: targetUser.toJSON(),
      student: updatedStudent,
      faculty: updatedFaculty,
      personalLoginDisabled: hasCredentialSwap(targetUser),
    });
  } catch (err) {
    console.error('Update user credentials error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to update credentials.' });
  }
});

app.post('/api/auth/users/:id/reject', requireDb, async (req, res) => {
  try {
    const updated = await User.findOneAndUpdate(
      { id: req.params.id },
      { status: 'Rejected' },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ ok: false, message: 'User not found.' });
    }
    return res.json({ ok: true, user: updated.toJSON() });
  } catch (err) {
    console.error('Reject user error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to reject user.' });
  }
});

// ---------------- ATTENDANCE ROUTES ----------------

app.get('/api/attendance', requireDb, async (req, res) => {
  try {
    const records = await AttendanceRecord.find();
    const scope = await resolveRoleScope(req);
    let items = records.map((r) => (typeof r.toJSON === 'function' ? r.toJSON() : r));

    const { subjectCode, search, sortBy, sortDir } = req.query || {};
    if (subjectCode && String(subjectCode).toLowerCase() !== 'all') {
      const codeUpper = String(subjectCode).trim().toUpperCase();
      items = items.filter((r) => String(r.subjectCode || '').toUpperCase() === codeUpper);
    }

    if (scope.role === 'student') {
      if (!scope.studentId) {
        items = [];
      } else {
        items = items
          .map((r) => ({
            ...r,
            entries: (r.entries || []).filter((e) => e.studentId === scope.studentId),
          }))
          .filter((r) => r.entries.length > 0);
      }
    } else if (scope.role === 'faculty') {
      items = items.filter(
        (r) =>
          scope.subjectCodes.has(String(r.subjectCode || '').toUpperCase()) ||
          scope.subjectNames.has(String(r.subjectName || '').toLowerCase()) ||
          (scope.facultyName && r.markedBy === scope.facultyName)
      );
    }

    if (search) {
      const s = String(search).trim().toLowerCase();
      items = items.filter((r) =>
        [r.subjectCode, r.subjectName, r.markedBy, r.date].filter(Boolean).join(' ').toLowerCase().includes(s)
      );
    }

    if (sortBy) {
      items = sortPlainItems(items, sortBy, sortDir);
    }

    res.json({ ok: true, items, total: items.length });
  } catch (err) {
    console.error('Get attendance error:', err);
    res.status(500).json({ ok: false, message: 'Failed to fetch attendance records.' });
  }
});

app.post('/api/attendance', requireDb, async (req, res) => {
  try {
    const payload = {
      ...req.body,
      id: req.body?.id || generateId('ATT'),
      date: req.body?.date || new Date().toISOString().slice(0, 10),
    };
    const created = await AttendanceRecord.create(payload);
    res.status(201).json({ ok: true, item: created });
  } catch (err) {
    console.error('Create attendance error:', err);
    res.status(500).json({ ok: false, message: 'Failed to create attendance record.' });
  }
});

app.post('/api/attendance/bulk', requireDb, async (req, res) => {
  try {
    const { subjectCode, subjectName = '', markedBy = '', recordsByStudentId = {} } = req.body || {};
    if (!subjectCode) {
      return res.status(400).json({ ok: false, message: 'subjectCode is required.' });
    }

    const students = await Student.find();
    const entries = [];

    for (const student of students) {
      const mark = recordsByStudentId[student.id];
      if (!mark) continue;
      entries.push({ studentId: student.id, status: mark });
      const existingIdx = (student.attendance || []).findIndex(
        (item) => item.code === subjectCode
      );
      if (existingIdx >= 0) {
        student.attendance = student.attendance.map((item) => {
          if (item.code !== subjectCode) return item;
          const nextTotal = item.total + 1;
          const nextAttended = mark === 'Present' ? item.attended + 1 : item.attended;
          const nextPercentage = Math.round((nextAttended / nextTotal) * 100);
          return {
            code: item.code,
            subject: item.subject,
            attended: nextAttended,
            total: nextTotal,
            percentage: nextPercentage,
            weakUnit: item.weakUnit,
            faculty: item.faculty,
          };
        });
      } else {
        student.attendance = [
          ...(student.attendance || []),
          {
            code: subjectCode,
            subject: subjectName || subjectCode,
            attended: mark === 'Present' ? 1 : 0,
            total: 1,
            percentage: mark === 'Present' ? 100 : 0,
            weakUnit: null,
            faculty: markedBy || '',
          },
        ];
      }
      await student.save();
    }

    const attendanceRecord = await AttendanceRecord.create({
      id: generateId('ATT'),
      date: new Date().toISOString().slice(0, 10),
      subjectCode,
      subjectName,
      markedBy,
      entries,
    });

    const refreshedStudents = await Student.find();
    return res.json({
      ok: true,
      students: refreshedStudents,
      attendanceRecord: attendanceRecord.toJSON(),
    });
  } catch (err) {
    console.error('Bulk attendance error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to mark bulk attendance.' });
  }
});

// ---------------- ASSIGNMENT SUBMISSION & GRADING ROUTES ----------------

app.post('/api/assignments/:id/submit', requireDb, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ id: req.params.id });
    if (!assignment) {
      return res.status(404).json({ ok: false, message: 'Assignment not found.' });
    }

    const {
      studentId,
      studentName,
      studentEmail = '',
      studentRoll = '',
      department = '',
      submissionNote = '',
      fileName = '',
      fileType = '',
      fileData = '',
    } = req.body || {};

    if (!studentId || !studentName) {
      return res.status(400).json({ ok: false, message: 'studentId and studentName are required.' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const submissions = Array.isArray(assignment.submissions) ? [...assignment.submissions] : [];
    const existingIdx = submissions.findIndex((s) => s.studentId === studentId);

    const defaultHardCopyStatus = assignment.hardCopyRequired
      ? 'Pending Hard Copy'
      : 'Not Required';

    const nextEntry = {
      studentId,
      studentName,
      studentEmail,
      studentRoll,
      department,
      submittedAt: today,
      submissionNote,
      fileName,
      fileType,
      fileData,
      status: 'Submitted',
      marks: null,
      grade: '',
      feedback: '',
      hardCopyStatus: defaultHardCopyStatus,
      hardCopyReceivedDate: '',
      hardCopyNotes: '',
    };

    if (existingIdx >= 0) {
      const prev = submissions[existingIdx];
      const prevPlain = prev.toObject?.() || prev;
      submissions[existingIdx] = {
        ...prevPlain,
        ...nextEntry,
        status: prevPlain.status === 'Graded' ? 'Graded' : 'Submitted',
        marks: prevPlain.status === 'Graded' ? prevPlain.marks : null,
        grade: prevPlain.status === 'Graded' ? prevPlain.grade || '' : '',
        feedback: prevPlain.status === 'Graded' ? prevPlain.feedback : '',
        hardCopyStatus: prevPlain.hardCopyStatus || defaultHardCopyStatus,
        hardCopyReceivedDate: prevPlain.hardCopyReceivedDate || '',
        hardCopyNotes: prevPlain.hardCopyNotes || '',
      };
    } else {
      submissions.push(nextEntry);
    }

    assignment.submissions = submissions;
    await assignment.save();
    return res.json({ ok: true, item: assignment.toJSON() });
  } catch (err) {
    console.error('Submit assignment error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to submit assignment.' });
  }
});

app.post('/api/assignments/:id/grade', requireDb, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ id: req.params.id });
    if (!assignment) {
      return res.status(404).json({ ok: false, message: 'Assignment not found.' });
    }

    const {
      studentId,
      studentName = 'Student',
      studentEmail = '',
      studentRoll = '',
      department = '',
      marks,
      grade,
      feedback = '',
      hardCopyStatus,
      hardCopyReceivedDate,
      hardCopyNotes,
      gradedBy = '',
    } = req.body || {};

    if (!studentId) {
      return res.status(400).json({ ok: false, message: 'studentId is required.' });
    }

    const VALID_HARD_COPY = ['Not Required', 'Pending Hard Copy', 'Submitted Hard Copy', 'Verified'];
    const maxMarks = Number(assignment.maxMarks) || 25;
    const hasMarksUpdate = marks !== undefined && marks !== null && marks !== '';
    const numericMarks = hasMarksUpdate
      ? Math.min(maxMarks, Math.max(0, Number(marks) || 0))
      : null;
    const resolvedGrade =
      grade !== undefined && String(grade).trim() !== ''
        ? String(grade).trim()
        : hasMarksUpdate
        ? computeLetterGrade(numericMarks, maxMarks)
        : '';

    const today = new Date().toISOString().slice(0, 10);
    const submissions = Array.isArray(assignment.submissions) ? [...assignment.submissions] : [];
    const existingIdx = submissions.findIndex((s) => s.studentId === studentId);
    const prevPlain = existingIdx >= 0 ? submissions[existingIdx].toObject?.() || submissions[existingIdx] : null;

    const nextHardCopyStatus = VALID_HARD_COPY.includes(hardCopyStatus)
      ? hardCopyStatus
      : prevPlain?.hardCopyStatus || (assignment.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required');

    const nextHardCopyDate =
      hardCopyReceivedDate !== undefined
        ? String(hardCopyReceivedDate || '')
        : nextHardCopyStatus === 'Submitted Hard Copy' || nextHardCopyStatus === 'Verified'
        ? prevPlain?.hardCopyReceivedDate || today
        : prevPlain?.hardCopyReceivedDate || '';

    const nextHardCopyNotes =
      hardCopyNotes !== undefined ? String(hardCopyNotes || '') : prevPlain?.hardCopyNotes || '';

    if (existingIdx >= 0) {
      submissions[existingIdx] = {
        ...prevPlain,
        status: hasMarksUpdate ? 'Graded' : prevPlain.status || 'Pending',
        marks: hasMarksUpdate ? numericMarks : prevPlain.marks ?? null,
        grade: hasMarksUpdate ? resolvedGrade : prevPlain.grade || '',
        feedback: feedback !== undefined ? String(feedback || '') : prevPlain.feedback || '',
        gradedAt: hasMarksUpdate ? today : prevPlain.gradedAt || '',
        gradedBy: hasMarksUpdate ? gradedBy || prevPlain.gradedBy || 'Faculty' : prevPlain.gradedBy || '',
        hardCopyStatus: nextHardCopyStatus,
        hardCopyReceivedDate: nextHardCopyDate,
        hardCopyNotes: nextHardCopyNotes,
      };
    } else {
      submissions.push({
        studentId,
        studentName,
        studentEmail,
        studentRoll,
        department,
        submittedAt: hasMarksUpdate ? today : '',
        submissionNote: hasMarksUpdate ? 'Evaluated by Faculty' : 'Physical / Roster Tracking Entry',
        fileName: '',
        fileType: '',
        fileData: '',
        status: hasMarksUpdate ? 'Graded' : 'Pending',
        marks: hasMarksUpdate ? numericMarks : null,
        grade: resolvedGrade,
        feedback: String(feedback || ''),
        gradedAt: hasMarksUpdate ? today : '',
        gradedBy: hasMarksUpdate ? gradedBy || 'Faculty' : '',
        hardCopyStatus: nextHardCopyStatus,
        hardCopyReceivedDate: nextHardCopyDate,
        hardCopyNotes: nextHardCopyNotes,
      });
    }

    assignment.submissions = submissions;
    await assignment.save();
    return res.json({ ok: true, item: assignment.toJSON() });
  } catch (err) {
    console.error('Grade assignment error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to save grade.' });
  }
});

// ---------------- ADMIN BULK SEED & SEMESTER ROLL-OVER ROUTES ----------------

app.post('/api/admin/seed-students', requireDb, async (req, res) => {
  try {
    const mode = req.body?.mode === 'reset-seeded' ? 'reset-seeded' : 'upsert';
    const bulkStudents = generateBulkStudents(10);

    let removedCount = 0;
    if (mode === 'reset-seeded') {
      const delRes = await Student.deleteMany({ id: { $regex: /^STU-[2-9]\d{2}$/ } });
      removedCount = delRes.deletedCount || 0;
    }

    const ops = bulkStudents.map((st) => ({
      updateOne: {
        filter: { id: st.id },
        update: { $setOnInsert: st },
        upsert: true,
      },
    }));

    const bulkRes = await Student.bulkWrite(ops, { ordered: false });
    const allStudents = await Student.find();

    return res.json({
      ok: true,
      mode,
      generatedCount: bulkStudents.length,
      insertedCount: bulkRes.upsertedCount || 0,
      removedCount,
      totalStudents: allStudents.length,
      classCount: 30,
      students: allStudents.map((s) => s.toJSON()),
    });
  } catch (err) {
    console.error('Admin bulk seed error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to bulk seed students.' });
  }
});

app.post('/api/admin/semester-rollover', requireDb, async (req, res) => {
  try {
    const mode = req.body?.mode === 'advance-all' ? 'advance-all' : 'odd-to-even';
    const graduateFinalEven = Boolean(req.body?.graduateFinalEven);
    const label = String(req.body?.label || '').trim();

    const allStudents = await Student.find();
    const plainSnapshot = allStudents.map((s) => s.toJSON());
    const currentTerm = await getAcademicTermSetting();
    const nextTerm = mode === 'odd-to-even' ? 'Even Semester' : currentTerm === 'Odd Semester' ? 'Even Semester' : 'Odd Semester';
    const today = new Date().toISOString().slice(0, 10);

    let promotedCount = 0;
    let graduatedCount = 0;
    let unchangedCount = 0;

    const bulkOps = [];

    for (const st of plainSnapshot) {
      if (st.status === 'Graduated' || st.status === 'Inactive') {
        unchangedCount += 1;
        continue;
      }

      const course = st.course || inferCourse(st.courseSemester || '', st.department || '', st.roll || '') || 'B.Tech Computer Science';
      const maxSem = getMaxSemesterForCourse(course);
      const curSem = Number(st.semester) || inferSemester(st) || 1;

      const isOdd = curSem % 2 === 1;
      const shouldAdvanceOdd = mode === 'odd-to-even' && isOdd;
      const shouldAdvanceAll = mode === 'advance-all';

      if (shouldAdvanceOdd || shouldAdvanceAll) {
        if (curSem >= maxSem) {
          graduatedCount += 1;
          bulkOps.push({
            updateOne: {
              filter: { id: st.id },
              update: {
                $set: {
                  status: 'Graduated',
                  graduatedAt: today,
                },
              },
            },
          });
        } else {
          const nextSem = curSem + 1;
          const baseCourseName = st.courseSemester
            ? st.courseSemester.replace(/\s*-\s*Sem(?:ester)?\s*\d+/i, '').trim()
            : course;
          const nextCourseSemester = `${baseCourseName || course} - Sem ${nextSem}`;
          promotedCount += 1;
          bulkOps.push({
            updateOne: {
              filter: { id: st.id },
              update: {
                $set: {
                  semester: nextSem,
                  course,
                  courseSemester: nextCourseSemester,
                  batch: nextSem % 2 === 1 ? 'odd' : 'even',
                },
              },
            },
          });
        }
      } else if (graduateFinalEven && curSem >= maxSem) {
        graduatedCount += 1;
        bulkOps.push({
          updateOne: {
            filter: { id: st.id },
            update: {
              $set: {
                status: 'Graduated',
                graduatedAt: today,
              },
            },
          },
        });
      } else {
        unchangedCount += 1;
      }
    }

    const summary = {
      totalReviewed: plainSnapshot.length,
      promotedCount,
      graduatedCount,
      unchangedCount,
    };

    const snapshotDoc = await RolloverSnapshot.create({
      id: generateId('ROLL'),
      createdAt: new Date().toISOString(),
      label: label || (mode === 'odd-to-even' ? 'Odd → Even Semester Roll-Over' : 'Full Semester Progression'),
      mode,
      academicTermBefore: currentTerm,
      academicTermAfter: nextTerm,
      summary,
      studentsSnapshot: plainSnapshot,
    });

    if (bulkOps.length > 0) {
      await Student.bulkWrite(bulkOps, { ordered: false });
    }

    await SystemSetting.findOneAndUpdate(
      { key: 'academicTerm' },
      { $set: { value: nextTerm } },
      { upsert: true }
    );

    const [updatedStudents, rolloverHistory] = await Promise.all([
      Student.find(),
      getRolloverHistoryMeta(),
    ]);

    return res.json({
      ok: true,
      snapshotId: snapshotDoc.id,
      academicTerm: nextTerm,
      summary,
      students: updatedStudents.map((s) => s.toJSON()),
      rolloverHistory,
    });
  } catch (err) {
    console.error('Semester roll-over error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to execute semester roll-over.' });
  }
});

app.post('/api/admin/semester-rollover/undo', requireDb, async (_req, res) => {
  try {
    const latest = await RolloverSnapshot.findOne().sort({ createdAt: -1 });
    if (!latest) {
      return res.status(404).json({ ok: false, message: 'No roll-over snapshot available to undo.' });
    }

    const snapshotStudents = Array.isArray(latest.studentsSnapshot) ? latest.studentsSnapshot : [];
    await Student.deleteMany({});
    if (snapshotStudents.length > 0) {
      await Student.insertMany(snapshotStudents);
    }

    const restoredTerm = latest.academicTermBefore || 'Odd Semester';
    await SystemSetting.findOneAndUpdate(
      { key: 'academicTerm' },
      { $set: { value: restoredTerm } },
      { upsert: true }
    );

    await RolloverSnapshot.deleteOne({ id: latest.id });

    const [updatedStudents, rolloverHistory] = await Promise.all([
      Student.find(),
      getRolloverHistoryMeta(),
    ]);

    return res.json({
      ok: true,
      restoredFrom: latest.id,
      academicTerm: restoredTerm,
      students: updatedStudents.map((s) => s.toJSON()),
      rolloverHistory,
    });
  } catch (err) {
    console.error('Undo roll-over error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to undo semester roll-over.' });
  }
});

app.post('/api/admin/semester-rollover/reset', requireDb, async (_req, res) => {
  try {
    const earliest = await RolloverSnapshot.findOne().sort({ createdAt: 1 });
    if (!earliest) {
      return res.status(404).json({ ok: false, message: 'No pre-roll-over baseline snapshot found.' });
    }

    const baselineStudents = Array.isArray(earliest.studentsSnapshot) ? earliest.studentsSnapshot : [];
    await Student.deleteMany({});
    if (baselineStudents.length > 0) {
      await Student.insertMany(baselineStudents);
    }

    const restoredTerm = earliest.academicTermBefore || 'Odd Semester';
    await SystemSetting.findOneAndUpdate(
      { key: 'academicTerm' },
      { $set: { value: restoredTerm } },
      { upsert: true }
    );

    await RolloverSnapshot.deleteMany({});

    const updatedStudents = await Student.find();

    return res.json({
      ok: true,
      restoredFrom: earliest.id,
      academicTerm: restoredTerm,
      students: updatedStudents.map((s) => s.toJSON()),
      rolloverHistory: [],
    });
  } catch (err) {
    console.error('Reset roll-over error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to reset to pre-roll-over snapshot.' });
  }
});

// ---------------- GENERIC MODULE CRUD ROUTES ----------------

function registerCrudRoutes(basePath, Model, idPrefix) {
  const resourceKey = basePath.replace(/^\/api\//, '');

  app.get(basePath, requireDb, async (req, res) => {
    try {
      const docs = await Model.find();
      const scope = await resolveRoleScope(req);
      const items = applyCollectionQuery(resourceKey, docs, req.query || {}, scope);
      res.json({ ok: true, items, total: items.length });
    } catch (err) {
      console.error(`GET ${basePath} error:`, err);
      res.status(500).json({ ok: false, message: `Failed to load ${basePath}.` });
    }
  });

  app.post(basePath, requireDb, async (req, res) => {
    try {
      const payload = {
        ...req.body,
        id: req.body?.id || generateId(idPrefix),
      };

      if (Model === TimetableSlot) {
        const allowOverride = Boolean(req.body?.allowOverride);
        const overrideReason = String(req.body?.overrideReason || '').trim();
        delete payload.allowOverride;

        const existingSlots = (await TimetableSlot.find()).map((s) => s.toJSON());
        const conflicts = detectTimetableConflicts(payload, existingSlots, null);

        if (conflicts.length > 0 && (!allowOverride || !overrideReason)) {
          return res.status(409).json({
            ok: false,
            code: 'TIMETABLE_CONFLICT',
            conflicts,
            message:
              'Scheduling conflict detected. Resolve the overlap or supply an explicit override reason.',
          });
        }
        payload.hasConflictOverride = conflicts.length > 0 && allowOverride;
        payload.overrideReason = payload.hasConflictOverride ? overrideReason : '';
      }

      if (Model === Student && (!Array.isArray(payload.attendance) || payload.attendance.length === 0)) {
        payload.attendance = await buildDepartmentAttendance(payload.department);
      }
      if (Model === Student && payload.course && payload.semester && !payload.courseSemester) {
        payload.courseSemester = `${payload.course} - Sem ${payload.semester}`;
      }
      if (Model === Student && !payload.batch && payload.semester) {
        payload.batch = Number(payload.semester) % 2 === 1 ? 'odd' : 'even';
      }

      const created = await Model.create(payload);
      res.status(201).json({ ok: true, item: created });
    } catch (err) {
      console.error(`POST ${basePath} error:`, err);
      res.status(500).json({ ok: false, message: `Failed to create record in ${basePath}.` });
    }
  });

  const handleUpdate = async (req, res) => {
    try {
      const patch = { ...req.body };
      delete patch.id;

      if (Model === TimetableSlot) {
        const current = await TimetableSlot.findOne({ id: req.params.id });
        if (!current) {
          return res.status(404).json({ ok: false, message: 'Record not found.' });
        }
        const allowOverride = Boolean(patch.allowOverride);
        const overrideReason = String(patch.overrideReason || '').trim();
        delete patch.allowOverride;

        const mergedCandidate = { ...current.toJSON(), ...patch };
        const existingSlots = (await TimetableSlot.find()).map((s) => s.toJSON());
        const conflicts = detectTimetableConflicts(mergedCandidate, existingSlots, req.params.id);

        if (conflicts.length > 0 && (!allowOverride || !overrideReason)) {
          return res.status(409).json({
            ok: false,
            code: 'TIMETABLE_CONFLICT',
            conflicts,
            message:
              'Scheduling conflict detected. Resolve the overlap or supply an explicit override reason.',
          });
        }
        patch.hasConflictOverride = conflicts.length > 0 && allowOverride;
        patch.overrideReason = patch.hasConflictOverride ? overrideReason : '';
      }

      if (Model === Student) {
        if (patch.course && patch.semester && !patch.courseSemester) {
          patch.courseSemester = `${patch.course} - Sem ${patch.semester}`;
        }
        if (patch.semester && !patch.batch) {
          patch.batch = Number(patch.semester) % 2 === 1 ? 'odd' : 'even';
        }
        if (patch.instituteEmail !== undefined) {
          patch.instituteEmail = String(patch.instituteEmail || '').trim().toLowerCase();
          if (patch.instituteEmail) patch.email = patch.instituteEmail;
        }
        if (patch.enrollmentNumber !== undefined) {
          patch.enrollmentNumber = String(patch.enrollmentNumber || '').trim();
          if (patch.enrollmentNumber && !patch.roll) patch.roll = patch.enrollmentNumber;
        }
      }

      if (Model === Faculty) {
        if (Array.isArray(patch.assignedSubjects) && !Array.isArray(patch.subjects)) {
          patch.subjects = Array.from(
            new Set(patch.assignedSubjects.map((s) => s.subjectName).filter(Boolean))
          );
        }
        if (patch.instituteEmail !== undefined) {
          patch.instituteEmail = String(patch.instituteEmail || '').trim().toLowerCase();
          if (patch.instituteEmail) patch.email = patch.instituteEmail;
        }
      }

      const updated = await Model.findOneAndUpdate(
        { id: req.params.id },
        { $set: patch },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ ok: false, message: 'Record not found.' });
      }

      let syncedUser = null;
      if (Model === Student) {
        const linkedUser = await User.findOne({
          $or: [{ linkedStudentId: updated.id }, { id: updated.id }],
        });
        if (linkedUser) {
          if (!linkedUser.personalEmail) linkedUser.personalEmail = linkedUser.email;
          if (patch.name) linkedUser.name = updated.name;
          if (patch.department) linkedUser.department = updated.department;
          if (patch.instituteEmail !== undefined) {
            linkedUser.instituteEmail = updated.instituteEmail || '';
            linkedUser.email = updated.instituteEmail || linkedUser.personalEmail || linkedUser.email;
          }
          if (patch.enrollmentNumber !== undefined) {
            linkedUser.enrollmentNumber = updated.enrollmentNumber || '';
          }
          await linkedUser.save();
          syncedUser = linkedUser.toJSON();
        }
      } else if (Model === Faculty) {
        const linkedUser = await User.findOne({
          $or: [{ linkedFacultyId: updated.id }, { id: updated.id }],
        });
        if (linkedUser) {
          if (!linkedUser.personalEmail) linkedUser.personalEmail = linkedUser.email;
          if (patch.name) linkedUser.name = updated.name;
          if (patch.department) linkedUser.department = updated.department;
          if (patch.instituteEmail !== undefined) {
            linkedUser.instituteEmail = updated.instituteEmail || '';
            linkedUser.email = updated.instituteEmail || linkedUser.personalEmail || linkedUser.email;
          }
          if (patch.employeeId !== undefined) {
            linkedUser.enrollmentNumber = updated.employeeId || '';
          }
          await linkedUser.save();
          syncedUser = linkedUser.toJSON();
        }
      }

      return res.json({ ok: true, item: updated, ...(syncedUser ? { user: syncedUser } : {}) });
    } catch (err) {
      console.error(`UPDATE ${basePath} error:`, err);
      return res.status(500).json({ ok: false, message: `Failed to update record in ${basePath}.` });
    }
  };

  app.patch(`${basePath}/:id`, requireDb, handleUpdate);
  app.put(`${basePath}/:id`, requireDb, handleUpdate);

  app.delete(`${basePath}/:id`, requireDb, async (req, res) => {
    try {
      const deleted = await Model.findOneAndDelete({ id: req.params.id });
      if (!deleted) {
        return res.status(404).json({ ok: false, message: 'Record not found.' });
      }
      return res.json({ ok: true, id: req.params.id });
    } catch (err) {
      console.error(`DELETE ${basePath} error:`, err);
      return res.status(500).json({ ok: false, message: `Failed to delete record in ${basePath}.` });
    }
  });
}

registerCrudRoutes('/api/students', Student, 'STU');
registerCrudRoutes('/api/faculty', Faculty, 'FAC');
registerCrudRoutes('/api/timetable', TimetableSlot, 'TT');
registerCrudRoutes('/api/assignments', Assignment, 'ASG');
registerCrudRoutes('/api/study-materials', StudyMaterial, 'MAT');
registerCrudRoutes('/api/buses', BusRoute, 'BUS');
registerCrudRoutes('/api/fees', FeeRecord, 'FEE');
registerCrudRoutes('/api/notices', Notice, 'NTC');
registerCrudRoutes('/api/complaints', Complaint, 'TKT');

// ---------------- SERVER STARTUP & MONGODB CONNECTION ----------------

async function connectToDatabase() {
  if (!MONGODB_URI) {
    console.warn('Warning: MONGODB_URI is not defined in server/.env. Running without DB.');
    return;
  }
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected to MongoDB.');
    await ensureSeeded();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
  }
}

connectToDatabase().finally(() => {
  app.listen(PORT, () => {
    console.log(`SmartCampus backend running on http://localhost:${PORT}`);
  });
});
