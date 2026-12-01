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

const CLASS_BLUEPRINTS = [
  // Computer Science (14 + 11 + 9 + 10 + 13 + 12 = 69)
  {
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    code: 'BTCS',
    maxSem: 8,
    oddCount: 14,
    evenCount: 11,
    mentors: ['Dr. Meera Krishnan', 'Prof. Rajesh Mehta', 'Prof. Rajesh Verma'],
    subjects: [
      { code: 'CS501', subject: 'Data Structures & Algorithms', faculty: 'Dr. Meera Krishnan' },
      { code: 'CS502', subject: 'Operating Systems', faculty: 'Prof. Rajesh Mehta' },
      { code: 'CS505', subject: 'Software Engineering', faculty: 'Dr. Meera Krishnan' },
    ],
  },
  {
    department: 'Computer Science',
    course: 'M.Tech AI & Machine Learning',
    code: 'MTAI',
    maxSem: 4,
    oddCount: 9,
    evenCount: 10,
    mentors: ['Prof. Rajesh Verma', 'Dr. Meera Krishnan'],
    subjects: [
      { code: 'AI301', subject: 'Deep Learning & Neural Networks', faculty: 'Prof. Rajesh Verma' },
      { code: 'AI201', subject: 'Probabilistic Graphical Models', faculty: 'Prof. Rajesh Verma' },
      { code: 'CS501', subject: 'Data Structures & Algorithms', faculty: 'Dr. Meera Krishnan' },
    ],
  },
  {
    department: 'Computer Science',
    course: 'BCA',
    code: 'BCA',
    maxSem: 6,
    oddCount: 13,
    evenCount: 12,
    mentors: ['Prof. Rajesh Verma', 'Prof. Rajesh Mehta'],
    subjects: [
      { code: 'BCA301', subject: 'Web Application Development', faculty: 'Prof. Rajesh Verma' },
      { code: 'BCA401', subject: 'Python & Automation Scripting', faculty: 'Prof. Rajesh Mehta' },
      { code: 'CS502', subject: 'Operating Systems', faculty: 'Prof. Rajesh Mehta' },
    ],
  },

  // Information Technology (12 + 14 + 10 + 9 + 15 + 11 = 71)
  {
    department: 'Information Technology',
    course: 'B.Tech Information Technology',
    code: 'BTIT',
    maxSem: 8,
    oddCount: 12,
    evenCount: 14,
    mentors: ['Dr. Ananya Deshmukh', 'Prof. Siddharth Joshi', 'Dr. Priya Nair'],
    subjects: [
      { code: 'CS503', subject: 'Database Management Systems', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT401', subject: 'Web Technologies & Cloud', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT402', subject: 'Information Security', faculty: 'Dr. Priya Nair' },
    ],
  },
  {
    department: 'Information Technology',
    course: 'MCA',
    code: 'MCA',
    maxSem: 6,
    oddCount: 10,
    evenCount: 9,
    mentors: ['Prof. Siddharth Joshi', 'Dr. Ananya Deshmukh'],
    subjects: [
      { code: 'MCA301', subject: 'Enterprise Cloud Architecture', faculty: 'Prof. Siddharth Joshi' },
      { code: 'CS503', subject: 'Database Management Systems', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT601', subject: 'Distributed Microservices', faculty: 'Prof. Siddharth Joshi' },
    ],
  },
  {
    department: 'Information Technology',
    course: 'B.Sc Data Science',
    code: 'BSDS',
    maxSem: 6,
    oddCount: 15,
    evenCount: 11,
    mentors: ['Dr. Priya Nair', 'Dr. Ananya Deshmukh'],
    subjects: [
      { code: 'DS301', subject: 'Statistical Learning & Python', faculty: 'Dr. Priya Nair' },
      { code: 'CS503', subject: 'Database Management Systems', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT402', subject: 'Information Security', faculty: 'Dr. Priya Nair' },
    ],
  },

  // Electronics & Comm. (13 + 10 + 9 + 11 + 14 + 12 = 69)
  {
    department: 'Electronics & Comm.',
    course: 'B.Tech Electronics & Comm.',
    code: 'BTEC',
    maxSem: 8,
    oddCount: 13,
    evenCount: 10,
    mentors: ['Prof. Vikramaditya Nair', 'Dr. Kavita Kulkarni'],
    subjects: [
      { code: 'CS504', subject: 'Computer Networks', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC501', subject: 'Digital Signal Processing', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC401', subject: 'Microcontrollers & Interfacing', faculty: 'Dr. Kavita Kulkarni' },
    ],
  },
  {
    department: 'Electronics & Comm.',
    course: 'M.Tech Embedded Systems',
    code: 'MTES',
    maxSem: 4,
    oddCount: 9,
    evenCount: 11,
    mentors: ['Dr. Kavita Kulkarni', 'Prof. Vikramaditya Nair'],
    subjects: [
      { code: 'ES301', subject: 'Real-Time Embedded RTOS', faculty: 'Dr. Kavita Kulkarni' },
      { code: 'EC501', subject: 'Digital Signal Processing', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC401', subject: 'Microcontrollers & Interfacing', faculty: 'Dr. Kavita Kulkarni' },
    ],
  },
  {
    department: 'Electronics & Comm.',
    course: 'B.Tech Electrical Engineering',
    code: 'BTEE',
    maxSem: 8,
    oddCount: 14,
    evenCount: 12,
    mentors: ['Prof. Arvind Rao', 'Dr. Kavita Kulkarni'],
    subjects: [
      { code: 'EE501', subject: 'Power Electronics & Drives', faculty: 'Prof. Arvind Rao' },
      { code: 'EE401', subject: 'Control Systems Engineering', faculty: 'Prof. Arvind Rao' },
      { code: 'CS504', subject: 'Computer Networks', faculty: 'Prof. Vikramaditya Nair' },
    ],
  },

  // Mechanical Engineering (15 + 13 + 9 + 10 + 12 + 11 = 70)
  {
    department: 'Mechanical Engineering',
    course: 'B.Tech Mechanical Engineering',
    code: 'BTME',
    maxSem: 8,
    oddCount: 15,
    evenCount: 13,
    mentors: ['Dr. Harish Deshpande', 'Prof. Nitin Gokhale', 'Dr. Sunita Patil'],
    subjects: [
      { code: 'ME501', subject: 'Thermodynamics & Heat Transfer', faculty: 'Dr. Harish Deshpande' },
      { code: 'ME502', subject: 'CAD/CAM & CNC Systems', faculty: 'Prof. Nitin Gokhale' },
      { code: 'ME503', subject: 'Fluid Mechanics & Hydraulics', faculty: 'Dr. Sunita Patil' },
    ],
  },
  {
    department: 'Mechanical Engineering',
    course: 'M.Tech CAD/CAM & Robotics',
    code: 'MTCR',
    maxSem: 4,
    oddCount: 9,
    evenCount: 10,
    mentors: ['Prof. Nitin Gokhale', 'Dr. Harish Deshpande'],
    subjects: [
      { code: 'MR301', subject: 'Industrial Robotics & Kinematics', faculty: 'Prof. Nitin Gokhale' },
      { code: 'ME502', subject: 'CAD/CAM & CNC Systems', faculty: 'Prof. Nitin Gokhale' },
      { code: 'ME401', subject: 'Kinematics of Machinery', faculty: 'Dr. Harish Deshpande' },
    ],
  },
  {
    department: 'Mechanical Engineering',
    course: 'B.Tech Mechatronics',
    code: 'BTMX',
    maxSem: 8,
    oddCount: 12,
    evenCount: 11,
    mentors: ['Dr. Sunita Patil', 'Prof. Nitin Gokhale'],
    subjects: [
      { code: 'MX501', subject: 'Sensors, Actuators & PLC Automation', faculty: 'Dr. Sunita Patil' },
      { code: 'ME502', subject: 'CAD/CAM & CNC Systems', faculty: 'Prof. Nitin Gokhale' },
      { code: 'ME503', subject: 'Fluid Mechanics & Hydraulics', faculty: 'Dr. Sunita Patil' },
    ],
  },

  // Civil Engineering (14 + 12 + 9 + 10 + 13 + 11 = 69)
  {
    department: 'Civil Engineering',
    course: 'B.Tech Civil Engineering',
    code: 'BTCE',
    maxSem: 8,
    oddCount: 14,
    evenCount: 12,
    mentors: ['Dr. Rameshwar Iyer', 'Prof. Snehal Bhosale', 'Dr. Vivek Joshi'],
    subjects: [
      { code: 'CE501', subject: 'Structural Analysis & Design', faculty: 'Dr. Rameshwar Iyer' },
      { code: 'CE502', subject: 'Geotechnical Engineering', faculty: 'Prof. Snehal Bhosale' },
      { code: 'CE503', subject: 'Transportation & Highway Engineering', faculty: 'Dr. Vivek Joshi' },
    ],
  },
  {
    department: 'Civil Engineering',
    course: 'M.Tech Structural Engineering',
    code: 'MTSE',
    maxSem: 4,
    oddCount: 9,
    evenCount: 10,
    mentors: ['Dr. Rameshwar Iyer', 'Prof. Snehal Bhosale'],
    subjects: [
      { code: 'SE301', subject: 'Finite Element Structural Modeling', faculty: 'Dr. Rameshwar Iyer' },
      { code: 'CE501', subject: 'Structural Analysis & Design', faculty: 'Dr. Rameshwar Iyer' },
      { code: 'CE401', subject: 'Concrete Technology & Testing', faculty: 'Prof. Snehal Bhosale' },
    ],
  },
  {
    department: 'Civil Engineering',
    course: 'Diploma Civil Engineering',
    code: 'DPCE',
    maxSem: 6,
    oddCount: 13,
    evenCount: 11,
    mentors: ['Dr. Vivek Joshi', 'Prof. Snehal Bhosale'],
    subjects: [
      { code: 'DC301', subject: 'Surveying & AutoCAD Drafting', faculty: 'Dr. Vivek Joshi' },
      { code: 'CE401', subject: 'Concrete Technology & Testing', faculty: 'Prof. Snehal Bhosale' },
      { code: 'CE503', subject: 'Transportation & Highway Engineering', faculty: 'Dr. Vivek Joshi' },
    ],
  },
];

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Advait', 'Aishwarya', 'Akash', 'Amrita', 'Ananya', 'Anirudh',
  'Anjali', 'Arjun', 'Aryan', 'Ashwin', 'Avani', 'Ayush', 'Bhavna', 'Chaitanya',
  'Darshan', 'Deepak', 'Devika', 'Dhruv', 'Divya', 'Esha', 'Gaurav', 'Gayatri',
  'Harsh', 'Harshita', 'Ishaan', 'Ishita', 'Jatin', 'Kajal', 'Karan', 'Kartik',
  'Kavya', 'Kiran', 'Kriti', 'Kunal', 'Lakshmi', 'Madhav', 'Manish', 'Meghna',
  'Mihir', 'Nandini', 'Neeraj', 'Neha', 'Nikhil', 'Nisha', 'Omkar', 'Pallavi',
  'Parth', 'Pooja', 'Pranav', 'Pratiksha', 'Priyanka', 'Rahul', 'Rajeshwari', 'Rakesh',
  'Rashmi', 'Rhea', 'Rishabh', 'Ritik', 'Rohan', 'Roshni', 'Rutvik', 'Sagar',
  'Sahil', 'Sakshi', 'Sameer', 'Sanya', 'Sarthak', 'Shreya', 'Siddharth', 'Simran',
  'Sneha', 'Soham', 'Sonali', 'Sourabh', 'Srishti', 'Subham', 'Suhani', 'Sumit',
  'Tanvi', 'Tejas', 'Tushar', 'Uday', 'Vaibhav', 'Vaishnavi', 'Varun', 'Vedant',
  'Vidya', 'Vikram', 'Vinit', 'Yash', 'Zoya',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Kulkarni', 'Chatterjee', 'Iyer', 'Verma', 'Nair', 'Deshmukh',
  'Joshi', 'Reddy', 'Gupta', 'Mehta', 'Singh', 'Rao', 'Bhat', 'Agarwal',
  'Malhotra', 'Kapoor', 'Bose', 'Das', 'Menon', 'Banerjee', 'Kamble', 'Pawar',
  'Gokhale', 'Sawant', 'Mishra', 'Tiwari', 'Chauhan', 'Jain', 'Shah', 'Patil',
  'Bhosale', 'Nambiar', 'Saxena', 'Srivastava', 'Pandey', 'Dubey', 'Trivedi', 'Khatri',
];

const HOSTELS = [
  'Aryabhatta Block - Room 112',
  'Aryabhatta Block - Room 218',
  'Gargi Bhavan - Room 104',
  'Gargi Bhavan - Room 309',
  'Ramanujan Hall - Room 205',
  'Ramanujan Hall - Room 411',
  'Sarabhai Hostel - Room 118',
  'Day Scholar (City Route)',
  'Day Scholar (Kothrud Route)',
  'Day Scholar (Wakad Shuttle)',
];

const STARTER_STUDENTS = [
  {
    id: 'STU-101',
    name: 'Aarav Sharma',
    roll: 'CS202401',
    enrollmentNumber: 'CS202401',
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    courseSemester: 'B.Tech Computer Science - Sem 5',
    semester: 5,
    batch: 'odd',
    section: 'A',
    status: 'Active',
    email: 'aarav@campus.edu',
    personalEmail: 'aarav@campus.edu',
    instituteEmail: '',
    phone: '+91 98765 43210',
    cgpa: 8.64,
    mentor: 'Dr. Meera Krishnan',
    hostel: 'Aryabhatta Block - Room 304',
    totalFee: 105800,
    paidAmount: 100500,
    feeStatus: 'Partial',
    attendance: [
      {
        code: 'CS501',
        subject: 'Data Structures & Algorithms',
        attended: 27,
        total: 40,
        percentage: 68,
        weakUnit: 'Unit 3: Trees, AVL & Graph Traversals',
        faculty: 'Dr. Meera Krishnan',
      },
      {
        code: 'CS502',
        subject: 'Operating Systems',
        attended: 34,
        total: 40,
        percentage: 85,
        weakUnit: null,
        faculty: 'Prof. Rajesh Mehta',
      },
      {
        code: 'CS503',
        subject: 'Database Management Systems',
        attended: 31,
        total: 38,
        percentage: 82,
        weakUnit: null,
        faculty: 'Dr. Ananya Deshmukh',
      },
      {
        code: 'CS504',
        subject: 'Computer Networks',
        attended: 28,
        total: 36,
        percentage: 78,
        weakUnit: null,
        faculty: 'Prof. Vikramaditya Nair',
      },
      {
        code: 'CS505',
        subject: 'Software Engineering',
        attended: 30,
        total: 34,
        percentage: 88,
        weakUnit: null,
        faculty: 'Dr. Meera Krishnan',
      },
    ],
  },
  {
    id: 'STU-002',
    name: 'Diya Patel',
    roll: 'CS202402',
    enrollmentNumber: 'CS202402',
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    courseSemester: 'B.Tech Computer Science - Sem 5',
    semester: 5,
    batch: 'odd',
    section: 'A',
    status: 'Active',
    email: 'diya.patel@smartcampus.edu.in',
    instituteEmail: 'diya.patel@smartcampus.edu.in',
    phone: '+91 98201 11422',
    cgpa: 9.18,
    mentor: 'Dr. Meera Krishnan',
    hostel: 'Gargi Bhavan - Room 212',
    totalFee: 68500,
    paidAmount: 68500,
    feeStatus: 'Paid',
    attendance: [
      { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 37, total: 40, percentage: 93, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
      { code: 'CS502', subject: 'Operating Systems', attended: 36, total: 40, percentage: 90, weakUnit: null, faculty: 'Prof. Rajesh Mehta' },
      { code: 'CS503', subject: 'Database Management Systems', attended: 35, total: 38, percentage: 92, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
      { code: 'CS504', subject: 'Computer Networks', attended: 31, total: 36, percentage: 86, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
      { code: 'CS505', subject: 'Software Engineering', attended: 32, total: 34, percentage: 94, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
    ],
  },
  {
    id: 'STU-003',
    name: 'Rohan Kulkarni',
    roll: 'CS202403',
    enrollmentNumber: 'CS202403',
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    courseSemester: 'B.Tech Computer Science - Sem 5',
    semester: 5,
    batch: 'odd',
    section: 'B',
    status: 'Active',
    email: 'rohan.kulkarni@smartcampus.edu.in',
    instituteEmail: 'rohan.kulkarni@smartcampus.edu.in',
    phone: '+91 97654 22890',
    cgpa: 7.92,
    mentor: 'Prof. Rajesh Mehta',
    hostel: 'Day Scholar (Kothrud Route)',
    totalFee: 68500,
    paidAmount: 34250,
    feeStatus: 'Partial',
    attendance: [
      { code: 'CS501', subject: 'Data Structures & Algorithms', attended: 30, total: 40, percentage: 75, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
      { code: 'CS502', subject: 'Operating Systems', attended: 28, total: 40, percentage: 70, weakUnit: 'Unit 2: CPU Scheduling & Deadlocks', faculty: 'Prof. Rajesh Mehta' },
      { code: 'CS503', subject: 'Database Management Systems', attended: 30, total: 38, percentage: 79, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
      { code: 'CS504', subject: 'Computer Networks', attended: 29, total: 36, percentage: 81, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
      { code: 'CS505', subject: 'Software Engineering', attended: 27, total: 34, percentage: 79, weakUnit: null, faculty: 'Dr. Meera Krishnan' },
    ],
  },
  {
    id: 'STU-004',
    name: 'Ishaan Chatterjee',
    roll: 'EC202414',
    enrollmentNumber: 'EC202414',
    department: 'Electronics & Comm.',
    course: 'B.Tech Electronics & Comm.',
    courseSemester: 'B.Tech Electronics & Comm. - Sem 5',
    semester: 5,
    batch: 'odd',
    section: 'A',
    status: 'Active',
    email: 'ishaan.c@smartcampus.edu.in',
    instituteEmail: 'ishaan.c@smartcampus.edu.in',
    phone: '+91 99034 77102',
    cgpa: 8.35,
    mentor: 'Prof. Vikramaditya Nair',
    hostel: 'Ramanujan Hall - Room 108',
    totalFee: 68500,
    paidAmount: 68500,
    feeStatus: 'Paid',
    attendance: [
      { code: 'CS504', subject: 'Computer Networks', attended: 32, total: 36, percentage: 89, weakUnit: null, faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC501', subject: 'Digital Signal Processing', attended: 28, total: 38, percentage: 74, weakUnit: 'Unit 3: IIR & FIR Filter Design', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC401', subject: 'Microcontrollers & Interfacing', attended: 31, total: 36, percentage: 86, weakUnit: null, faculty: 'Dr. Kavita Kulkarni' },
    ],
  },
  {
    id: 'STU-005',
    name: 'Sneha Iyer',
    roll: 'IT202409',
    enrollmentNumber: 'IT202409',
    department: 'Information Technology',
    course: 'B.Tech Information Technology',
    courseSemester: 'B.Tech Information Technology - Sem 5',
    semester: 5,
    batch: 'odd',
    section: 'A',
    status: 'Active',
    email: 'sneha.iyer@smartcampus.edu.in',
    instituteEmail: 'sneha.iyer@smartcampus.edu.in',
    phone: '+91 98400 66219',
    cgpa: 8.91,
    mentor: 'Dr. Ananya Deshmukh',
    hostel: 'Gargi Bhavan - Room 405',
    totalFee: 68500,
    paidAmount: 68500,
    feeStatus: 'Paid',
    attendance: [
      { code: 'CS503', subject: 'Database Management Systems', attended: 35, total: 38, percentage: 92, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT401', subject: 'Web Technologies & Cloud', attended: 33, total: 36, percentage: 92, weakUnit: null, faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT402', subject: 'Information Security', attended: 30, total: 35, percentage: 86, weakUnit: null, faculty: 'Dr. Priya Nair' },
    ],
  },
];

function buildBuiltInStudentsAndFees() {
  const students = STARTER_STUDENTS.map((s) => ({
    ...s,
    attendance: s.attendance.map((a) => ({ ...a })),
  }));

  const fees = [
    {
      id: 'FEE-2026-01',
      studentId: 'STU-101',
      title: 'Semester 5 Tuition Fee',
      category: 'Academic',
      amount: 68500,
      dueDate: '2026-08-10',
      paidDate: '2026-08-05',
      status: 'Paid',
      receiptNo: 'RCPT-88412',
    },
    {
      id: 'FEE-2026-02',
      studentId: 'STU-101',
      title: 'Hostel & Mess Charges (Odd Sem)',
      category: 'Hostel',
      amount: 32000,
      dueDate: '2026-08-20',
      paidDate: '2026-08-18',
      status: 'Paid',
      receiptNo: 'RCPT-88790',
    },
    {
      id: 'FEE-2026-03',
      studentId: 'STU-101',
      title: 'End-Semester Examination Fee',
      category: 'Examination',
      amount: 3500,
      dueDate: '2026-12-05',
      paidDate: null,
      status: 'Pending',
      receiptNo: null,
    },
    {
      id: 'FEE-2026-04',
      studentId: 'STU-101',
      title: 'Annual TechFest & Innovation Lab Fee',
      category: 'Activity',
      amount: 1800,
      dueDate: '2026-12-12',
      paidDate: null,
      status: 'Pending',
      receiptNo: null,
    },
  ];

  STARTER_STUDENTS.slice(1).forEach((st, idx) => {
    const seqNum = idx + 2;
    if (st.feeStatus === 'Paid') {
      fees.push({
        id: `FEE-2026-${String(seqNum).padStart(2, '0')}A`,
        studentId: st.id,
        title: `${st.course} — Sem ${st.semester} Tuition Fee`,
        category: 'Academic',
        amount: st.totalFee,
        dueDate: '2026-08-10',
        paidDate: '2026-08-06',
        status: 'Paid',
        receiptNo: `RCPT-${89000 + seqNum}`,
      });
    } else {
      fees.push(
        {
          id: `FEE-2026-${String(seqNum).padStart(2, '0')}A`,
          studentId: st.id,
          title: `${st.course} — Paid Installment`,
          category: 'Academic',
          amount: st.paidAmount,
          dueDate: '2026-08-10',
          paidDate: '2026-08-09',
          status: 'Paid',
          receiptNo: `RCPT-${89000 + seqNum}`,
        },
        {
          id: `FEE-2026-${String(seqNum).padStart(2, '0')}B`,
          studentId: st.id,
          title: `${st.course} — Remaining Tuition Balance`,
          category: 'Academic',
          amount: st.totalFee - st.paidAmount,
          dueDate: '2026-12-10',
          paidDate: null,
          status: 'Pending',
          receiptNo: null,
        }
      );
    }
  });

  let seq = 201;
  for (const spec of CLASS_BLUEPRINTS) {
    const batches = [
      {
        id: 'odd',
        shortCode: 'A',
        targetCount: spec.oddCount,
        semesters: Array.from({ length: spec.maxSem }, (_, i) => i + 1).filter((s) => s % 2 === 1),
      },
      {
        id: 'even',
        shortCode: 'B',
        targetCount: spec.evenCount,
        semesters: Array.from({ length: spec.maxSem }, (_, i) => i + 1).filter((s) => s % 2 === 0),
      },
    ];

    for (const batch of batches) {
      const existingInClass = STARTER_STUDENTS.filter(
        (s) => s.course === spec.course && s.batch === batch.id
      ).length;
      const toGenerate = Math.max(0, batch.targetCount - existingInClass);

      for (let idx = 0; idx < toGenerate; idx += 1) {
        const rosterNum = existingInClass + idx + 1;
        const idNum = String(seq).padStart(3, '0');
        const id = `STU-${idNum}`;
        const first = FIRST_NAMES[(seq * 7 + idx * 3) % FIRST_NAMES.length];
        const last = LAST_NAMES[(seq * 11 + idx * 5) % LAST_NAMES.length];
        const name = `${first} ${last}`;
        const semester = batch.semesters[(idx + existingInClass) % batch.semesters.length];
        const section = rosterNum % 2 === 1 ? 'A' : 'B';
        const roll = `${spec.code}${batch.shortCode}2026${String(rosterNum).padStart(2, '0')}`;
        const slug = `${first}.${last}.${idNum}`.toLowerCase().replace(/[^a-z0-9.]/g, '');
        const instituteEmail = `${slug}@smartcampus.edu.in`;

        const totalFee = spec.course.startsWith('M.Tech')
          ? 82000
          : spec.course.startsWith('Diploma')
          ? 42000
          : 68500;
        const feePattern = seq % 5;
        const paidAmount =
          feePattern === 0 ? 0 : feePattern === 1 ? Math.round(totalFee * 0.5) : totalFee;
        const feeStatus =
          paidAmount >= totalFee ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';
        const cgpa = Number((6.7 + ((seq * 13 + idx * 7) % 30) * 0.1).toFixed(2));
        const phoneMid = String(10000 + ((seq * 7919) % 89999)).padStart(5, '0');
        const phoneEnd = String(10000 + ((seq * 4127) % 89999)).padStart(5, '0');

        const attendance = spec.subjects.map((subj, sIdx) => {
          const total = 36 + ((seq + sIdx) % 5);
          const isAtRisk = seq % 11 === 0 && sIdx === 0;
          const targetPct = isAtRisk ? 66 + (seq % 7) : 78 + ((seq * 3 + sIdx * 5) % 19);
          const attended = Math.min(total, Math.round((targetPct / 100) * total));
          const percentage = Math.round((attended / total) * 100);
          return {
            code: subj.code,
            subject: subj.subject,
            attended,
            total,
            percentage,
            weakUnit: percentage < 75 ? 'Unit 3: Core Problem Solving' : null,
            faculty: subj.faculty,
          };
        });

        students.push({
          id,
          name,
          roll,
          enrollmentNumber: roll,
          department: spec.department,
          course: spec.course,
          courseSemester: `${spec.course} - Sem ${semester}`,
          semester,
          batch: batch.id,
          section,
          status: 'Active',
          email: instituteEmail,
          instituteEmail,
          phone: `+91 98${phoneMid.slice(0, 3)} ${phoneEnd}`,
          cgpa,
          mentor: spec.mentors[idx % spec.mentors.length],
          hostel: HOSTELS[(seq + idx) % HOSTELS.length],
          totalFee,
          paidAmount,
          feeStatus,
          attendance,
        });

        if (feeStatus === 'Paid') {
          fees.push({
            id: `FEE-${idNum}-1`,
            studentId: id,
            title: `${spec.course} — Sem ${semester} Tuition Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate: '2026-08-15',
            paidDate: '2026-08-11',
            status: 'Paid',
            receiptNo: `RCPT-${90000 + seq}`,
          });
        } else if (feeStatus === 'Partial') {
          fees.push(
            {
              id: `FEE-${idNum}-1`,
              studentId: id,
              title: `${spec.course} — Paid Installment`,
              category: 'Academic',
              amount: paidAmount,
              dueDate: '2026-08-15',
              paidDate: '2026-08-12',
              status: 'Paid',
              receiptNo: `RCPT-${90000 + seq}`,
            },
            {
              id: `FEE-${idNum}-2`,
              studentId: id,
              title: `${spec.course} — Remaining Fee Balance`,
              category: 'Academic',
              amount: totalFee - paidAmount,
              dueDate: '2026-12-15',
              paidDate: null,
              status: 'Pending',
              receiptNo: null,
            }
          );
        } else {
          fees.push({
            id: `FEE-${idNum}-1`,
            studentId: id,
            title: `${spec.course} — Sem ${semester} Tuition Fee`,
            category: 'Academic',
            amount: totalFee,
            dueDate: '2026-12-15',
            paidDate: null,
            status: 'Pending',
            receiptNo: null,
          });
        }

        seq += 1;
      }
    }
  }

  return { students, fees };
}

const FACULTY_DIRECTORY = {
  'FAC-201': { id: 'FAC-201', name: 'Prof. Rajesh Mehta', department: 'Computer Science' },
  'FAC-001': { id: 'FAC-001', name: 'Dr. Meera Krishnan', department: 'Computer Science' },
  'FAC-002': { id: 'FAC-002', name: 'Prof. Rajesh Verma', department: 'Computer Science' },
  'FAC-003': { id: 'FAC-003', name: 'Dr. Ananya Deshmukh', department: 'Information Technology' },
  'FAC-005': { id: 'FAC-005', name: 'Prof. Siddharth Joshi', department: 'Information Technology' },
  'FAC-006': { id: 'FAC-006', name: 'Dr. Priya Nair', department: 'Information Technology' },
  'FAC-004': { id: 'FAC-004', name: 'Prof. Vikramaditya Nair', department: 'Electronics & Comm.' },
  'FAC-007': { id: 'FAC-007', name: 'Dr. Kavita Kulkarni', department: 'Electronics & Comm.' },
  'FAC-008': { id: 'FAC-008', name: 'Prof. Arvind Rao', department: 'Electronics & Comm.' },
  'FAC-009': { id: 'FAC-009', name: 'Dr. Harish Deshpande', department: 'Mechanical Engineering' },
  'FAC-010': { id: 'FAC-010', name: 'Prof. Nitin Gokhale', department: 'Mechanical Engineering' },
  'FAC-011': { id: 'FAC-011', name: 'Dr. Sunita Patil', department: 'Mechanical Engineering' },
  'FAC-012': { id: 'FAC-012', name: 'Dr. Rameshwar Iyer', department: 'Civil Engineering' },
  'FAC-013': { id: 'FAC-013', name: 'Prof. Snehal Bhosale', department: 'Civil Engineering' },
  'FAC-014': { id: 'FAC-014', name: 'Dr. Vivek Joshi', department: 'Civil Engineering' },
};

const DEPT_ROOMS = {
  'Computer Science': {
    lecture: ['LH-301', 'LH-302', 'LH-204', 'LH-205', 'BCA-202'],
    lab: ['Lab-2 (CS Block)', 'Lab-4 (Systems)', 'AI-Lab 1', 'BCA-Lab 2'],
  },
  'Information Technology': {
    lecture: ['TP-108', 'TP-201', 'TP-204', 'TP-304', 'TP-305', 'LH-302'],
    lab: ['Lab-1 (Tech Park)', 'Cloud-Lab 2', 'DS-Analytics Lab'],
  },
  'Electronics & Comm.': {
    lecture: ['EC-301', 'EC-302', 'EC-304', 'EE-104', 'EE-105', 'LH-301'],
    lab: ['VLSI-Lab 1', 'DSP-Lab 2', 'Power-Lab 1'],
  },
  'Mechanical Engineering': {
    lecture: ['ME-201', 'ME-202', 'ME-203', 'MX-105', 'MX-106'],
    lab: ['CAD-Lab', 'Robotics-Lab', 'Thermal-Lab', 'Mechatronics-Lab'],
  },
  'Civil Engineering': {
    lecture: ['CE-101', 'CE-102', 'CE-103', 'CE-104'],
    lab: ['Geo-Lab', 'Struct-Lab', 'CAD-Studio-C', 'Survey-Lab'],
  },
};

const COURSE_CURRICULUM = [
  {
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    semesters: {
      1: [
        { code: 'CS101', subject: 'Programming in C & Problem Solving', facultyId: 'FAC-001', topic: 'Pointers, Recursion & Dynamic Memory' },
        { code: 'CS102', subject: 'Digital Logic & Discrete Math', facultyId: 'FAC-201', topic: 'Boolean Algebra, K-Maps & Combinational Circuits' },
      ],
      2: [
        { code: 'CS201', subject: 'Object-Oriented Programming in C++', facultyId: 'FAC-002', topic: 'Polymorphism, Templates & STL Containers' },
        { code: 'CS202', subject: 'Data Structures Foundation', facultyId: 'FAC-001', topic: 'Linear Lists, Stacks, Queues & Binary Trees' },
      ],
      3: [
        { code: 'CS301', subject: 'Discrete Structures & Automata', facultyId: 'FAC-001', topic: 'DFA/NFA Equivalence, CFGs & Graph Theory' },
        { code: 'CS302', subject: 'Object-Oriented Design in Java', facultyId: 'FAC-002', topic: 'SOLID Principles, Generics & Concurrency' },
      ],
      4: [
        { code: 'CS401', subject: 'Computer Organization & Architecture', facultyId: 'FAC-201', topic: 'Pipelining, Cache Coherence & RISC-V ISA' },
        { code: 'CS402', subject: 'Design & Analysis of Algorithms', facultyId: 'FAC-001', topic: 'Divide & Conquer, Greedy & Dynamic Programming' },
      ],
      5: [
        { code: 'CS501', subject: 'Data Structures & Algorithms', facultyId: 'FAC-001', topic: 'AVL Trees, B-Trees & Shortest Path Graphs' },
        { code: 'CS502', subject: 'Operating Systems', facultyId: 'FAC-201', topic: 'CPU Scheduling, Virtual Memory & Deadlocks' },
      ],
      6: [
        { code: 'CS601', subject: 'Compiler Design & Formal Languages', facultyId: 'FAC-201', topic: 'LL(1)/LALR Parsing & Three-Address Code' },
        { code: 'CS602', subject: 'Distributed Systems & Cloud', facultyId: 'FAC-002', topic: 'Raft Consensus, Vector Clocks & Sharding' },
      ],
      7: [
        { code: 'CS701', subject: 'Machine Learning & Pattern Recognition', facultyId: 'FAC-002', topic: 'SVM Kernels, Ensemble Trees & Regularization' },
        { code: 'CS702', subject: 'Cryptography & Network Security', facultyId: 'FAC-201', topic: 'AES, RSA Signatures & TLS Handshake Protocols' },
      ],
      8: [
        { code: 'CS801', subject: 'High-Performance Parallel Computing', facultyId: 'FAC-201', topic: 'OpenMP, MPI Collectives & CUDA Kernels' },
        { code: 'CS802', subject: 'Cloud-Native Capstone Architecture', facultyId: 'FAC-001', topic: 'Multi-Region Resiliency & Observability' },
      ],
    },
  },
  {
    department: 'Computer Science',
    course: 'M.Tech AI & Machine Learning',
    semesters: {
      1: [
        { code: 'AI101', subject: 'Statistical Foundations for AI', facultyId: 'FAC-002', topic: 'Bayesian Estimation, MLE & Hypothesis Testing' },
        { code: 'AI102', subject: 'Convex Optimization & Linear Algebra', facultyId: 'FAC-001', topic: 'SVD, KKT Conditions & Stochastic Gradient Descent' },
      ],
      2: [
        { code: 'AI201', subject: 'Probabilistic Graphical Models', facultyId: 'FAC-002', topic: 'Markov Random Fields & Variational Inference' },
        { code: 'AI202', subject: 'Reinforcement Learning & Control', facultyId: 'FAC-001', topic: 'MDP Policy Iteration, Q-Learning & PPO' },
      ],
      3: [
        { code: 'AI301', subject: 'Deep Learning & Neural Networks', facultyId: 'FAC-002', topic: 'Transformers, ResNets & Attention Mechanisms' },
        { code: 'AI302', subject: 'Natural Language Processing & LLMs', facultyId: 'FAC-001', topic: 'Tokenization, LoRA Fine-Tuning & RAG Evaluation' },
      ],
      4: [
        { code: 'AI401', subject: 'MLOps & Scalable Model Deployment', facultyId: 'FAC-201', topic: 'ONNX Quantization, Feature Stores & Drift Alerts' },
        { code: 'AI402', subject: 'Generative Vision & Thesis Seminar', facultyId: 'FAC-002', topic: 'Latent Diffusion Models & Multimodal Alignment' },
      ],
    },
  },
  {
    department: 'Computer Science',
    course: 'BCA',
    semesters: {
      1: [
        { code: 'BCA101', subject: 'Fundamentals of Computing & C', facultyId: 'FAC-201', topic: 'Control Flow, Arrays, Functions & File I/O' },
        { code: 'BCA102', subject: 'Web Foundations (HTML/CSS/JS)', facultyId: 'FAC-002', topic: 'Semantic HTML5, Flexbox/Grid & DOM Events' },
      ],
      2: [
        { code: 'BCA201', subject: 'Relational Databases & SQL', facultyId: 'FAC-001', topic: 'Joins, Subqueries, Views & Normalization' },
        { code: 'BCA202', subject: 'Data Structures Using Python', facultyId: 'FAC-201', topic: 'Lists, Dictionaries, Trees & Graph BFS/DFS' },
      ],
      3: [
        { code: 'BCA301', subject: 'Web Application Development', facultyId: 'FAC-002', topic: 'React Hooks, Express REST APIs & MongoDB CRUD' },
        { code: 'BCA302', subject: 'Java Programming & JDBC', facultyId: 'FAC-001', topic: 'Collections Framework, Streams & PreparedStatements' },
      ],
      4: [
        { code: 'BCA401', subject: 'Python & Automation Scripting', facultyId: 'FAC-201', topic: 'CLI Tooling, Async Requests & Pandas Pipelines' },
        { code: 'BCA402', subject: 'Software Testing & QA', facultyId: 'FAC-001', topic: 'Unit Testing, Boundary Analysis & CI Pipelines' },
      ],
      5: [
        { code: 'BCA501', subject: 'Full-Stack React & Node.js', facultyId: 'FAC-002', topic: 'JWT Sessions, State Patterns & Query Caching' },
        { code: 'BCA502', subject: 'Mobile App Development', facultyId: 'FAC-201', topic: 'Cross-Platform Navigation & Offline Storage' },
      ],
      6: [
        { code: 'BCA601', subject: 'Cloud Deployment & DevOps Basics', facultyId: 'FAC-002', topic: 'Docker Containers, Reverse Proxies & TLS' },
        { code: 'BCA602', subject: 'Capstone Software Project', facultyId: 'FAC-001', topic: 'System Design Review & Production Acceptance' },
      ],
    },
  },
  {
    department: 'Information Technology',
    course: 'B.Tech Information Technology',
    semesters: {
      1: [
        { code: 'IT101', subject: 'Structured Programming & Unix', facultyId: 'FAC-003', topic: 'Shell Scripting, Process Pipes & C Modularity' },
        { code: 'IT102', subject: 'Web Markup & Scripting', facultyId: 'FAC-005', topic: 'Accessible Markup, Responsive CSS & ES Modules' },
      ],
      2: [
        { code: 'IT201', subject: 'Object-Oriented Software Design', facultyId: 'FAC-005', topic: 'Design Patterns, UML Diagrams & Exception Safety' },
        { code: 'IT202', subject: 'Discrete Math for Computing', facultyId: 'FAC-006', topic: 'Predicate Logic, Combinatorics & Recurrences' },
      ],
      3: [
        { code: 'IT301', subject: 'Data Structures & File Systems', facultyId: 'FAC-003', topic: 'Tries, B+ Trees, Hashing & Sequential Files' },
        { code: 'IT302', subject: 'Computer Systems & Networks', facultyId: 'FAC-006', topic: 'TCP/IP Sockets, DNS Resolution & Memory Paging' },
      ],
      4: [
        { code: 'IT401', subject: 'Web Technologies & Cloud', facultyId: 'FAC-003', topic: 'Docker Compose, REST Services & Reverse Proxies' },
        { code: 'IT402', subject: 'Information Security', facultyId: 'FAC-006', topic: 'OWASP Top 10, RBAC & Public Key Infrastructure' },
      ],
      5: [
        { code: 'CS503', subject: 'Database Management Systems', facultyId: 'FAC-003', topic: 'BCNF Decomposition, Locking & Query Optimization' },
        { code: 'IT502', subject: 'Service-Oriented Architecture', facultyId: 'FAC-005', topic: 'API Gateways, OpenAPI Contracts & Rate Limiting' },
      ],
      6: [
        { code: 'IT601', subject: 'Distributed Microservices', facultyId: 'FAC-005', topic: 'Saga Patterns, Circuit Breakers & Service Mesh' },
        { code: 'IT602', subject: 'Big Data Analytics & Spark', facultyId: 'FAC-006', topic: 'MapReduce, Spark DataFrames & Partition Tuning' },
      ],
      7: [
        { code: 'IT701', subject: 'Site Reliability & Kubernetes', facultyId: 'FAC-005', topic: 'Pods, Autoscaling, SLO Error Budgets & Prometheus' },
        { code: 'IT702', subject: 'Applied Cryptography & Zero-Trust', facultyId: 'FAC-006', topic: 'mTLS Identities, JWT Key Rotation & Vaults' },
      ],
      8: [
        { code: 'IT801', subject: 'Enterprise Systems Integration', facultyId: 'FAC-003', topic: 'Change Data Capture, ETL & ERP Connectors' },
        { code: 'IT802', subject: 'Cloud Security Audit Project', facultyId: 'FAC-006', topic: 'IAM Least Privilege & Threat Modeling' },
      ],
    },
  },
  {
    department: 'Information Technology',
    course: 'MCA',
    semesters: {
      1: [
        { code: 'MCA101', subject: 'Advanced Data Structures', facultyId: 'FAC-003', topic: 'Segment Trees, Fenwick Trees & Disjoint Sets' },
        { code: 'MCA102', subject: 'Modern Operating Systems', facultyId: 'FAC-005', topic: 'Linux cgroups, Namespaces & Virtualization' },
      ],
      2: [
        { code: 'MCA201', subject: 'Enterprise Java & Spring Boot', facultyId: 'FAC-005', topic: 'Dependency Injection, JPA & Transaction Boundaries' },
        { code: 'MCA202', subject: 'Data Warehousing & Mining', facultyId: 'FAC-006', topic: 'Star Schemas, OLAP Cubes & Association Rules' },
      ],
      3: [
        { code: 'MCA301', subject: 'Enterprise Cloud Architecture', facultyId: 'FAC-005', topic: 'Event-Driven Sagas, CQRS & Idempotent Messaging' },
        { code: 'MCA302', subject: 'Distributed Database Systems', facultyId: 'FAC-003', topic: 'Consistent Hashing, Paxos & Read Replicas' },
      ],
      4: [
        { code: 'MCA401', subject: 'DevSecOps & Container Security', facultyId: 'FAC-006', topic: 'SBOM Scanning, Signed Images & Policy Gates' },
        { code: 'MCA402', subject: 'GraphQL & Event-Driven APIs', facultyId: 'FAC-005', topic: 'Schema Federation, DataLoader & WebSockets' },
      ],
      5: [
        { code: 'MCA501', subject: 'AI Engineering for Enterprise', facultyId: 'FAC-006', topic: 'Vector Indexing, Guardrails & Prompt Evaluation' },
        { code: 'MCA502', subject: 'Cloud FinOps & Observability', facultyId: 'FAC-003', topic: 'OpenTelemetry Traces & Cost Attribution' },
      ],
      6: [
        { code: 'MCA601', subject: 'Production Architecture Capstone', facultyId: 'FAC-005', topic: 'Load Testing, Chaos Drills & Disaster Recovery' },
        { code: 'MCA602', subject: 'Information Governance & Compliance', facultyId: 'FAC-003', topic: 'Data Retention, Audit Trails & Privacy Controls' },
      ],
    },
  },
  {
    department: 'Information Technology',
    course: 'B.Sc Data Science',
    semesters: {
      1: [
        { code: 'DS101', subject: 'Python for Data Analysis', facultyId: 'FAC-006', topic: 'NumPy Vectorization, Pandas DataFrames & Cleaning' },
        { code: 'DS102', subject: 'Probability & Descriptive Statistics', facultyId: 'FAC-003', topic: 'Random Variables, Distributions & Bayes Rule' },
      ],
      2: [
        { code: 'DS201', subject: 'Linear Algebra & Vector Calculus', facultyId: 'FAC-006', topic: 'Eigenvalues, Matrix Projections & Gradients' },
        { code: 'DS202', subject: 'SQL & Relational Data Modeling', facultyId: 'FAC-003', topic: 'Window Functions, CTEs & Analytical Queries' },
      ],
      3: [
        { code: 'DS301', subject: 'Statistical Learning & Python', facultyId: 'FAC-006', topic: 'Bias-Variance Tradeoff, Ridge/Lasso & k-Fold CV' },
        { code: 'DS302', subject: 'Data Visualization & Storytelling', facultyId: 'FAC-005', topic: 'Multivariate Plots, Dashboards & Color Encoding' },
      ],
      4: [
        { code: 'DS401', subject: 'Supervised Machine Learning', facultyId: 'FAC-006', topic: 'Random Forests, XGBoost & ROC-AUC Calibration' },
        { code: 'DS402', subject: 'NoSQL & Streaming Pipelines', facultyId: 'FAC-005', topic: 'Document Stores, Windowed Aggregations & Kafka' },
      ],
      5: [
        { code: 'DS501', subject: 'Time-Series Forecasting & Econometrics', facultyId: 'FAC-006', topic: 'ARIMA, Stationarity Tests & Seasonal Decomposition' },
        { code: 'DS502', subject: 'Cloud Data Lakes & ETL', facultyId: 'FAC-003', topic: 'Parquet Partitioning, dbt Models & Lineage' },
      ],
      6: [
        { code: 'DS601', subject: 'Applied Deep Learning & NLP', facultyId: 'FAC-006', topic: 'Embeddings, Text Classification & Fine-Tuning' },
        { code: 'DS602', subject: 'Data Science Industry Capstone', facultyId: 'FAC-005', topic: 'A/B Experimentation & Business Impact Metrics' },
      ],
    },
  },
  {
    department: 'Electronics & Comm.',
    course: 'B.Tech Electronics & Comm.',
    semesters: {
      1: [
        { code: 'EC101', subject: 'Basic Electronics & Circuit Theory', facultyId: 'FAC-007', topic: 'Thevenin/Norton Theorems, Diodes & BJT Biasing' },
        { code: 'EC102', subject: 'Engineering Electromagnetics', facultyId: 'FAC-008', topic: 'Maxwell Equations, Gauss Law & Wave Propagation' },
      ],
      2: [
        { code: 'EC201', subject: 'Analog Electronic Circuits', facultyId: 'FAC-004', topic: 'Op-Amp Feedback, Oscillators & Differential Amps' },
        { code: 'EC202', subject: 'Digital System Design & Verilog', facultyId: 'FAC-007', topic: 'FSM Synthesis, Flip-Flops & Testbench Simulation' },
      ],
      3: [
        { code: 'EC301', subject: 'Signals & Linear Systems', facultyId: 'FAC-004', topic: 'Fourier Series, Laplace Transforms & LTI Stability' },
        { code: 'EC302', subject: 'Electronic Instrumentation', facultyId: 'FAC-008', topic: 'Bridge Circuits, DAC/ADC Resolution & Transducers' },
      ],
      4: [
        { code: 'EC401', subject: 'Microcontrollers & Interfacing', facultyId: 'FAC-007', topic: 'ARM GPIO, Timers, PWM, SPI & I2C Protocols' },
        { code: 'EC402', subject: 'Analog & Digital Communication', facultyId: 'FAC-004', topic: 'AM/FM Modulation, QPSK & Matched Filter SNR' },
      ],
      5: [
        { code: 'EC501', subject: 'Digital Signal Processing', facultyId: 'FAC-004', topic: 'DFT/FFT Butterfly, FIR Windows & IIR Bilinear' },
        { code: 'CS504', subject: 'Computer Networks', facultyId: 'FAC-004', topic: 'VLSM Subnetting, OSPF Routing & TCP Congestion' },
      ],
      6: [
        { code: 'EC601', subject: 'VLSI Circuit Design & CMOS', facultyId: 'FAC-007', topic: 'CMOS Inverter Delay, Stick Diagrams & Static Timing' },
        { code: 'EC602', subject: 'Wireless & 5G Mobile Networks', facultyId: 'FAC-004', topic: 'OFDM Subcarriers, MIMO Diversity & Link Budgets' },
      ],
      7: [
        { code: 'EC701', subject: 'RF & Microwave Engineering', facultyId: 'FAC-008', topic: 'Smith Chart Impedance Matching & S-Parameters' },
        { code: 'EC702', subject: 'Optical Fiber Communication', facultyId: 'FAC-004', topic: 'WDM Links, Dispersion Limits & Photodetectors' },
      ],
      8: [
        { code: 'EC801', subject: 'IoT Edge Hardware Design', facultyId: 'FAC-007', topic: 'BLE/LoRaWAN Power Budgets & PCB Layout Rules' },
        { code: 'EC802', subject: 'Satellite & Radar Systems', facultyId: 'FAC-008', topic: 'Doppler Processing, Link Margin & Phased Arrays' },
      ],
    },
  },
  {
    department: 'Electronics & Comm.',
    course: 'M.Tech Embedded Systems',
    semesters: {
      1: [
        { code: 'ES101', subject: 'Embedded C & ARM Cortex-M Architecture', facultyId: 'FAC-007', topic: 'NVIC Interrupts, Memory Maps & DMA Transfers' },
        { code: 'ES102', subject: 'System-on-Chip Verification', facultyId: 'FAC-004', topic: 'SystemVerilog Assertions, UVM & Coverage Closure' },
      ],
      2: [
        { code: 'ES201', subject: 'Embedded Linux & Device Drivers', facultyId: 'FAC-007', topic: 'Device Tree Overlays, Kernel Modules & ioctl' },
        { code: 'ES202', subject: 'Low-Power ASIC Design', facultyId: 'FAC-008', topic: 'Clock Gating, DVFS Domains & Leakage Control' },
      ],
      3: [
        { code: 'ES301', subject: 'Real-Time Embedded RTOS', facultyId: 'FAC-007', topic: 'FreeRTOS RMS Scheduling, Mutexes & ISR Deferral' },
        { code: 'ES302', subject: 'FPGA Prototyping & HLS', facultyId: 'FAC-004', topic: 'AXI4-Stream Pipelines & BRAM Resource Balancing' },
      ],
      4: [
        { code: 'ES401', subject: 'Automotive CAN-FD & Safety-Critical Systems', facultyId: 'FAC-008', topic: 'ISO 26262 ASIL Watchdogs & Deterministic Buses' },
        { code: 'ES402', subject: 'Edge AI Hardware Accelerators', facultyId: 'FAC-007', topic: 'INT8 Systolic Arrays & TinyML Inference Latency' },
      ],
    },
  },
  {
    department: 'Electronics & Comm.',
    course: 'B.Tech Electrical Engineering',
    semesters: {
      1: [
        { code: 'EE101', subject: 'DC & AC Circuit Analysis', facultyId: 'FAC-008', topic: 'Nodal Mesh Equations, Phasors & Three-Phase Power' },
        { code: 'EE102', subject: 'Electrical Measurements & Sensors', facultyId: 'FAC-007', topic: 'Wattmeter Calibration, CTs/PTs & Error Analysis' },
      ],
      2: [
        { code: 'EE201', subject: 'Electromagnetic Field Theory', facultyId: 'FAC-008', topic: 'Biot-Savart Law, Inductance & Boundary Conditions' },
        { code: 'EE202', subject: 'Transformers & DC Machines', facultyId: 'FAC-004', topic: 'Equivalent Circuit Tests, Voltage Regulation & Torque' },
      ],
      3: [
        { code: 'EE301', subject: 'Synchronous & Induction Machines', facultyId: 'FAC-008', topic: 'Slip-Torque Curves, V-Curves & Speed Control' },
        { code: 'EE302', subject: 'Network Synthesis & Filters', facultyId: 'FAC-004', topic: 'Two-Port Z/Y/ABCD Parameters & Foster Synthesis' },
      ],
      4: [
        { code: 'EE401', subject: 'Control Systems Engineering', facultyId: 'FAC-008', topic: 'Root Locus, Bode Stability Margins & PID Tuning' },
        { code: 'EE402', subject: 'Power Generation & Transmission', facultyId: 'FAC-007', topic: 'Sag-Tension, Corona Loss & Per-Unit Load Flow' },
      ],
      5: [
        { code: 'EE501', subject: 'Power Electronics & Drives', facultyId: 'FAC-008', topic: 'Buck/Boost Converters, SPWM Inverters & THD' },
        { code: 'EE502', subject: 'Power System Protection & Switchgear', facultyId: 'FAC-004', topic: 'IDMT Overcurrent Relays, Distance Zones & SF6' },
      ],
      6: [
        { code: 'EE601', subject: 'High-Voltage & HVDC Engineering', facultyId: 'FAC-008', topic: 'Impulse Generators, Insulation Breakdown & HVDC Links' },
        { code: 'EE602', subject: 'Smart Grid & Renewable Integration', facultyId: 'FAC-007', topic: 'MPPT Solar Inverters, PMUs & Grid Synchronization' },
      ],
      7: [
        { code: 'EE701', subject: 'Electric Vehicle Powertrains', facultyId: 'FAC-008', topic: 'PMSM Field-Oriented Control & BMS Balancing' },
        { code: 'EE702', subject: 'Industrial SCADA & Telemetry', facultyId: 'FAC-004', topic: 'IEC 61850 Substations, Modbus & RTU Interlocks' },
      ],
      8: [
        { code: 'EE801', subject: 'Microgrid Energy Storage Systems', facultyId: 'FAC-008', topic: 'Islanded Droop Control & BESS Dispatch' },
        { code: 'EE802', subject: 'Grid Stability & FACTS Project', facultyId: 'FAC-007', topic: 'STATCOM Voltage Support & Transient Stability' },
      ],
    },
  },
  {
    department: 'Mechanical Engineering',
    course: 'B.Tech Mechanical Engineering',
    semesters: {
      1: [
        { code: 'ME101', subject: 'Engineering Mechanics & Statics', facultyId: 'FAC-009', topic: 'Free-Body Diagrams, Trusses & Moment of Inertia' },
        { code: 'ME102', subject: 'Engineering Graphics & CAD', facultyId: 'FAC-010', topic: 'Orthographic Projections, Isometric Views & GD&T' },
      ],
      2: [
        { code: 'ME201', subject: 'Strength of Materials', facultyId: 'FAC-009', topic: 'Bending Moment Diagrams, Torsion & Mohr Circle' },
        { code: 'ME202', subject: 'Manufacturing Processes & Metrology', facultyId: 'FAC-010', topic: 'Metal Cutting Mechanics, Casting & Fit Tolerances' },
      ],
      3: [
        { code: 'ME301', subject: 'Engineering Thermodynamics', facultyId: 'FAC-009', topic: 'First/Second Laws, Entropy & Ideal Gas Cycles' },
        { code: 'ME302', subject: 'Material Science & Metallurgy', facultyId: 'FAC-011', topic: 'Iron-Carbon Phase Diagrams, TTT & Heat Treatment' },
      ],
      4: [
        { code: 'ME401', subject: 'Kinematics of Machinery', facultyId: 'FAC-009', topic: 'Four-Bar Linkages, Cam Profiles & Gear Trains' },
        { code: 'ME402', subject: 'Applied Fluid Dynamics', facultyId: 'FAC-011', topic: 'Navier-Stokes, Boundary Layers & Pipe Networks' },
      ],
      5: [
        { code: 'ME501', subject: 'Thermodynamics & Heat Transfer', facultyId: 'FAC-009', topic: 'Rankine Cycles, Composite Conduction & Convection' },
        { code: 'ME502', subject: 'CAD/CAM & CNC Systems', facultyId: 'FAC-010', topic: 'Bezier Curves, G-Code Toolpaths & Post-Processors' },
      ],
      6: [
        { code: 'ME601', subject: 'Machine Design & Tribology', facultyId: 'FAC-010', topic: 'Fatigue S-N Curves, Shaft Sizing & Bearing Life' },
        { code: 'ME602', subject: 'Internal Combustion & Turbomachinery', facultyId: 'FAC-009', topic: 'Turbocharger Matching, Combustion & Velocity Triangles' },
      ],
      7: [
        { code: 'ME701', subject: 'Finite Element Analysis in Design', facultyId: 'FAC-010', topic: '2D CST Elements, Mesh Convergence & Modal Analysis' },
        { code: 'ME702', subject: 'Refrigeration & HVAC Systems', facultyId: 'FAC-011', topic: 'VCR Cycles, Psychrometric Charts & Cooling Loads' },
      ],
      8: [
        { code: 'ME801', subject: 'Additive Manufacturing & 3D Printing', facultyId: 'FAC-010', topic: 'SLM Metal Sintering, Topology Optimization & DFM' },
        { code: 'ME802', subject: 'Renewable Thermal Energy Systems', facultyId: 'FAC-009', topic: 'Solar Concentrators, Biomass & Waste-Heat Recovery' },
      ],
    },
  },
  {
    department: 'Mechanical Engineering',
    course: 'M.Tech CAD/CAM & Robotics',
    semesters: {
      1: [
        { code: 'MR101', subject: 'Computational Geometry & CAD Modeling', facultyId: 'FAC-010', topic: 'NURBS Surfaces, B-Rep Kernels & Boolean Ops' },
        { code: 'MR102', subject: 'Advanced Solid Mechanics', facultyId: 'FAC-009', topic: 'Stress Tensors, Yield Criteria & Energy Methods' },
      ],
      2: [
        { code: 'MR201', subject: 'CNC Toolpath Generation & CAM', facultyId: 'FAC-010', topic: '5-Axis Sculptured Milling & Collision Avoidance' },
        { code: 'MR202', subject: 'Mechatronic Actuators & Servo Drives', facultyId: 'FAC-011', topic: 'Harmonic Drives, Brushless Servos & Closed Loops' },
      ],
      3: [
        { code: 'MR301', subject: 'Industrial Robotics & Kinematics', facultyId: 'FAC-010', topic: 'DH Parameters, Jacobian Singularities & Trajectories' },
        { code: 'MR302', subject: 'Robot Vision & Path Planning', facultyId: 'FAC-011', topic: 'Stereo Calibration, RRT* & Force-Torque Control' },
      ],
      4: [
        { code: 'MR401', subject: 'Digital Twin & Smart Factory', facultyId: 'FAC-010', topic: 'OPC-UA Telemetry, OEE Simulation & Cell Layout' },
        { code: 'MR402', subject: 'Autonomous Cobot Systems Thesis', facultyId: 'FAC-009', topic: 'ISO/TS 15066 Safety & Compliant Manipulation' },
      ],
    },
  },
  {
    department: 'Mechanical Engineering',
    course: 'B.Tech Mechatronics',
    semesters: {
      1: [
        { code: 'MX101', subject: 'Mechanics & Workshop Practice', facultyId: 'FAC-009', topic: 'Force Equilibrium, Machining Fits & Fabrication' },
        { code: 'MX102', subject: 'Analog & Digital Circuits', facultyId: 'FAC-011', topic: 'Signal Conditioning Op-Amps & Logic Gate Timers' },
      ],
      2: [
        { code: 'MX201', subject: 'Signals, Transducers & Instrumentation', facultyId: 'FAC-011', topic: 'Strain Gauges, LVDTs, Encoders & DAQ Sampling' },
        { code: 'MX202', subject: 'Parametric 3D Modeling', facultyId: 'FAC-010', topic: 'Assembly Constraints, Sheet Metal & BOM Drawings' },
      ],
      3: [
        { code: 'MX301', subject: 'Microcontroller Systems for Robotics', facultyId: 'FAC-011', topic: 'PWM Motor H-Bridges, Quadrature Interrupts & UART' },
        { code: 'MX302', subject: 'Fluid Power & Pneumatics', facultyId: 'FAC-009', topic: 'Electro-Pneumatic Cascade Circuits & Servo Valves' },
      ],
      4: [
        { code: 'MX401', subject: 'Dynamics & Vibration Control', facultyId: 'FAC-009', topic: 'Damped SDOF Response, Resonance & Isolation Mounts' },
        { code: 'MX402', subject: 'Industrial Drives & Motion Control', facultyId: 'FAC-010', topic: 'Stepper Microstepping, VFDs & S-Curve Profiles' },
      ],
      5: [
        { code: 'MX501', subject: 'Sensors, Actuators & PLC Automation', facultyId: 'FAC-011', topic: 'IEC 61131-3 Ladder Logic, PID & 4-20 mA Loops' },
        { code: 'MX502', subject: 'Machine Vision & Embedded Control', facultyId: 'FAC-010', topic: 'Edge Detection, Fiducial Tracking & Defect Sorting' },
      ],
      6: [
        { code: 'MX601', subject: 'Autonomous Mobile Robotics', facultyId: 'FAC-010', topic: 'LiDAR SLAM, Odometry Fusion & Pure Pursuit' },
        { code: 'MX602', subject: 'SCADA & Factory Networking', facultyId: 'FAC-011', topic: 'PROFINET, EtherCAT Real-Time Rings & HMIs' },
      ],
      7: [
        { code: 'MX701', subject: 'Precision Mechatronic Design', facultyId: 'FAC-010', topic: 'Flexure Stages, Ball Screws & Thermal Drift' },
        { code: 'MX702', subject: 'Predictive Maintenance & IoT', facultyId: 'FAC-011', topic: 'FFT Bearing Diagnostics & MQTT Edge Gateways' },
      ],
      8: [
        { code: 'MX801', subject: 'Cyber-Physical Manufacturing', facultyId: 'FAC-010', topic: 'Flexible Manufacturing Cells & Digital Thread' },
        { code: 'MX802', subject: 'Mechatronics System Integration', facultyId: 'FAC-009', topic: 'HIL Verification, EMC Shielding & Commissioning' },
      ],
    },
  },
  {
    department: 'Civil Engineering',
    course: 'B.Tech Civil Engineering',
    semesters: {
      1: [
        { code: 'CE101', subject: 'Engineering Mechanics & Statics', facultyId: 'FAC-012', topic: 'Resultant Forces, Friction & Centroid Calculations' },
        { code: 'CE102', subject: 'Building Materials & Construction', facultyId: 'FAC-013', topic: 'OPC Cement Hydration, Aggregates & Brick Masonry' },
      ],
      2: [
        { code: 'CE201', subject: 'Plane & Geodetic Surveying', facultyId: 'FAC-014', topic: 'Theodolite Traversing, Tachometry & Leveling' },
        { code: 'CE202', subject: 'Fluid Mechanics for Civil', facultyId: 'FAC-013', topic: 'Hydrostatic Pressure, Venturimeters & Open Channels' },
      ],
      3: [
        { code: 'CE301', subject: 'Mechanics of Solids', facultyId: 'FAC-012', topic: 'Shear Force, Deflection of Beams & Buckling Columns' },
        { code: 'CE302', subject: 'Engineering Geology & Hydrology', facultyId: 'FAC-014', topic: 'Unit Hydrographs, Aquifers & Rock Mass Rating' },
      ],
      4: [
        { code: 'CE401', subject: 'Concrete Technology & Testing', facultyId: 'FAC-013', topic: 'IS 10262 Mix Design, Slump & Non-Destructive NDT' },
        { code: 'CE402', subject: 'Water Resources & Irrigation', facultyId: 'FAC-014', topic: 'Gravity Dam Stability, Spillways & Canal Lining' },
      ],
      5: [
        { code: 'CE501', subject: 'Structural Analysis & Design', facultyId: 'FAC-012', topic: 'Moment Distribution, Matrix Stiffness & RCC Slabs' },
        { code: 'CE502', subject: 'Geotechnical Engineering', facultyId: 'FAC-013', topic: 'Triaxial Shear, Terzaghi Consolidation & Slope Stability' },
      ],
      6: [
        { code: 'CE601', subject: 'Design of Steel & Composite Structures', facultyId: 'FAC-012', topic: 'IS 800 Bolted/Welded Girders & Plate Buckling' },
        { code: 'CE602', subject: 'Environmental & Wastewater Engineering', facultyId: 'FAC-013', topic: 'BOD Kinetics, Activated Sludge & Rapid Sand Filters' },
      ],
      7: [
        { code: 'CE701', subject: 'Foundation & Retaining Wall Design', facultyId: 'FAC-013', topic: 'Bearing Capacity, Pile Groups & Earth Pressure' },
        { code: 'CE702', subject: 'Urban Transit & Pavement Engineering', facultyId: 'FAC-014', topic: 'IRC Flexible/Rigid Pavements & Signal Timing' },
      ],
      8: [
        { code: 'CE801', subject: 'Earthquake-Resistant RCC Design', facultyId: 'FAC-012', topic: 'IS 1893 Base Shear, Ductile Detailing & Shear Walls' },
        { code: 'CE802', subject: 'Construction Project & BIM Management', facultyId: 'FAC-014', topic: 'CPM/PERT Crashing, Earned Value & 4D BIM' },
      ],
    },
  },
  {
    department: 'Civil Engineering',
    course: 'M.Tech Structural Engineering',
    semesters: {
      1: [
        { code: 'SE101', subject: 'Advanced Matrix Structural Analysis', facultyId: 'FAC-012', topic: '3D Space Frames, Static Condensation & P-Delta' },
        { code: 'SE102', subject: 'Theory of Elasticity & Plasticity', facultyId: 'FAC-013', topic: 'Airy Stress Functions, Torsion & Yield Line Theory' },
      ],
      2: [
        { code: 'SE201', subject: 'Structural Dynamics & Seismic Analysis', facultyId: 'FAC-012', topic: 'Modal Superposition, Response Spectra & Base Isolation' },
        { code: 'SE202', subject: 'Prestressed Concrete Bridges', facultyId: 'FAC-013', topic: 'Prestress Losses, Anchorage Zones & Box Girders' },
      ],
      3: [
        { code: 'SE301', subject: 'Finite Element Structural Modeling', facultyId: 'FAC-012', topic: 'Isoparametric Shell Elements & Nonlinear Pushover' },
        { code: 'SE302', subject: 'Soil-Structure Interaction', facultyId: 'FAC-013', topic: 'Winkler Springs, Raft Foundations & Dynamic Impedance' },
      ],
      4: [
        { code: 'SE401', subject: 'Tall Buildings & Wind Engineering', facultyId: 'FAC-012', topic: 'Outrigger Frames, Vortex Shedding & Tuned Dampers' },
        { code: 'SE402', subject: 'Structural Health Monitoring Thesis', facultyId: 'FAC-014', topic: 'Accelerometer Modal ID & Fiber Bragg Sensors' },
      ],
    },
  },
  {
    department: 'Civil Engineering',
    course: 'Diploma Civil Engineering',
    semesters: {
      1: [
        { code: 'DC101', subject: 'Applied Mechanics & Construction Tech', facultyId: 'FAC-012', topic: 'Coplanar Forces, Scaffolding & Formwork Systems' },
        { code: 'DC102', subject: 'Civil Engineering Drawing', facultyId: 'FAC-014', topic: 'Residential Plan, Elevation & Foundation Sections' },
      ],
      2: [
        { code: 'DC201', subject: 'Chain & Compass Surveying', facultyId: 'FAC-014', topic: 'Ranging Lines, Prismatic Compass & Local Attraction' },
        { code: 'DC202', subject: 'Building Construction & Masonry', facultyId: 'FAC-013', topic: 'English/Flemish Bonds, Damp-Proofing & Plastering' },
      ],
      3: [
        { code: 'DC301', subject: 'Surveying & AutoCAD Drafting', facultyId: 'FAC-014', topic: 'Total Station Traversing, Bowditch & DXF Contours' },
        { code: 'DC302', subject: 'Hydraulics & Irrigation Practice', facultyId: 'FAC-013', topic: 'Manning Formula, Weirs & Drip Irrigation Layouts' },
      ],
      4: [
        { code: 'DC401', subject: 'Concrete Mix Design & Lab Testing', facultyId: 'FAC-013', topic: 'Cube Compressive Strength, Workability & Admixtures' },
        { code: 'DC402', subject: 'Highway & Bridge Maintenance', facultyId: 'FAC-014', topic: 'Bituminous Resurfacing, Culverts & Drainage Checks' },
      ],
      5: [
        { code: 'DC501', subject: 'Estimating, Costing & Quantity Survey', facultyId: 'FAC-012', topic: 'Centre-Line Method, Bar Bending & Rate Analysis' },
        { code: 'DC502', subject: 'Public Health & Plumbing Systems', facultyId: 'FAC-013', topic: 'Water Distribution Loops, Traps & Septic Tanks' },
      ],
      6: [
        { code: 'DC601', subject: 'Site Supervision & Safety Practice', facultyId: 'FAC-014', topic: 'Quality Checklists, PPE Compliance & Site Logs' },
        { code: 'DC602', subject: 'RCC Detailing & Field Project', facultyId: 'FAC-012', topic: 'Beam/Column Stirrup Schedules & Layout Marking' },
      ],
    },
  },
];

function parseSeedTimeMinutes(part = '', fallbackMeridiem = '') {
  const m = String(part).trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let hours = Number(m[1]);
  const mins = Number(m[2]);
  const meridiem = (m[3] || fallbackMeridiem || '').toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

function parseSeedTimeRange(timeStr = '') {
  const parts = String(timeStr || '').trim().split(/\s*(?:-|–|—|\bto\b)\s*/i).filter(Boolean);
  if (parts.length < 2) return null;
  const startMatch = parts[0].match(/(AM|PM)/i);
  const endMatch = parts[1].match(/(AM|PM)/i);
  const start = parseSeedTimeMinutes(parts[0], endMatch ? endMatch[1] : '');
  let end = parseSeedTimeMinutes(parts[1], startMatch ? startMatch[1] : '');
  if (start === null || end === null) return null;
  if (end <= start && !endMatch && end + 12 * 60 > start) end += 12 * 60;
  return end > start ? { start, end } : null;
}

function hasSeedTimetableConflict(candidate, placedSlots) {
  const candDay = String(candidate.day || '').trim().toLowerCase();
  const candRange = parseSeedTimeRange(candidate.time);
  if (!candRange) return true;
  const candFacultyId = String(candidate.facultyId || '').trim();
  const candFaculty = String(candidate.faculty || '').trim().toLowerCase();
  const candRoom = String(candidate.room || '').trim().toLowerCase();

  for (const slot of placedSlots) {
    if (String(slot.day || '').trim().toLowerCase() !== candDay) continue;
    const slotRange = parseSeedTimeRange(slot.time);
    if (!slotRange) continue;
    if (!(candRange.start < slotRange.end && slotRange.start < candRange.end)) continue;

    if (
      (candFacultyId && slot.facultyId && candFacultyId === slot.facultyId) ||
      (candFaculty && slot.faculty && candFaculty === String(slot.faculty).trim().toLowerCase())
    ) {
      return true;
    }
    if (candRoom && slot.room && candRoom === String(slot.room).trim().toLowerCase()) {
      return true;
    }
    if (
      slot.department === candidate.department &&
      slot.targetCourse === candidate.targetCourse &&
      Number(slot.semester) === Number(candidate.semester) &&
      (!slot.batch || !candidate.batch || slot.batch === candidate.batch)
    ) {
      return true;
    }
  }
  return false;
}

function buildExpandedAcademicRecords({
  students,
  starterTimetable,
  starterAssignments,
  starterStudyMaterials,
  sampleSub,
}) {
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const PERIODS = [
    '09:00 AM - 10:00 AM',
    '10:15 AM - 11:15 AM',
    '11:30 AM - 12:30 PM',
    '02:00 PM - 03:00 PM',
    '03:15 PM - 04:15 PM',
    '04:30 PM - 05:30 PM',
  ];

  const facultyByDept = {};
  Object.values(FACULTY_DIRECTORY).forEach((f) => {
    if (!facultyByDept[f.department]) facultyByDept[f.department] = [];
    facultyByDept[f.department].push(f);
  });

  // 1. Expand Timetable Slots (conflict-free across all 30 classes & 96 course-semesters)
  const timetable = [...starterTimetable];
  let ttSeq = 43;

  COURSE_CURRICULUM.forEach((courseSpec, courseIdx) => {
    const dept = courseSpec.department;
    const rooms = DEPT_ROOMS[dept] || DEPT_ROOMS['Computer Science'];
    const deptFacs = facultyByDept[dept] || [];

    Object.entries(courseSpec.semesters).forEach(([semKey, subjects]) => {
      const semester = Number(semKey);
      const batch = semester % 2 === 1 ? 'odd' : 'even';
      const existingForSem = timetable.filter(
        (s) => s.targetCourse === courseSpec.course && Number(s.semester) === semester && s.batch === batch
      );
      const needed = Math.max(0, 2 - existingForSem.length);
      if (needed === 0) return;

      const existingCodes = new Set(existingForSem.map((s) => String(s.code || '').replace(/L$/i, '')));
      const candidateSubjects = subjects.filter((sub) => !existingCodes.has(sub.code));
      const pickedSubjects = [...candidateSubjects, ...subjects].slice(0, needed);
      const usedDays = new Set(existingForSem.map((s) => s.day));

      pickedSubjects.forEach((subj, subIdx) => {
        const slotType =
          subIdx === 1
            ? (semester % 3 === 0 ? 'Workshop' : semester % 2 === 0 ? 'Lab' : 'Tutorial')
            : 'Lecture';
        const roomPool = slotType === 'Lab' || slotType === 'Workshop' ? rooms.lab : rooms.lecture;
        const primaryFac = FACULTY_DIRECTORY[subj.facultyId] || deptFacs[0];
        const facOrder = [primaryFac, ...deptFacs.filter((f) => f.id !== primaryFac.id)];

        let placed = null;
        const dayOffset = (courseIdx * 2 + semester + subIdx * 3) % DAYS.length;
        const periodOffset = (courseIdx + semester * 2 + subIdx) % PERIODS.length;

        // Prefer unused days first for balanced weekly spread
        const orderedDays = [
          ...DAYS.slice(dayOffset).concat(DAYS.slice(0, dayOffset)).filter((d) => !usedDays.has(d)),
          ...DAYS.slice(dayOffset).concat(DAYS.slice(0, dayOffset)).filter((d) => usedDays.has(d)),
        ];
        const orderedPeriods = PERIODS.slice(periodOffset).concat(PERIODS.slice(0, periodOffset));

        outer: for (const fac of facOrder) {
          for (const day of orderedDays) {
            for (const time of orderedPeriods) {
              for (let rIdx = 0; rIdx < roomPool.length; rIdx += 1) {
                const room = roomPool[(rIdx + courseIdx + semester) % roomPool.length];
                const candidate = {
                  id: `TT-${String(ttSeq).padStart(2, '0')}`,
                  day,
                  time,
                  code: slotType === 'Lab' ? `${subj.code}L` : subj.code,
                  subject: slotType === 'Lab' ? `${subj.subject} Lab` : subj.subject,
                  room,
                  faculty: fac.name,
                  facultyId: fac.id,
                  department: dept,
                  targetCourse: courseSpec.course,
                  semester,
                  batch,
                  type: slotType,
                };
                if (!hasSeedTimetableConflict(candidate, timetable)) {
                  placed = candidate;
                  break outer;
                }
              }
            }
          }
        }

        if (placed) {
          timetable.push(placed);
          usedDays.add(placed.day);
          ttSeq += 1;
        }
      });
    });
  });

  // 2. Expand Assignments (covering all 30 classes & 96 course-semesters with real students)
  const assignments = [...starterAssignments];
  let asgSeq = 18;

  const ASG_TITLES = [
    (sub) => `${sub.subject}: Applied Problem Set & Implementation`,
    (sub) => `${sub.subject}: Lab Verification & Analysis Report`,
    (sub) => `${sub.subject}: Design Specification & Case Study`,
    (sub) => `${sub.subject}: Simulation, Modeling & Critique`,
  ];

  const DUE_DATES = [
    '2026-11-22', '2026-11-26', '2026-11-30', '2026-12-03',
    '2026-12-05', '2026-12-07', '2026-12-09', '2026-12-12',
  ];

  COURSE_CURRICULUM.forEach((courseSpec, courseIdx) => {
    Object.entries(courseSpec.semesters).forEach(([semKey, subjects]) => {
      const semester = Number(semKey);
      const existingForSem = assignments.filter(
        (a) => a.targetCourse === courseSpec.course && Number(a.semester) === semester
      );
      if (existingForSem.length > 0) return;

      const subj = subjects[(courseIdx + semester) % subjects.length];
      const fac = FACULTY_DIRECTORY[subj.facultyId] || { id: 'FAC-001', name: 'Faculty' };
      const cohortStudents = students.filter(
        (s) => s.course === courseSpec.course && Number(s.semester) === semester
      );
      const pattern = (asgSeq + courseIdx + semester) % 6;
      const maxMarks = [20, 25, 30][(courseIdx + semester) % 3];
      const hardCopyRequired = (asgSeq + semester) % 2 === 0;
      const dueDate = DUE_DATES[(asgSeq + semester) % DUE_DATES.length];

      const submissions = [];
      if (cohortStudents.length > 0 && pattern !== 5) {
        const st1 = cohortStudents[0];
        const st2 = cohortStudents[1] || null;

        if (pattern === 0 || pattern === 1) {
          // Both/first graded
          const m1 = Math.max(Math.round(maxMarks * 0.78), maxMarks - ((asgSeq % 4) + 1));
          submissions.push(
            sampleSub(st1, {
              submittedAt: '2026-11-20',
              submissionNote: `Submitted ${subj.code} deliverables covering ${subj.topic}.`,
              status: 'Graded',
              marks: m1,
              grade: computeLetterGrade(m1, maxMarks),
              feedback: `Strong coverage of ${subj.topic}; clean verification steps.`,
              gradedAt: '2026-11-24',
              gradedBy: fac.name,
              hardCopyStatus: hardCopyRequired ? 'Verified' : 'Not Required',
              hardCopyReceivedDate: hardCopyRequired ? '2026-11-21' : '',
              hardCopyNotes: hardCopyRequired ? `Verified & signed by ${fac.name}.` : '',
            })
          );
          if (st2) {
            if (pattern === 0) {
              submissions.push(
                sampleSub(st2, {
                  submittedAt: '2026-11-25',
                  submissionNote: `Attached ${subj.code} report and test outputs for ${subj.topic}.`,
                  status: 'Submitted',
                  hardCopyStatus: hardCopyRequired ? 'Submitted Hard Copy' : 'Not Required',
                  hardCopyReceivedDate: hardCopyRequired ? '2026-11-26' : '',
                  hardCopyNotes: hardCopyRequired ? 'Hard copy logged at department office.' : '',
                })
              );
            } else {
              const m2 = Math.max(Math.round(maxMarks * 0.72), maxMarks - ((asgSeq % 5) + 2));
              submissions.push(
                sampleSub(st2, {
                  submittedAt: '2026-11-21',
                  submissionNote: `Completed ${subj.code} derivation and experimental summary.`,
                  status: 'Graded',
                  marks: m2,
                  grade: computeLetterGrade(m2, maxMarks),
                  feedback: 'Accurate methodology; expand conclusion error bounds.',
                  gradedAt: '2026-11-25',
                  gradedBy: fac.name,
                  hardCopyStatus: hardCopyRequired ? 'Verified' : 'Not Required',
                  hardCopyReceivedDate: hardCopyRequired ? '2026-11-22' : '',
                  hardCopyNotes: hardCopyRequired ? 'Checked in lab session.' : '',
                })
              );
            }
          }
        } else {
          // Submitted (awaiting grading)
          submissions.push(
            sampleSub(st1, {
              submittedAt: '2026-11-27',
              submissionNote: `Uploaded ${subj.code} solution set focusing on ${subj.topic}.`,
              status: 'Submitted',
              hardCopyStatus: hardCopyRequired
                ? pattern === 2
                  ? 'Pending Hard Copy'
                  : 'Submitted Hard Copy'
                : 'Not Required',
              hardCopyReceivedDate: hardCopyRequired && pattern !== 2 ? '2026-11-28' : '',
              hardCopyNotes:
                hardCopyRequired && pattern !== 2 ? 'Submitted bound copy to faculty cabin.' : '',
            })
          );
          if (st2 && pattern === 3) {
            submissions.push(
              sampleSub(st2, {
                submittedAt: '2026-11-28',
                submissionNote: `Completed ${subj.code} workbook and validation plots.`,
                status: 'Submitted',
                hardCopyStatus: hardCopyRequired ? 'Pending Hard Copy' : 'Not Required',
              })
            );
          }
        }
      }

      const topStatus =
        submissions.length === 0
          ? 'Pending'
          : submissions.every((s) => s.status === 'Graded')
          ? 'Graded'
          : 'Submitted';

      assignments.push({
        id: `ASG-${String(asgSeq).padStart(2, '0')}`,
        title: ASG_TITLES[(asgSeq + semester) % ASG_TITLES.length](subj),
        subject: subj.subject,
        code: subj.code,
        subjectCode: subj.code,
        department: courseSpec.department,
        targetCourse: courseSpec.course,
        semester,
        dueDate,
        status: topStatus,
        marks: topStatus === 'Graded' ? submissions[0]?.marks ?? null : null,
        maxMarks,
        hardCopyRequired,
        faculty: fac.name,
        createdBy: fac.name,
        createdById: fac.id,
        description: `Complete structured exercises and verification for ${subj.subject} (${subj.code}) covering ${subj.topic}.`,
        submissions,
      });
      asgSeq += 1;
    });
  });

  // 3. Expand Study Materials (at least 2 items for every one of the 96 course-semesters)
  const studyMaterials = [...starterStudyMaterials];
  let matSeq = 19;

  COURSE_CURRICULUM.forEach((courseSpec, courseIdx) => {
    Object.entries(courseSpec.semesters).forEach(([semKey, subjects]) => {
      const semester = Number(semKey);
      const existingForSem = studyMaterials.filter(
        (m) => m.targetCourse === courseSpec.course && Number(m.semester) === semester
      );
      const needed = Math.max(0, 2 - existingForSem.length);
      if (needed === 0) return;

      const existingCodes = new Set(existingForSem.map((m) => m.code));
      const orderedSubjects = [
        ...subjects.filter((s) => !existingCodes.has(s.code)),
        ...subjects.filter((s) => existingCodes.has(s.code)),
      ];

      for (let i = 0; i < needed; i += 1) {
        const subj = orderedSubjects[i % orderedSubjects.length];
        const fac = FACULTY_DIRECTORY[subj.facultyId] || { id: 'FAC-001', name: 'Faculty' };
        const variant = (matSeq + courseIdx + semester + i) % 5;

        let category = 'Unit Notes';
        let unit = `Unit ${((semester + i) % 4) + 1}: ${subj.topic}`;
        let content = `Comprehensive lecture notes for ${subj.subject} (${subj.code}, Sem ${semester}) covering ${subj.topic}, worked numerical examples, and key design trade-offs.`;

        if (variant === 1) {
          category = 'Lab Manual';
          unit = `Lab Manual: Practical Experiments in ${subj.topic}`;
          content = `Step-by-step lab procedures, apparatus/software setup, verification test cases, and viva questions for ${subj.subject} (${subj.code}).`;
        } else if (variant === 2) {
          category = 'Question Bank';
          unit = `Question Bank: Mid-Sem & End-Sem Practice (${subj.code})`;
          content = `Curated 2-mark conceptual questions, 5-mark analytical problems, and 10-mark design derivations on ${subj.topic} with marking scheme hints.`;
        } else if (variant === 3) {
          category = 'Unit Notes';
          unit = `Quick Reference Sheet: ${subj.topic} Formulas & Summary`;
          content = `One-page rapid revision reference sheet summarizing core equations, complexity/design tables, standard definitions, and common pitfalls in ${subj.subject}.`;
        } else if (variant === 4) {
          category = 'Test Result';
          unit = `Mid-Sem Quiz Summary & Review Sheet (${subj.code})`;
          content = `Class average: ${(15.2 + ((matSeq + semester) % 4) * 0.7).toFixed(1)} / 20. Detailed solutions and common error breakdown for ${subj.topic}.`;
        }

        const dayNum = String(10 + ((matSeq + semester) % 18)).padStart(2, '0');
        studyMaterials.push({
          id: `MAT-${String(matSeq).padStart(2, '0')}`,
          subject: subj.subject,
          code: subj.code,
          department: courseSpec.department,
          targetCourse: courseSpec.course,
          semester,
          category,
          unit,
          uploadedBy: fac.name,
          uploadedById: fac.id,
          updatedAt: `2026-11-${dayNum}`,
          type: category,
          content,
        });
        matSeq += 1;
      }
    });
  });

  return { timetable, assignments, studyMaterials };
}

function getBuiltInInitialData() {
  const { students, fees } = buildBuiltInStudentsAndFees();

  const studentById = (id) => students.find((s) => s.id === id);
  const firstStudentInCourse = (course, batch = 'odd') =>
    students.find(
      (s) => s.course === course && s.batch === batch && !['STU-101', 'STU-002', 'STU-003'].includes(s.id)
    ) ||
    students.find((s) => s.course === course) ||
    students[0];

  const sampleSub = (student, extra = {}) => ({
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    studentRoll: student.roll,
    department: student.department,
    submittedAt: '2026-11-24',
    submissionNote: 'Submitted complete implementation, derivations, and verification plots.',
    status: 'Submitted',
    marks: null,
    grade: '',
    feedback: '',
    hardCopyStatus: 'Not Required',
    hardCopyReceivedDate: '',
    hardCopyNotes: '',
    ...extra,
  });

  const starterTimetable = [
      { id: 'TT-01', day: 'Monday', time: '09:00 AM - 10:00 AM', code: 'CS501', subject: 'Data Structures & Algorithms', room: 'LH-301', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-02', day: 'Monday', time: '10:15 AM - 11:15 AM', code: 'CS502', subject: 'Operating Systems', room: 'LH-301', faculty: 'Prof. Rajesh Mehta', facultyId: 'FAC-201', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-03', day: 'Monday', time: '11:30 AM - 01:30 PM', code: 'CS501L', subject: 'DSA & Trees Lab', room: 'Lab-2 (CS Block)', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lab' },
      { id: 'TT-04', day: 'Tuesday', time: '09:00 AM - 10:00 AM', code: 'CS503', subject: 'Database Management Systems', room: 'LH-302', faculty: 'Dr. Ananya Deshmukh', facultyId: 'FAC-003', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-05', day: 'Tuesday', time: '10:15 AM - 11:15 AM', code: 'CS504', subject: 'Computer Networks', room: 'LH-301', faculty: 'Prof. Vikramaditya Nair', facultyId: 'FAC-004', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electronics & Comm.', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-06', day: 'Tuesday', time: '02:00 PM - 03:00 PM', code: 'CS505', subject: 'Software Engineering', room: 'LH-204', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-07', day: 'Wednesday', time: '09:00 AM - 10:00 AM', code: 'CS501', subject: 'Data Structures & Algorithms', room: 'LH-301', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-08', day: 'Wednesday', time: '10:15 AM - 11:15 AM', code: 'CS503', subject: 'Database Management Systems', room: 'LH-302', faculty: 'Dr. Ananya Deshmukh', facultyId: 'FAC-003', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-09', day: 'Wednesday', time: '01:30 PM - 03:30 PM', code: 'CS502L', subject: 'OS Kernel & Shell Lab', room: 'Lab-4 (Systems)', faculty: 'Prof. Rajesh Mehta', facultyId: 'FAC-201', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lab' },
      { id: 'TT-10', day: 'Thursday', time: '09:00 AM - 10:00 AM', code: 'CS504', subject: 'Computer Networks', room: 'LH-301', faculty: 'Prof. Vikramaditya Nair', facultyId: 'FAC-004', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electronics & Comm.', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-11', day: 'Thursday', time: '10:15 AM - 11:15 AM', code: 'CS502', subject: 'Operating Systems', room: 'LH-301', faculty: 'Prof. Rajesh Mehta', facultyId: 'FAC-201', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-12', day: 'Thursday', time: '11:30 AM - 12:30 PM', code: 'CS505', subject: 'Software Engineering', room: 'LH-204', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Tutorial' },
      { id: 'TT-13', day: 'Friday', time: '09:00 AM - 10:00 AM', code: 'CS501', subject: 'Data Structures & Algorithms', room: 'LH-301', faculty: 'Dr. Meera Krishnan', facultyId: 'FAC-001', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-14', day: 'Friday', time: '10:15 AM - 12:15 PM', code: 'CS503L', subject: 'SQL & DBMS Lab', room: 'Lab-1 (Tech Park)', faculty: 'Dr. Ananya Deshmukh', facultyId: 'FAC-003', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 5, batch: 'odd', type: 'Lab' },
      { id: 'TT-15', day: 'Saturday', time: '09:30 AM - 11:00 AM', code: 'PLC500', subject: 'Placement Aptitude & Coding Prep', room: 'Auditorium Seminar-B', faculty: 'Training & Placement Cell', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 5, batch: 'odd', type: 'Workshop' },
      { id: 'TT-16', day: 'Tuesday', time: '11:30 AM - 12:30 PM', code: 'CS401', subject: 'Computer Organization & Architecture', room: 'LH-205', faculty: 'Prof. Rajesh Mehta', facultyId: 'FAC-201', department: 'Computer Science', targetCourse: 'B.Tech Computer Science', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-17', day: 'Monday', time: '09:00 AM - 10:00 AM', code: 'AI301', subject: 'Deep Learning & Neural Networks', room: 'AI-Lab 1', faculty: 'Prof. Rajesh Verma', facultyId: 'FAC-002', department: 'Computer Science', targetCourse: 'M.Tech AI & Machine Learning', semester: 3, batch: 'odd', type: 'Lecture' },
      { id: 'TT-18', day: 'Wednesday', time: '11:30 AM - 12:30 PM', code: 'AI201', subject: 'Probabilistic Graphical Models', room: 'AI-Lab 1', faculty: 'Prof. Rajesh Verma', facultyId: 'FAC-002', department: 'Computer Science', targetCourse: 'M.Tech AI & Machine Learning', semester: 2, batch: 'even', type: 'Lecture' },
      { id: 'TT-19', day: 'Tuesday', time: '02:00 PM - 03:00 PM', code: 'BCA301', subject: 'Web Application Development', room: 'BCA-202', faculty: 'Prof. Rajesh Verma', facultyId: 'FAC-002', department: 'Computer Science', targetCourse: 'BCA', semester: 3, batch: 'odd', type: 'Lecture' },
      { id: 'TT-20', day: 'Friday', time: '02:00 PM - 03:00 PM', code: 'BCA401', subject: 'Python & Automation Scripting', room: 'BCA-202', faculty: 'Prof. Rajesh Mehta', facultyId: 'FAC-201', department: 'Computer Science', targetCourse: 'BCA', semester: 4, batch: 'even', type: 'Lab' },
      { id: 'TT-21', day: 'Monday', time: '11:30 AM - 12:30 PM', code: 'IT401', subject: 'Web Technologies & Cloud', room: 'TP-201', faculty: 'Dr. Ananya Deshmukh', facultyId: 'FAC-003', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-22', day: 'Thursday', time: '02:00 PM - 03:00 PM', code: 'IT402', subject: 'Information Security', room: 'TP-201', faculty: 'Dr. Priya Nair', facultyId: 'FAC-006', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-23', day: 'Tuesday', time: '11:30 AM - 12:30 PM', code: 'IT601', subject: 'Distributed Microservices', room: 'TP-304', faculty: 'Prof. Siddharth Joshi', facultyId: 'FAC-005', department: 'Information Technology', targetCourse: 'B.Tech Information Technology', semester: 6, batch: 'even', type: 'Lecture' },
      { id: 'TT-24', day: 'Wednesday', time: '09:00 AM - 10:00 AM', code: 'MCA301', subject: 'Enterprise Cloud Architecture', room: 'TP-305', faculty: 'Prof. Siddharth Joshi', facultyId: 'FAC-005', department: 'Information Technology', targetCourse: 'MCA', semester: 3, batch: 'odd', type: 'Lecture' },
      { id: 'TT-25', day: 'Monday', time: '10:15 AM - 11:15 AM', code: 'DS301', subject: 'Statistical Learning & Python', room: 'TP-108', faculty: 'Dr. Priya Nair', facultyId: 'FAC-006', department: 'Information Technology', targetCourse: 'B.Sc Data Science', semester: 3, batch: 'odd', type: 'Lecture' },
      { id: 'TT-26', day: 'Monday', time: '02:00 PM - 03:00 PM', code: 'EC501', subject: 'Digital Signal Processing', room: 'EC-301', faculty: 'Prof. Vikramaditya Nair', facultyId: 'FAC-004', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electronics & Comm.', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-27', day: 'Wednesday', time: '09:00 AM - 10:00 AM', code: 'EC401', subject: 'Microcontrollers & Interfacing', room: 'EC-302', faculty: 'Dr. Kavita Kulkarni', facultyId: 'FAC-007', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electronics & Comm.', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-28', day: 'Thursday', time: '02:00 PM - 03:00 PM', code: 'ES301', subject: 'Real-Time Embedded RTOS', room: 'VLSI-Lab 1', faculty: 'Dr. Kavita Kulkarni', facultyId: 'FAC-007', department: 'Electronics & Comm.', targetCourse: 'M.Tech Embedded Systems', semester: 3, batch: 'odd', type: 'Lab' },
      { id: 'TT-29', day: 'Tuesday', time: '09:00 AM - 10:00 AM', code: 'EE501', subject: 'Power Electronics & Drives', room: 'EE-104', faculty: 'Prof. Arvind Rao', facultyId: 'FAC-008', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electrical Engineering', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-30', day: 'Friday', time: '01:30 PM - 02:30 PM', code: 'EE401', subject: 'Control Systems Engineering', room: 'EE-104', faculty: 'Prof. Arvind Rao', facultyId: 'FAC-008', department: 'Electronics & Comm.', targetCourse: 'B.Tech Electrical Engineering', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-31', day: 'Monday', time: '09:00 AM - 10:00 AM', code: 'ME501', subject: 'Thermodynamics & Heat Transfer', room: 'ME-201', faculty: 'Dr. Harish Deshpande', facultyId: 'FAC-009', department: 'Mechanical Engineering', targetCourse: 'B.Tech Mechanical Engineering', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-32', day: 'Wednesday', time: '10:15 AM - 11:15 AM', code: 'ME502', subject: 'CAD/CAM & CNC Systems', room: 'CAD-Lab', faculty: 'Prof. Nitin Gokhale', facultyId: 'FAC-010', department: 'Mechanical Engineering', targetCourse: 'B.Tech Mechanical Engineering', semester: 5, batch: 'odd', type: 'Lab' },
      { id: 'TT-33', day: 'Friday', time: '09:00 AM - 10:00 AM', code: 'ME503', subject: 'Fluid Mechanics & Hydraulics', room: 'ME-201', faculty: 'Dr. Sunita Patil', facultyId: 'FAC-011', department: 'Mechanical Engineering', targetCourse: 'B.Tech Mechanical Engineering', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-34', day: 'Thursday', time: '11:30 AM - 12:30 PM', code: 'ME401', subject: 'Kinematics of Machinery', room: 'ME-202', faculty: 'Dr. Harish Deshpande', facultyId: 'FAC-009', department: 'Mechanical Engineering', targetCourse: 'B.Tech Mechanical Engineering', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-35', day: 'Tuesday', time: '02:00 PM - 03:00 PM', code: 'MR301', subject: 'Industrial Robotics & Kinematics', room: 'Robotics-Lab', faculty: 'Prof. Nitin Gokhale', facultyId: 'FAC-010', department: 'Mechanical Engineering', targetCourse: 'M.Tech CAD/CAM & Robotics', semester: 3, batch: 'odd', type: 'Lab' },
      { id: 'TT-36', day: 'Thursday', time: '09:00 AM - 10:00 AM', code: 'MX501', subject: 'Sensors, Actuators & PLC Automation', room: 'MX-105', faculty: 'Dr. Sunita Patil', facultyId: 'FAC-011', department: 'Mechanical Engineering', targetCourse: 'B.Tech Mechatronics', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-37', day: 'Monday', time: '10:15 AM - 11:15 AM', code: 'CE501', subject: 'Structural Analysis & Design', room: 'CE-101', faculty: 'Dr. Rameshwar Iyer', facultyId: 'FAC-012', department: 'Civil Engineering', targetCourse: 'B.Tech Civil Engineering', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-38', day: 'Wednesday', time: '09:00 AM - 10:00 AM', code: 'CE502', subject: 'Geotechnical Engineering', room: 'Geo-Lab', faculty: 'Prof. Snehal Bhosale', facultyId: 'FAC-013', department: 'Civil Engineering', targetCourse: 'B.Tech Civil Engineering', semester: 5, batch: 'odd', type: 'Lab' },
      { id: 'TT-39', day: 'Friday', time: '11:30 AM - 12:30 PM', code: 'CE503', subject: 'Transportation & Highway Engineering', room: 'CE-102', faculty: 'Dr. Vivek Joshi', facultyId: 'FAC-014', department: 'Civil Engineering', targetCourse: 'B.Tech Civil Engineering', semester: 5, batch: 'odd', type: 'Lecture' },
      { id: 'TT-40', day: 'Tuesday', time: '11:30 AM - 12:30 PM', code: 'CE401', subject: 'Concrete Technology & Testing', room: 'CE-103', faculty: 'Prof. Snehal Bhosale', facultyId: 'FAC-013', department: 'Civil Engineering', targetCourse: 'B.Tech Civil Engineering', semester: 4, batch: 'even', type: 'Lecture' },
      { id: 'TT-41', day: 'Thursday', time: '02:00 PM - 03:00 PM', code: 'SE301', subject: 'Finite Element Structural Modeling', room: 'Struct-Lab', faculty: 'Dr. Rameshwar Iyer', facultyId: 'FAC-012', department: 'Civil Engineering', targetCourse: 'M.Tech Structural Engineering', semester: 3, batch: 'odd', type: 'Lab' },
      { id: 'TT-42', day: 'Saturday', time: '11:15 AM - 12:45 PM', code: 'DC301', subject: 'Surveying & AutoCAD Drafting', room: 'CAD-Studio-C', faculty: 'Dr. Vivek Joshi', facultyId: 'FAC-014', department: 'Civil Engineering', targetCourse: 'Diploma Civil Engineering', semester: 3, batch: 'odd', type: 'Workshop' },
  ];

  const starterAssignments = [
      {
        id: 'ASG-01',
        title: 'AVL Tree Rotations & Dijkstra Shortest Path Implementation',
        subject: 'Data Structures & Algorithms',
        code: 'CS501',
        subjectCode: 'CS501',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        dueDate: '2026-11-30',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: false,
        faculty: 'Prof. Rajesh Mehta',
        createdBy: 'Prof. Rajesh Mehta',
        createdById: 'FAC-201',
        description: 'Implement self-balancing AVL insert/delete and Dijkstra using min-heap in C++/Java with time complexity analysis.',
        submissions: [
          sampleSub(studentById('STU-002'), {
            submittedAt: '2026-11-25',
            submissionNote: 'Implemented AVL rotations and min-heap Dijkstra with O((V+E) log V) benchmarks.',
          }),
        ],
      },
      {
        id: 'ASG-02',
        title: 'Banker’s Algorithm & Deadlock Avoidance Simulator',
        subject: 'Operating Systems',
        code: 'CS502',
        subjectCode: 'CS502',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        dueDate: '2026-11-28',
        status: 'Submitted',
        marks: null,
        maxMarks: 20,
        hardCopyRequired: true,
        faculty: 'Prof. Rajesh Mehta',
        createdBy: 'Prof. Rajesh Mehta',
        createdById: 'FAC-201',
        description: 'Simulate safe-state detection and resource request handling for multi-process systems.',
        submissions: [
          sampleSub(studentById('STU-101'), {
            submittedAt: '2026-11-26',
            submissionNote: 'Attached simulation outputs for 5-process safe sequence and request denial case.',
            hardCopyStatus: 'Submitted Hard Copy',
            hardCopyReceivedDate: '2026-11-27',
            hardCopyNotes: 'Spiral-bound lab report submitted at CS Staffroom.',
          }),
        ],
      },
      {
        id: 'ASG-03',
        title: 'Library Schema Normalization up to BCNF & Indexing Report',
        subject: 'Database Management Systems',
        code: 'CS503',
        subjectCode: 'CS503',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        dueDate: '2026-11-18',
        status: 'Graded',
        marks: 18,
        maxMarks: 20,
        hardCopyRequired: false,
        faculty: 'Dr. Ananya Deshmukh',
        createdBy: 'Dr. Ananya Deshmukh',
        createdById: 'FAC-003',
        description: 'Convert ER diagram to relational tables, eliminate transitive dependencies, and benchmark B+ Tree indexes.',
        submissions: [
          sampleSub(studentById('STU-101'), {
            submittedAt: '2026-11-17',
            submissionNote: 'Completed BCNF decomposition and PostgreSQL EXPLAIN ANALYZE index comparison.',
            status: 'Graded',
            marks: 18,
            grade: computeLetterGrade(18, 20),
            feedback: 'Clear lossless decomposition proof; include one more composite index benchmark.',
            gradedAt: '2026-11-19',
            gradedBy: 'Dr. Ananya Deshmukh',
          }),
        ],
      },
      {
        id: 'ASG-04',
        title: 'Subnetting & OSPF Routing Table Packet Tracer Lab',
        subject: 'Computer Networks',
        code: 'CS504',
        subjectCode: 'CS504',
        department: 'Electronics & Comm.',
        targetCourse: 'B.Tech Electronics & Comm.',
        semester: 5,
        dueDate: '2026-12-04',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Prof. Vikramaditya Nair',
        createdBy: 'Prof. Vikramaditya Nair',
        createdById: 'FAC-004',
        description: 'Design a 4-subnet campus topology using VLSM and verify OSPF convergence.',
        submissions: [
          sampleSub(studentById('STU-004'), {
            submittedAt: '2026-11-29',
            submissionNote: 'Uploaded Cisco Packet Tracer .pkt file and subnetting chart.',
            hardCopyStatus: 'Pending Hard Copy',
          }),
        ],
      },
      {
        id: 'ASG-05',
        title: 'SRS Document & Sprint Backlog for Smart Campus Portal',
        subject: 'Software Engineering',
        code: 'CS505',
        subjectCode: 'CS505',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        dueDate: '2026-11-12',
        status: 'Graded',
        marks: 23,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Dr. Meera Krishnan',
        createdBy: 'Dr. Meera Krishnan',
        createdById: 'FAC-001',
        description: 'Prepare IEEE-830 SRS specification, DFD levels 0-2, and COCOMO effort estimation.',
        submissions: [
          sampleSub(studentById('STU-101'), {
            submittedAt: '2026-11-11',
            submissionNote: 'Submitted IEEE-830 SRS with Level-2 DFDs and COCOMO cost breakdown.',
            status: 'Graded',
            marks: 23,
            grade: computeLetterGrade(23, 25),
            feedback: 'Well-structured functional requirements and realistic sprint points.',
            gradedAt: '2026-11-14',
            gradedBy: 'Dr. Meera Krishnan',
            hardCopyStatus: 'Verified',
            hardCopyReceivedDate: '2026-11-12',
            hardCopyNotes: 'Signed & verified by HOD.',
          }),
        ],
      },
      {
        id: 'ASG-06',
        title: 'Transformer Attention Mechanism PyTorch Lab',
        subject: 'Deep Learning & Neural Networks',
        code: 'AI301',
        subjectCode: 'AI301',
        department: 'Computer Science',
        targetCourse: 'M.Tech AI & Machine Learning',
        semester: 3,
        dueDate: '2026-12-06',
        status: 'Submitted',
        marks: null,
        maxMarks: 30,
        hardCopyRequired: false,
        faculty: 'Prof. Rajesh Verma',
        createdBy: 'Prof. Rajesh Verma',
        createdById: 'FAC-002',
        description: 'Implement scaled dot-product multi-head self-attention and visualize attention heatmaps.',
        submissions: [
          sampleSub(firstStudentInCourse('M.Tech AI & Machine Learning', 'odd'), {
            status: 'Graded',
            marks: 27,
            grade: computeLetterGrade(27, 30),
            feedback: 'Strong ablation plots across 4 vs 8 attention heads.',
            gradedAt: '2026-11-28',
            gradedBy: 'Prof. Rajesh Verma',
          }),
        ],
      },
      {
        id: 'ASG-07',
        title: 'Responsive REST Storefront with JWT Auth',
        subject: 'Web Application Development',
        code: 'BCA301',
        subjectCode: 'BCA301',
        department: 'Computer Science',
        targetCourse: 'BCA',
        semester: 3,
        dueDate: '2026-12-09',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: false,
        faculty: 'Prof. Rajesh Verma',
        createdBy: 'Prof. Rajesh Verma',
        createdById: 'FAC-002',
        description: 'Build a full-stack CRUD storefront with protected routes and validation tests.',
        submissions: [sampleSub(firstStudentInCourse('BCA', 'odd'), { submittedAt: '2026-11-30' })],
      },
      {
        id: 'ASG-08',
        title: 'Dockerized REST API & Cloud Load-Balancing Lab',
        subject: 'Web Technologies & Cloud',
        code: 'IT401',
        subjectCode: 'IT401',
        department: 'Information Technology',
        targetCourse: 'B.Tech Information Technology',
        semester: 4,
        dueDate: '2026-12-05',
        status: 'Submitted',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: false,
        faculty: 'Dr. Ananya Deshmukh',
        createdBy: 'Dr. Ananya Deshmukh',
        createdById: 'FAC-003',
        description: 'Containerize a Node/Express microservice with multi-stage Dockerfile and NGINX upstream.',
        submissions: [
          sampleSub(studentById('STU-005'), {
            submittedAt: '2026-11-27',
            status: 'Graded',
            marks: 24,
            grade: computeLetterGrade(24, 25),
            feedback: 'Clean Compose healthchecks and minimal Alpine image size.',
            gradedAt: '2026-11-29',
            gradedBy: 'Dr. Ananya Deshmukh',
          }),
        ],
      },
      {
        id: 'ASG-09',
        title: 'Event-Driven Kafka Microservices Saga Case Study',
        subject: 'Enterprise Cloud Architecture',
        code: 'MCA301',
        subjectCode: 'MCA301',
        department: 'Information Technology',
        targetCourse: 'MCA',
        semester: 3,
        dueDate: '2026-12-10',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Prof. Siddharth Joshi',
        createdBy: 'Prof. Siddharth Joshi',
        createdById: 'FAC-005',
        description: 'Design compensating transactions and idempotent consumers for an order-payment saga.',
        submissions: [
          sampleSub(firstStudentInCourse('MCA', 'odd'), {
            hardCopyStatus: 'Submitted Hard Copy',
            hardCopyReceivedDate: '2026-11-30',
          }),
        ],
      },
      {
        id: 'ASG-10',
        title: 'Exploratory Data Analysis & Ridge Regression Benchmark',
        subject: 'Statistical Learning & Python',
        code: 'DS301',
        subjectCode: 'DS301',
        department: 'Information Technology',
        targetCourse: 'B.Sc Data Science',
        semester: 3,
        dueDate: '2026-12-07',
        status: 'Pending',
        marks: null,
        maxMarks: 20,
        hardCopyRequired: false,
        faculty: 'Dr. Priya Nair',
        createdBy: 'Dr. Priya Nair',
        createdById: 'FAC-006',
        description: 'Compare OLS, Ridge, and Lasso cross-validation RMSE on housing telemetry data.',
        submissions: [],
      },
      {
        id: 'ASG-11',
        title: 'FIR Low-Pass Filter Design via Hamming Window in MATLAB',
        subject: 'Digital Signal Processing',
        code: 'EC501',
        subjectCode: 'EC501',
        department: 'Electronics & Comm.',
        targetCourse: 'B.Tech Electronics & Comm.',
        semester: 5,
        dueDate: '2026-12-08',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Prof. Vikramaditya Nair',
        createdBy: 'Prof. Vikramaditya Nair',
        createdById: 'FAC-004',
        description: 'Plot magnitude/phase response and verify passband ripple under 0.2 dB.',
        submissions: [
          sampleSub(firstStudentInCourse('B.Tech Electronics & Comm.', 'odd'), {
            status: 'Graded',
            marks: 21,
            grade: computeLetterGrade(21, 25),
            feedback: 'Accurate cutoff frequency scaling; verify pole-zero plot labels.',
            gradedAt: '2026-11-28',
            gradedBy: 'Prof. Vikramaditya Nair',
            hardCopyStatus: 'Verified',
            hardCopyReceivedDate: '2026-11-27',
          }),
        ],
      },
      {
        id: 'ASG-12',
        title: 'FreeRTOS Priority Inversion & Mutex Scheduling Lab',
        subject: 'Real-Time Embedded RTOS',
        code: 'ES301',
        subjectCode: 'ES301',
        department: 'Electronics & Comm.',
        targetCourse: 'M.Tech Embedded Systems',
        semester: 3,
        dueDate: '2026-12-11',
        status: 'Pending',
        marks: null,
        maxMarks: 30,
        hardCopyRequired: false,
        faculty: 'Dr. Kavita Kulkarni',
        createdBy: 'Dr. Kavita Kulkarni',
        createdById: 'FAC-007',
        description: 'Demonstrate priority inheritance protocol using 3 periodic tasks on STM32.',
        submissions: [
          sampleSub(firstStudentInCourse('M.Tech Embedded Systems', 'odd'), {
            submittedAt: '2026-11-29',
          }),
        ],
      },
      {
        id: 'ASG-13',
        title: 'Three-Phase PWM Inverter Harmonic Analysis',
        subject: 'Power Electronics & Drives',
        code: 'EE501',
        subjectCode: 'EE501',
        department: 'Electronics & Comm.',
        targetCourse: 'B.Tech Electrical Engineering',
        semester: 5,
        dueDate: '2026-12-09',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Prof. Arvind Rao',
        createdBy: 'Prof. Arvind Rao',
        createdById: 'FAC-008',
        description: 'Simulate SPWM inverter THD across modulation indices 0.6 to 1.0.',
        submissions: [],
      },
      {
        id: 'ASG-14',
        title: 'Rankine Cycle Reheat & Regenerative Thermal Efficiency Report',
        subject: 'Thermodynamics & Heat Transfer',
        code: 'ME501',
        subjectCode: 'ME501',
        department: 'Mechanical Engineering',
        targetCourse: 'B.Tech Mechanical Engineering',
        semester: 5,
        dueDate: '2026-12-06',
        status: 'Submitted',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Dr. Harish Deshpande',
        createdBy: 'Dr. Harish Deshpande',
        createdById: 'FAC-009',
        description: 'Compute turbine work output, condenser heat rejection, and T-s state diagrams.',
        submissions: [
          sampleSub(firstStudentInCourse('B.Tech Mechanical Engineering', 'odd'), {
            status: 'Graded',
            marks: 22,
            grade: computeLetterGrade(22, 25),
            feedback: 'Neat enthalpy interpolation and T-s curve.',
            gradedAt: '2026-11-27',
            gradedBy: 'Dr. Harish Deshpande',
            hardCopyStatus: 'Verified',
            hardCopyReceivedDate: '2026-11-26',
          }),
        ],
      },
      {
        id: 'ASG-15',
        title: '6-DOF Manipulator Forward & Inverse Kinematics G-Code Lab',
        subject: 'Industrial Robotics & Kinematics',
        code: 'MR301',
        subjectCode: 'MR301',
        department: 'Mechanical Engineering',
        targetCourse: 'M.Tech CAD/CAM & Robotics',
        semester: 3,
        dueDate: '2026-12-12',
        status: 'Pending',
        marks: null,
        maxMarks: 30,
        hardCopyRequired: false,
        faculty: 'Prof. Nitin Gokhale',
        createdBy: 'Prof. Nitin Gokhale',
        createdById: 'FAC-010',
        description: 'Derive Denavit-Hartenberg transformation matrices and verify trajectory points.',
        submissions: [],
      },
      {
        id: 'ASG-16',
        title: 'Reinforced Concrete Two-Way Slab & Shear Design Sheet',
        subject: 'Structural Analysis & Design',
        code: 'CE501',
        subjectCode: 'CE501',
        department: 'Civil Engineering',
        targetCourse: 'B.Tech Civil Engineering',
        semester: 5,
        dueDate: '2026-12-07',
        status: 'Submitted',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Dr. Rameshwar Iyer',
        createdBy: 'Dr. Rameshwar Iyer',
        createdById: 'FAC-012',
        description: 'Design a 5m x 6m two-way slab per IS 456:2000 including reinforcement detailing.',
        submissions: [
          sampleSub(firstStudentInCourse('B.Tech Civil Engineering', 'odd'), {
            hardCopyStatus: 'Submitted Hard Copy',
            hardCopyReceivedDate: '2026-11-29',
            hardCopyNotes: 'A2 drawing sheet submitted to Civil Lab.',
          }),
        ],
      },
      {
        id: 'ASG-17',
        title: 'Total Station Traverse Survey & AutoCAD Contour Map',
        subject: 'Surveying & AutoCAD Drafting',
        code: 'DC301',
        subjectCode: 'DC301',
        department: 'Civil Engineering',
        targetCourse: 'Diploma Civil Engineering',
        semester: 3,
        dueDate: '2026-12-11',
        status: 'Pending',
        marks: null,
        maxMarks: 25,
        hardCopyRequired: true,
        faculty: 'Dr. Vivek Joshi',
        createdBy: 'Dr. Vivek Joshi',
        createdById: 'FAC-014',
        description: 'Close a 5-station field traverse with Bowditch adjustment and plot 0.5m contours.',
        submissions: [
          sampleSub(firstStudentInCourse('Diploma Civil Engineering', 'odd'), {
            status: 'Graded',
            marks: 20,
            grade: computeLetterGrade(20, 25),
            feedback: 'Closing error within permissible 1:3000 tolerance.',
            gradedAt: '2026-11-29',
            gradedBy: 'Dr. Vivek Joshi',
            hardCopyStatus: 'Verified',
            hardCopyReceivedDate: '2026-11-28',
          }),
        ],
      },
  ];

  const starterStudyMaterials = [
      {
        id: 'MAT-01',
        subject: 'Data Structures & Algorithms',
        code: 'CS501',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 1 & Unit 2: Complexity, Stacks, Queues & Linked Lists',
        uploadedBy: 'Dr. Meera Krishnan',
        uploadedById: 'FAC-001',
        updatedAt: '2026-11-02',
        type: 'Unit Notes',
        content:
          'Unit 1 covers Asymptotic Notations (Big-O, Omega, Theta), Master Theorem for recurrence relations T(n) = aT(n/b) + f(n), and Space-Time trade-offs. Unit 2 covers Circular Queues, Priority Queues, Infix-to-Postfix conversion using Stacks, Doubly Linked Lists, and Skip Lists with O(log n) expected search.',
      },
      {
        id: 'MAT-02',
        subject: 'Data Structures & Algorithms',
        code: 'CS501',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 3: Trees, AVL, B-Trees & Graph Algorithms (High Priority)',
        uploadedBy: 'Dr. Meera Krishnan',
        uploadedById: 'FAC-001',
        updatedAt: '2026-11-19',
        type: 'Unit Notes',
        content:
          'Binary Tree traversals (Inorder, Preorder, Postorder, Level-order). Binary Search Tree (BST) insertion, deletion (3 cases including inorder successor). AVL Trees: Balance Factor = height(left) - height(right) in {-1, 0, +1}; LL, RR, LR, RL rotations to restore O(log n) height. Red-Black Tree properties and B-Tree order-m disk indexing. Graphs: Adjacency List vs Matrix, BFS, DFS, Kruskal & Prim MST, Dijkstra and Bellman-Ford.',
      },
      {
        id: 'MAT-03',
        subject: 'Data Structures & Algorithms',
        code: 'CS501',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        category: 'Question Bank',
        unit: 'Unit 4: Hashing, Heaps & Dynamic Programming',
        uploadedBy: 'Dr. Meera Krishnan',
        uploadedById: 'FAC-001',
        updatedAt: '2026-11-21',
        type: 'Question Bank',
        content:
          'Hash functions (division, multiplication), collision resolution via Separate Chaining and Open Addressing (Linear Probing, Quadratic Probing, Double Hashing), Binary Min/Max Heaps, HeapSort O(n log n), 0/1 Knapsack, LCS, and Matrix Chain Multiplication.',
      },
      {
        id: 'MAT-04',
        subject: 'Operating Systems',
        code: 'CS502',
        department: 'Computer Science',
        targetCourse: 'B.Tech Computer Science',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 1–4: Process Scheduling, Deadlocks, Memory & File Systems',
        uploadedBy: 'Prof. Rajesh Mehta',
        uploadedById: 'FAC-201',
        updatedAt: '2026-11-16',
        type: 'Unit Notes',
        content:
          'Unit 1: OS Architecture, System Calls, Process States, PCB, Context Switching, POSIX Threads. Unit 2: CPU Scheduling, Semaphores, Banker’s Algorithm. Unit 3: Paging, TLB hit ratio, Page Replacement (FIFO, Optimal, LRU, Clock). Unit 4: Inode structures and Disk Scheduling.',
      },
      {
        id: 'MAT-05',
        subject: 'Database Management Systems',
        code: 'CS503',
        department: 'Information Technology',
        targetCourse: 'B.Tech Information Technology',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 3: Normalization, Transactions & Concurrency Control',
        uploadedBy: 'Dr. Ananya Deshmukh',
        uploadedById: 'FAC-003',
        updatedAt: '2026-11-14',
        type: 'Unit Notes',
        content:
          'Functional Dependencies, Armstrong’s Axioms, Canonical Cover, Lossless-join & Dependency-preserving decomposition. Normal Forms: 1NF, 2NF, 3NF, BCNF. ACID Properties, Precedence Graph, Strict 2PL, Timestamp Ordering, and ARIES Write-Ahead Logging.',
      },
      {
        id: 'MAT-06',
        subject: 'Deep Learning & Neural Networks',
        code: 'AI301',
        department: 'Computer Science',
        targetCourse: 'M.Tech AI & Machine Learning',
        semester: 3,
        category: 'Unit Notes',
        unit: 'Unit 2: Backpropagation, ResNets & Attention Transformers',
        uploadedBy: 'Prof. Rajesh Verma',
        uploadedById: 'FAC-002',
        updatedAt: '2026-11-22',
        type: 'Unit Notes',
        content:
          'Vanishing gradient mitigation via LayerNorm, Residual skip connections, AdamW optimizer weight decay, and Multi-Head Scaled Dot-Product Self-Attention.',
      },
      {
        id: 'MAT-07',
        subject: 'Web Application Development',
        code: 'BCA301',
        department: 'Computer Science',
        targetCourse: 'BCA',
        semester: 3,
        category: 'Lab Manual',
        unit: 'Lab Guide: React Hooks, Express REST APIs & MongoDB CRUD',
        uploadedBy: 'Prof. Rajesh Verma',
        uploadedById: 'FAC-002',
        updatedAt: '2026-11-20',
        type: 'Lab Manual',
        content:
          'Step-by-step lab exercises covering controlled forms, Context state management, Express middleware validation, and Mongoose schema design.',
      },
      {
        id: 'MAT-08',
        subject: 'Web Technologies & Cloud',
        code: 'IT401',
        department: 'Information Technology',
        targetCourse: 'B.Tech Information Technology',
        semester: 4,
        category: 'Lab Manual',
        unit: 'Containers, Docker Compose & Reverse Proxy Patterns',
        uploadedBy: 'Dr. Ananya Deshmukh',
        uploadedById: 'FAC-003',
        updatedAt: '2026-11-18',
        type: 'Lab Manual',
        content:
          'Multi-stage Docker builds, bridge networking, environment injection, NGINX load-balancing directives, and container health probes.',
      },
      {
        id: 'MAT-09',
        subject: 'Enterprise Cloud Architecture',
        code: 'MCA301',
        department: 'Information Technology',
        targetCourse: 'MCA',
        semester: 3,
        category: 'Unit Notes',
        unit: 'Unit 3: Event-Driven Sagas, CQRS & Idempotent Messaging',
        uploadedBy: 'Prof. Siddharth Joshi',
        uploadedById: 'FAC-005',
        updatedAt: '2026-11-23',
        type: 'Unit Notes',
        content:
          'Choreography vs Orchestration sagas, Outbox pattern with CDC, dead-letter queues, and backpressure control in distributed systems.',
      },
      {
        id: 'MAT-10',
        subject: 'Statistical Learning & Python',
        code: 'DS301',
        department: 'Information Technology',
        targetCourse: 'B.Sc Data Science',
        semester: 3,
        category: 'Test Result',
        unit: 'Mid-Sem Quiz 1 Summary & Bias-Variance Review Sheet',
        uploadedBy: 'Dr. Priya Nair',
        uploadedById: 'FAC-006',
        updatedAt: '2026-11-25',
        type: 'Test Result',
        content:
          'Class average: 16.4 / 20. Common misconceptions in Ridge L2 penalty geometry and k-fold cross-validation leakage prevention.',
      },
      {
        id: 'MAT-11',
        subject: 'Computer Networks',
        code: 'CS504',
        department: 'Electronics & Comm.',
        targetCourse: 'B.Tech Electronics & Comm.',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 3: IPv4 VLSM Subnetting, OSPF & BGP Routing',
        uploadedBy: 'Prof. Vikramaditya Nair',
        uploadedById: 'FAC-004',
        updatedAt: '2026-11-17',
        type: 'Unit Notes',
        content:
          'CIDR prefix allocation, Dijkstra Link-State SPF calculation in OSPF, Distance Vector count-to-infinity, and TCP Reno congestion control.',
      },
      {
        id: 'MAT-12',
        subject: 'Real-Time Embedded RTOS',
        code: 'ES301',
        department: 'Electronics & Comm.',
        targetCourse: 'M.Tech Embedded Systems',
        semester: 3,
        category: 'Lab Manual',
        unit: 'FreeRTOS Task Scheduling, Semaphores & ISR Deferral',
        uploadedBy: 'Dr. Kavita Kulkarni',
        uploadedById: 'FAC-007',
        updatedAt: '2026-11-21',
        type: 'Lab Manual',
        content:
          'Rate Monotonic Scheduling (RMS) utilization bound, binary vs counting semaphores, priority inheritance mutexes, and DMA ring buffers.',
      },
      {
        id: 'MAT-13',
        subject: 'Power Electronics & Drives',
        code: 'EE501',
        department: 'Electronics & Comm.',
        targetCourse: 'B.Tech Electrical Engineering',
        semester: 5,
        category: 'Question Bank',
        unit: 'Unit 2–4: Buck/Boost Converters & Three-Phase Inverters',
        uploadedBy: 'Prof. Arvind Rao',
        uploadedById: 'FAC-008',
        updatedAt: '2026-11-15',
        type: 'Question Bank',
        content:
          'Continuous vs Discontinuous Conduction Mode boundary equations, MOSFET switching losses, and 180-degree vs 120-degree VSI conduction.',
      },
      {
        id: 'MAT-14',
        subject: 'Thermodynamics & Heat Transfer',
        code: 'ME501',
        department: 'Mechanical Engineering',
        targetCourse: 'B.Tech Mechanical Engineering',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 2: Exergy, Steam Turbines & Conduction/Convection',
        uploadedBy: 'Dr. Harish Deshpande',
        uploadedById: 'FAC-009',
        updatedAt: '2026-11-19',
        type: 'Unit Notes',
        content:
          'Entropy generation in open steady-flow devices, Rankine cycle efficiency improvements, Fourier 1D composite wall resistance, and Nusselt correlations.',
      },
      {
        id: 'MAT-15',
        subject: 'Industrial Robotics & Kinematics',
        code: 'MR301',
        department: 'Mechanical Engineering',
        targetCourse: 'M.Tech CAD/CAM & Robotics',
        semester: 3,
        category: 'Lab Manual',
        unit: 'DH Parameters, Jacobian Singularities & Trajectory Planning',
        uploadedBy: 'Prof. Nitin Gokhale',
        uploadedById: 'FAC-010',
        updatedAt: '2026-11-24',
        type: 'Lab Manual',
        content:
          'Homogeneous transformation matrices for 6-DOF articulated arms, velocity kinematics Jacobian, and cubic polynomial joint-space trajectories.',
      },
      {
        id: 'MAT-16',
        subject: 'Sensors, Actuators & PLC Automation',
        code: 'MX501',
        department: 'Mechanical Engineering',
        targetCourse: 'B.Tech Mechatronics',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 3: Ladder Logic, PID Tuning & Pneumatic Interlocks',
        uploadedBy: 'Dr. Sunita Patil',
        uploadedById: 'FAC-011',
        updatedAt: '2026-11-20',
        type: 'Unit Notes',
        content:
          'IEC 61131-3 Ladder Diagram timers/counters, Ziegler-Nichols PID tuning, quadrature encoders, and 4–20 mA industrial sensor loops.',
      },
      {
        id: 'MAT-17',
        subject: 'Structural Analysis & Design',
        code: 'CE501',
        department: 'Civil Engineering',
        targetCourse: 'B.Tech Civil Engineering',
        semester: 5,
        category: 'Unit Notes',
        unit: 'Unit 3: Moment Distribution, Matrix Stiffness & RCC Slabs',
        uploadedBy: 'Dr. Rameshwar Iyer',
        uploadedById: 'FAC-012',
        updatedAt: '2026-11-18',
        type: 'Unit Notes',
        content:
          'Hardy Cross moment distribution for continuous beams, global stiffness matrix assembly, and IS 456 limit-state flexure/shear checks.',
      },
      {
        id: 'MAT-18',
        subject: 'Surveying & AutoCAD Drafting',
        code: 'DC301',
        department: 'Civil Engineering',
        targetCourse: 'Diploma Civil Engineering',
        semester: 3,
        category: 'Lab Manual',
        unit: 'Field Manual: Total Station Traversing & Contour Plotting',
        uploadedBy: 'Dr. Vivek Joshi',
        uploadedById: 'FAC-014',
        updatedAt: '2026-11-22',
        type: 'Lab Manual',
        content:
          'Prism constant calibration, whole-circle bearing reduction, Bowditch closing error adjustment, and DXF contour layer standards.',
      },
  ];

  const { timetable, assignments, studyMaterials } = buildExpandedAcademicRecords({
    students,
    starterTimetable,
    starterAssignments,
    starterStudyMaterials,
    sampleSub,
  });

  return {
    users: [
      {
        id: 'ADM-001',
        name: 'Main Campus Admin',
        email: 'admin@campus.edu',
        password: 'Admin@123',
        role: 'Admin',
        status: 'Approved',
        isMainAdmin: true,
        department: 'Administration',
      },
      {
        id: 'STU-101',
        name: 'Aarav Sharma',
        email: 'aarav@campus.edu',
        password: 'Student@123',
        role: 'Student',
        status: 'Approved',
        linkedStudentId: 'STU-101',
        department: 'Computer Science',
      },
      {
        id: 'FAC-201',
        name: 'Prof. Rajesh Mehta',
        email: 'rajesh@campus.edu',
        password: 'Faculty@123',
        role: 'Faculty',
        status: 'Approved',
        linkedFacultyId: 'FAC-201',
        department: 'Computer Science',
      },
    ],
    students,
    faculty: [
      {
        id: 'FAC-201',
        name: 'Prof. Rajesh Mehta',
        designation: 'Associate Professor',
        department: 'Computer Science',
        status: 'Active',
        subjects: ['Operating Systems', 'Python & Automation Scripting'],
        assignedSubjects: [
          {
            subjectName: 'Operating Systems',
            subjectCode: 'CS502',
            targetCourse: 'B.Tech Computer Science - Sem 5',
            targetDepartment: 'Computer Science',
            day: 'Monday',
            time: '10:15 AM - 11:15 AM',
            room: 'LH-301',
          },
          {
            subjectName: 'Python & Automation Scripting',
            subjectCode: 'BCA401',
            targetCourse: 'BCA - Sem 4',
            targetDepartment: 'Computer Science',
            day: 'Friday',
            time: '02:00 PM - 03:00 PM',
            room: 'BCA-202',
          },
        ],
        officeHours: 'Tue & Thu, 11:30 AM – 1:00 PM',
        cabin: 'Academic Block A - Cabin 208',
        email: 'rajesh@campus.edu',
        employeeId: 'FAC2024CS01',
        phone: '+91 98112 30405',
        experienceYears: 11,
      },
      {
        id: 'FAC-001',
        name: 'Dr. Meera Krishnan',
        designation: 'Professor & HOD',
        department: 'Computer Science',
        status: 'Active',
        subjects: ['Data Structures & Algorithms', 'Software Engineering'],
        assignedSubjects: [
          {
            subjectName: 'Data Structures & Algorithms',
            subjectCode: 'CS501',
            targetCourse: 'B.Tech Computer Science - Sem 5',
            targetDepartment: 'Computer Science',
            day: 'Monday',
            time: '09:00 AM - 10:00 AM',
            room: 'LH-301',
          },
          {
            subjectName: 'Software Engineering',
            subjectCode: 'CS505',
            targetCourse: 'B.Tech Computer Science - Sem 5',
            targetDepartment: 'Computer Science',
            day: 'Tuesday',
            time: '02:00 PM - 03:00 PM',
            room: 'LH-204',
          },
        ],
        officeHours: 'Mon & Wed, 2:30 PM – 4:00 PM',
        cabin: 'Academic Block A - Cabin 204',
        email: 'meera.krishnan@smartcampus.edu.in',
        instituteEmail: 'meera.krishnan@smartcampus.edu.in',
        employeeId: 'FAC2024CS02',
        phone: '+91 98112 30401',
        experienceYears: 14,
      },
      {
        id: 'FAC-002',
        name: 'Prof. Rajesh Verma',
        designation: 'Associate Professor',
        department: 'Computer Science',
        status: 'Active',
        subjects: ['Deep Learning & Neural Networks', 'Web Application Development'],
        assignedSubjects: [
          {
            subjectName: 'Deep Learning & Neural Networks',
            subjectCode: 'AI301',
            targetCourse: 'M.Tech AI & Machine Learning - Sem 3',
            targetDepartment: 'Computer Science',
            day: 'Monday',
            time: '09:00 AM - 10:00 AM',
            room: 'AI-Lab 1',
          },
          {
            subjectName: 'Web Application Development',
            subjectCode: 'BCA301',
            targetCourse: 'BCA - Sem 3',
            targetDepartment: 'Computer Science',
            day: 'Tuesday',
            time: '02:00 PM - 03:00 PM',
            room: 'BCA-202',
          },
        ],
        officeHours: 'Tue & Thu, 11:30 AM – 1:00 PM',
        cabin: 'Academic Block A - Cabin 209',
        email: 'rajesh.verma@smartcampus.edu.in',
        instituteEmail: 'rajesh.verma@smartcampus.edu.in',
        employeeId: 'FAC2024CS03',
        phone: '+91 98112 30408',
        experienceYears: 11,
      },
      {
        id: 'FAC-003',
        name: 'Dr. Ananya Deshmukh',
        designation: 'Professor & HOD',
        department: 'Information Technology',
        status: 'Active',
        subjects: ['Database Management Systems', 'Web Technologies & Cloud'],
        assignedSubjects: [
          {
            subjectName: 'Database Management Systems',
            subjectCode: 'CS503',
            targetCourse: 'B.Tech Information Technology - Sem 5',
            targetDepartment: 'Information Technology',
            day: 'Tuesday',
            time: '09:00 AM - 10:00 AM',
            room: 'LH-302',
          },
          {
            subjectName: 'Web Technologies & Cloud',
            subjectCode: 'IT401',
            targetCourse: 'B.Tech Information Technology - Sem 4',
            targetDepartment: 'Information Technology',
            day: 'Monday',
            time: '11:30 AM - 12:30 PM',
            room: 'TP-201',
          },
        ],
        officeHours: 'Wed & Fri, 3:00 PM – 4:30 PM',
        cabin: 'Tech Park Block B - Cabin 102',
        email: 'ananya.deshmukh@smartcampus.edu.in',
        instituteEmail: 'ananya.deshmukh@smartcampus.edu.in',
        employeeId: 'FAC2024IT01',
        phone: '+91 98220 55119',
        experienceYears: 12,
      },
      {
        id: 'FAC-005',
        name: 'Prof. Siddharth Joshi',
        designation: 'Associate Professor',
        department: 'Information Technology',
        status: 'Active',
        subjects: ['Enterprise Cloud Architecture', 'Distributed Microservices'],
        assignedSubjects: [
          {
            subjectName: 'Enterprise Cloud Architecture',
            subjectCode: 'MCA301',
            targetCourse: 'MCA - Sem 3',
            targetDepartment: 'Information Technology',
            day: 'Wednesday',
            time: '09:00 AM - 10:00 AM',
            room: 'TP-305',
          },
          {
            subjectName: 'Distributed Microservices',
            subjectCode: 'IT601',
            targetCourse: 'B.Tech Information Technology - Sem 6',
            targetDepartment: 'Information Technology',
            day: 'Tuesday',
            time: '11:30 AM - 12:30 PM',
            room: 'TP-304',
          },
        ],
        officeHours: 'Mon & Thu, 2:00 PM – 3:30 PM',
        cabin: 'Tech Park Block B - Cabin 108',
        email: 'siddharth.joshi@smartcampus.edu.in',
        instituteEmail: 'siddharth.joshi@smartcampus.edu.in',
        employeeId: 'FAC2024IT02',
        phone: '+91 98220 55140',
        experienceYears: 9,
      },
      {
        id: 'FAC-006',
        name: 'Dr. Priya Nair',
        designation: 'Assistant Professor',
        department: 'Information Technology',
        status: 'Active',
        subjects: ['Statistical Learning & Python', 'Information Security'],
        assignedSubjects: [
          {
            subjectName: 'Statistical Learning & Python',
            subjectCode: 'DS301',
            targetCourse: 'B.Sc Data Science - Sem 3',
            targetDepartment: 'Information Technology',
            day: 'Monday',
            time: '10:15 AM - 11:15 AM',
            room: 'TP-108',
          },
          {
            subjectName: 'Information Security',
            subjectCode: 'IT402',
            targetCourse: 'B.Tech Information Technology - Sem 4',
            targetDepartment: 'Information Technology',
            day: 'Thursday',
            time: '02:00 PM - 03:00 PM',
            room: 'TP-201',
          },
        ],
        officeHours: 'Tue & Fri, 1:30 PM – 3:00 PM',
        cabin: 'Tech Park Block B - Cabin 114',
        email: 'priya.nair@smartcampus.edu.in',
        instituteEmail: 'priya.nair@smartcampus.edu.in',
        employeeId: 'FAC2024IT03',
        phone: '+91 98220 55177',
        experienceYears: 7,
      },
      {
        id: 'FAC-004',
        name: 'Prof. Vikramaditya Nair',
        designation: 'Associate Professor',
        department: 'Electronics & Comm.',
        status: 'Active',
        subjects: ['Computer Networks', 'Digital Signal Processing'],
        assignedSubjects: [
          {
            subjectName: 'Computer Networks',
            subjectCode: 'CS504',
            targetCourse: 'B.Tech Electronics & Comm. - Sem 5',
            targetDepartment: 'Electronics & Comm.',
            day: 'Tuesday',
            time: '10:15 AM - 11:15 AM',
            room: 'LH-301',
          },
          {
            subjectName: 'Digital Signal Processing',
            subjectCode: 'EC501',
            targetCourse: 'B.Tech Electronics & Comm. - Sem 5',
            targetDepartment: 'Electronics & Comm.',
            day: 'Monday',
            time: '02:00 PM - 03:00 PM',
            room: 'EC-301',
          },
        ],
        officeHours: 'Mon & Thu, 4:00 PM – 5:15 PM',
        cabin: 'Academic Block C - Cabin 311',
        email: 'vikram.nair@smartcampus.edu.in',
        instituteEmail: 'vikram.nair@smartcampus.edu.in',
        employeeId: 'FAC2024EC01',
        phone: '+91 98450 88231',
        experienceYears: 9,
      },
      {
        id: 'FAC-007',
        name: 'Dr. Kavita Kulkarni',
        designation: 'Professor & HOD',
        department: 'Electronics & Comm.',
        status: 'Active',
        subjects: ['Real-Time Embedded RTOS', 'Microcontrollers & Interfacing'],
        assignedSubjects: [
          {
            subjectName: 'Real-Time Embedded RTOS',
            subjectCode: 'ES301',
            targetCourse: 'M.Tech Embedded Systems - Sem 3',
            targetDepartment: 'Electronics & Comm.',
            day: 'Thursday',
            time: '02:00 PM - 03:00 PM',
            room: 'VLSI-Lab 1',
          },
          {
            subjectName: 'Microcontrollers & Interfacing',
            subjectCode: 'EC401',
            targetCourse: 'B.Tech Electronics & Comm. - Sem 4',
            targetDepartment: 'Electronics & Comm.',
            day: 'Wednesday',
            time: '09:00 AM - 10:00 AM',
            room: 'EC-302',
          },
        ],
        officeHours: 'Tue & Fri, 3:00 PM – 4:30 PM',
        cabin: 'Academic Block C - Cabin 302',
        email: 'kavita.kulkarni@smartcampus.edu.in',
        instituteEmail: 'kavita.kulkarni@smartcampus.edu.in',
        employeeId: 'FAC2024EC02',
        phone: '+91 98450 88250',
        experienceYears: 15,
      },
      {
        id: 'FAC-008',
        name: 'Prof. Arvind Rao',
        designation: 'Assistant Professor',
        department: 'Electronics & Comm.',
        status: 'Active',
        subjects: ['Power Electronics & Drives', 'Control Systems Engineering'],
        assignedSubjects: [
          {
            subjectName: 'Power Electronics & Drives',
            subjectCode: 'EE501',
            targetCourse: 'B.Tech Electrical Engineering - Sem 5',
            targetDepartment: 'Electronics & Comm.',
            day: 'Tuesday',
            time: '09:00 AM - 10:00 AM',
            room: 'EE-104',
          },
          {
            subjectName: 'Control Systems Engineering',
            subjectCode: 'EE401',
            targetCourse: 'B.Tech Electrical Engineering - Sem 4',
            targetDepartment: 'Electronics & Comm.',
            day: 'Friday',
            time: '01:30 PM - 02:30 PM',
            room: 'EE-104',
          },
        ],
        officeHours: 'Wed & Fri, 11:00 AM – 12:30 PM',
        cabin: 'Academic Block C - Cabin 318',
        email: 'arvind.rao@smartcampus.edu.in',
        instituteEmail: 'arvind.rao@smartcampus.edu.in',
        employeeId: 'FAC2024EC03',
        phone: '+91 98450 88274',
        experienceYears: 6,
      },
      {
        id: 'FAC-009',
        name: 'Dr. Harish Deshpande',
        designation: 'Professor & HOD',
        department: 'Mechanical Engineering',
        status: 'Active',
        subjects: ['Thermodynamics & Heat Transfer', 'Kinematics of Machinery'],
        assignedSubjects: [
          {
            subjectName: 'Thermodynamics & Heat Transfer',
            subjectCode: 'ME501',
            targetCourse: 'B.Tech Mechanical Engineering - Sem 5',
            targetDepartment: 'Mechanical Engineering',
            day: 'Monday',
            time: '09:00 AM - 10:00 AM',
            room: 'ME-201',
          },
          {
            subjectName: 'Kinematics of Machinery',
            subjectCode: 'ME401',
            targetCourse: 'B.Tech Mechanical Engineering - Sem 4',
            targetDepartment: 'Mechanical Engineering',
            day: 'Thursday',
            time: '11:30 AM - 12:30 PM',
            room: 'ME-202',
          },
        ],
        officeHours: 'Mon & Wed, 3:00 PM – 4:30 PM',
        cabin: 'Mechanical Block D - Cabin 101',
        email: 'harish.deshpande@smartcampus.edu.in',
        instituteEmail: 'harish.deshpande@smartcampus.edu.in',
        employeeId: 'FAC2024ME01',
        phone: '+91 98231 44102',
        experienceYears: 16,
      },
      {
        id: 'FAC-010',
        name: 'Prof. Nitin Gokhale',
        designation: 'Associate Professor',
        department: 'Mechanical Engineering',
        status: 'Active',
        subjects: ['CAD/CAM & CNC Systems', 'Industrial Robotics & Kinematics'],
        assignedSubjects: [
          {
            subjectName: 'CAD/CAM & CNC Systems',
            subjectCode: 'ME502',
            targetCourse: 'B.Tech Mechanical Engineering - Sem 5',
            targetDepartment: 'Mechanical Engineering',
            day: 'Wednesday',
            time: '10:15 AM - 11:15 AM',
            room: 'CAD-Lab',
          },
          {
            subjectName: 'Industrial Robotics & Kinematics',
            subjectCode: 'MR301',
            targetCourse: 'M.Tech CAD/CAM & Robotics - Sem 3',
            targetDepartment: 'Mechanical Engineering',
            day: 'Tuesday',
            time: '02:00 PM - 03:00 PM',
            room: 'Robotics-Lab',
          },
        ],
        officeHours: 'Tue & Thu, 4:00 PM – 5:15 PM',
        cabin: 'Mechanical Block D - Cabin 109',
        email: 'nitin.gokhale@smartcampus.edu.in',
        instituteEmail: 'nitin.gokhale@smartcampus.edu.in',
        employeeId: 'FAC2024ME02',
        phone: '+91 98231 44118',
        experienceYears: 10,
      },
      {
        id: 'FAC-011',
        name: 'Dr. Sunita Patil',
        designation: 'Assistant Professor',
        department: 'Mechanical Engineering',
        status: 'Active',
        subjects: ['Fluid Mechanics & Hydraulics', 'Sensors, Actuators & PLC Automation'],
        assignedSubjects: [
          {
            subjectName: 'Fluid Mechanics & Hydraulics',
            subjectCode: 'ME503',
            targetCourse: 'B.Tech Mechanical Engineering - Sem 5',
            targetDepartment: 'Mechanical Engineering',
            day: 'Friday',
            time: '09:00 AM - 10:00 AM',
            room: 'ME-201',
          },
          {
            subjectName: 'Sensors, Actuators & PLC Automation',
            subjectCode: 'MX501',
            targetCourse: 'B.Tech Mechatronics - Sem 5',
            targetDepartment: 'Mechanical Engineering',
            day: 'Thursday',
            time: '09:00 AM - 10:00 AM',
            room: 'MX-105',
          },
        ],
        officeHours: 'Mon & Fri, 2:00 PM – 3:30 PM',
        cabin: 'Mechanical Block D - Cabin 114',
        email: 'sunita.patil@smartcampus.edu.in',
        instituteEmail: 'sunita.patil@smartcampus.edu.in',
        employeeId: 'FAC2024ME03',
        phone: '+91 98231 44149',
        experienceYears: 8,
      },
      {
        id: 'FAC-012',
        name: 'Dr. Rameshwar Iyer',
        designation: 'Professor & HOD',
        department: 'Civil Engineering',
        status: 'Active',
        subjects: ['Structural Analysis & Design', 'Finite Element Structural Modeling'],
        assignedSubjects: [
          {
            subjectName: 'Structural Analysis & Design',
            subjectCode: 'CE501',
            targetCourse: 'B.Tech Civil Engineering - Sem 5',
            targetDepartment: 'Civil Engineering',
            day: 'Monday',
            time: '10:15 AM - 11:15 AM',
            room: 'CE-101',
          },
          {
            subjectName: 'Finite Element Structural Modeling',
            subjectCode: 'SE301',
            targetCourse: 'M.Tech Structural Engineering - Sem 3',
            targetDepartment: 'Civil Engineering',
            day: 'Thursday',
            time: '02:00 PM - 03:00 PM',
            room: 'Struct-Lab',
          },
        ],
        officeHours: 'Tue & Thu, 2:30 PM – 4:00 PM',
        cabin: 'Civil Engineering Block E - Cabin 201',
        email: 'rameshwar.iyer@smartcampus.edu.in',
        instituteEmail: 'rameshwar.iyer@smartcampus.edu.in',
        employeeId: 'FAC2024CE01',
        phone: '+91 98232 66104',
        experienceYears: 17,
      },
      {
        id: 'FAC-013',
        name: 'Prof. Snehal Bhosale',
        designation: 'Associate Professor',
        department: 'Civil Engineering',
        status: 'Active',
        subjects: ['Geotechnical Engineering', 'Concrete Technology & Testing'],
        assignedSubjects: [
          {
            subjectName: 'Geotechnical Engineering',
            subjectCode: 'CE502',
            targetCourse: 'B.Tech Civil Engineering - Sem 5',
            targetDepartment: 'Civil Engineering',
            day: 'Wednesday',
            time: '09:00 AM - 10:00 AM',
            room: 'Geo-Lab',
          },
          {
            subjectName: 'Concrete Technology & Testing',
            subjectCode: 'CE401',
            targetCourse: 'B.Tech Civil Engineering - Sem 4',
            targetDepartment: 'Civil Engineering',
            day: 'Tuesday',
            time: '11:30 AM - 12:30 PM',
            room: 'CE-103',
          },
        ],
        officeHours: 'Mon & Wed, 11:30 AM – 1:00 PM',
        cabin: 'Civil Engineering Block E - Cabin 206',
        email: 'snehal.bhosale@smartcampus.edu.in',
        instituteEmail: 'snehal.bhosale@smartcampus.edu.in',
        employeeId: 'FAC2024CE02',
        phone: '+91 98232 66127',
        experienceYears: 10,
      },
      {
        id: 'FAC-014',
        name: 'Dr. Vivek Joshi',
        designation: 'Assistant Professor',
        department: 'Civil Engineering',
        status: 'Active',
        subjects: ['Transportation & Highway Engineering', 'Surveying & AutoCAD Drafting'],
        assignedSubjects: [
          {
            subjectName: 'Transportation & Highway Engineering',
            subjectCode: 'CE503',
            targetCourse: 'B.Tech Civil Engineering - Sem 5',
            targetDepartment: 'Civil Engineering',
            day: 'Friday',
            time: '11:30 AM - 12:30 PM',
            room: 'CE-102',
          },
          {
            subjectName: 'Surveying & AutoCAD Drafting',
            subjectCode: 'DC301',
            targetCourse: 'Diploma Civil Engineering - Sem 3',
            targetDepartment: 'Civil Engineering',
            day: 'Saturday',
            time: '11:15 AM - 12:45 PM',
            room: 'CAD-Studio-C',
          },
        ],
        officeHours: 'Thu & Fri, 3:30 PM – 4:45 PM',
        cabin: 'Civil Engineering Block E - Cabin 212',
        email: 'vivek.joshi@smartcampus.edu.in',
        instituteEmail: 'vivek.joshi@smartcampus.edu.in',
        employeeId: 'FAC2024CE03',
        phone: '+91 98232 66152',
        experienceYears: 7,
      },
    ],
    timetable,
    assignments,
    studyMaterials,
    buses: [
      {
        id: 'BUS-01',
        routeNo: 'Route 01 — City Center Express',
        busNumber: 'MH-12-SC-4102',
        driverName: 'Suresh Yadav',
        driverPhone: '+91 98230 11204',
        stops: ['Shivajinagar Gate (7:40 AM)', 'FC Road Junction (7:50 AM)', 'Deccan Corner (8:00 AM)', 'SmartCampus Main Gate (8:30 AM)'],
        departureTime: '07:40 AM',
        etaCampus: '08:30 AM',
        status: 'On Route',
        occupancy: '38 / 45',
      },
      {
        id: 'BUS-02',
        routeNo: 'Route 02 — Kothrud & Karve Nagar',
        busNumber: 'MH-12-SC-4109',
        driverName: 'Mahesh Pawar',
        driverPhone: '+91 98230 11218',
        stops: ['Vanaz Depot (7:35 AM)', 'Paud Phata (7:50 AM)', 'Karve Statue (8:05 AM)', 'SmartCampus Main Gate (8:35 AM)'],
        departureTime: '07:35 AM',
        etaCampus: '08:35 AM',
        status: 'Arrived',
        occupancy: '41 / 45',
      },
      {
        id: 'BUS-03',
        routeNo: 'Route 03 — Viman Nagar & Koregaon',
        busNumber: 'MH-12-SC-4115',
        driverName: 'Ramesh Solanki',
        driverPhone: '+91 98230 11255',
        stops: ['Phoenix Mall Stop (7:25 AM)', 'Kalyani Nagar (7:40 AM)', 'Bund Garden (7:55 AM)', 'SmartCampus Main Gate (8:42 AM)'],
        departureTime: '07:25 AM',
        etaCampus: '08:42 AM',
        status: 'Delayed',
        occupancy: '34 / 45',
      },
      {
        id: 'BUS-04',
        routeNo: 'Route 04 — Hinjewadi & Wakad Shuttle',
        busNumber: 'MH-12-SC-4122',
        driverName: 'Prakash Jadhav',
        driverPhone: '+91 98230 11289',
        stops: ['Hinjewadi Phase 1 (7:20 AM)', 'Wakad Chowk (7:38 AM)', 'Baner Phata (7:58 AM)', 'SmartCampus Main Gate (8:30 AM)'],
        departureTime: '07:20 AM',
        etaCampus: '08:30 AM',
        status: 'On Route',
        occupancy: '43 / 45',
      },
    ],
    fees,
    notices: [
      {
        id: 'NTC-01',
        title: 'End-Semester Theory Exam Timetable Released (Dec 2026)',
        category: 'Exam',
        date: '2026-11-24',
        author: 'Controller of Examinations',
        pinned: true,
        description:
          'B.Tech Semester 5 theory examinations begin 14 Dec 2026. Students with attendance below 75% in any course must meet their Department HOD with medical/valid documentation before 3 Dec 2026.',
      },
      {
        id: 'NTC-02',
        title: 'Google & Atlassian Campus Placement Orientation — Pre-Final Year',
        category: 'Placement',
        date: '2026-11-22',
        author: 'Training & Placement Cell',
        pinned: true,
        description:
          'Mandatory briefing for 5th semester CS/IT/ECE students on summer internship coding rounds, resume templates, and DSA mock interviews on Saturday 10:00 AM at Main Auditorium.',
      },
      {
        id: 'NTC-03',
        title: 'Smart India Hackathon Internal Round Registrations Open',
        category: 'Event',
        date: '2026-11-20',
        author: 'Innovation & Incubation Center',
        pinned: false,
        description:
          'Form teams of 6 (with at least 1 female member) and submit problem statements on Smart Education, FinTech, or Campus Sustainability by 5 Dec 2026.',
      },
      {
        id: 'NTC-04',
        title: 'Semester 5 Examination Fee Portal Closing on 5 Dec',
        category: 'Admin',
        date: '2026-11-18',
        author: 'Accounts & Finance Office',
        pinned: false,
        description:
          'Clear pending examination dues of ₹3,500 via the Fees Management portal before 5 Dec 2026 to avoid a late fine of ₹250/day.',
      },
      {
        id: 'NTC-05',
        title: '24x7 Central Library Hours Extended During Prep Leave',
        category: 'Admin',
        date: '2026-11-15',
        author: 'Chief Librarian',
        pinned: false,
        description:
          'Reading rooms on Floors 2 & 3 will remain open round-the-clock from 1 Dec to 28 Dec 2026. Carry valid Campus Smart ID cards for biometric entry.',
      },
    ],
    complaints: [
      {
        id: 'TKT-1042',
        studentName: 'Aarav Sharma',
        roll: 'CS202401',
        category: 'IT/Wi-Fi',
        subject: 'EduRoam Wi-Fi frequent drops on Aryabhatta Hostel 3rd Floor',
        createdAt: '2026-11-23',
        status: 'In Progress',
        priority: 'High',
        response: 'Network Team replaced AP-304 switch; monitoring packet stability for 24 hours.',
      },
      {
        id: 'TKT-1039',
        studentName: 'Diya Patel',
        roll: 'CS202402',
        category: 'Hostel',
        subject: 'Solar water heater maintenance in Gargi Bhavan Wing B',
        createdAt: '2026-11-21',
        status: 'Resolved',
        priority: 'Medium',
        response: 'Thermostat valve replaced by Hostel Engineering staff on 22 Nov.',
      },
      {
        id: 'TKT-1045',
        studentName: 'Rohan Kulkarni',
        roll: 'CS202403',
        category: 'Transport',
        subject: 'Bus Route 03 delayed by 15 mins near Bund Garden signal',
        createdAt: '2026-11-24',
        status: 'Open',
        priority: 'Medium',
        response: 'Assigned to Transport Supervisor for morning dispatch adjustment.',
      },
      {
        id: 'TKT-1033',
        studentName: 'Ishaan Chatterjee',
        roll: 'EC202414',
        category: 'Academics',
        subject: 'Lab-2 Dual Boot Linux image missing Valgrind & GDB packages',
        createdAt: '2026-11-17',
        status: 'Resolved',
        priority: 'Low',
        response: 'CS Systems Admin updated the lab image across all 45 workstations.',
      },
    ],
    attendanceRecords: [],
  };
}

function generateBulkStudents() {
  return buildBuiltInStudentsAndFees().students;
}

module.exports = {
  CLASS_BLUEPRINTS,
  generateBulkStudents,
  getBuiltInInitialData,
};
