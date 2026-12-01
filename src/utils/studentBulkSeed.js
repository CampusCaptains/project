export const HARD_COPY_STATUSES = [
  'Not Required',
  'Pending Hard Copy',
  'Submitted Hard Copy',
  'Verified',
];

export function computeLetterGrade(marks, maxMarks = 25) {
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

const INSTITUTIONAL_STRUCTURE = [
  {
    department: 'Computer Science',
    courses: [
      { course: 'B.Tech Computer Science', code: 'BTCS', maxSem: 8 },
      { course: 'M.Tech AI & Machine Learning', code: 'MTAI', maxSem: 4 },
      { course: 'BCA', code: 'BCA', maxSem: 6 },
    ],
    mentors: ['Dr. Meera Krishnan', 'Prof. Rajesh Verma', 'Prof. Rajesh Mehta'],
    subjects: [
      { code: 'CS501', subject: 'Data Structures & Algorithms', faculty: 'Dr. Meera Krishnan' },
      { code: 'CS502', subject: 'Operating Systems', faculty: 'Prof. Rajesh Mehta' },
      { code: 'CS505', subject: 'Software Engineering', faculty: 'Dr. Meera Krishnan' },
    ],
  },
  {
    department: 'Information Technology',
    courses: [
      { course: 'B.Tech Information Technology', code: 'BTIT', maxSem: 8 },
      { course: 'MCA', code: 'MCA', maxSem: 6 },
      { course: 'B.Sc Data Science', code: 'BSDS', maxSem: 6 },
    ],
    mentors: ['Dr. Ananya Deshmukh', 'Prof. Siddharth Joshi', 'Dr. Priya Nair'],
    subjects: [
      { code: 'IT401', subject: 'Web Technologies & Cloud', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'CS503', subject: 'Database Management Systems', faculty: 'Dr. Ananya Deshmukh' },
      { code: 'IT402', subject: 'Information Security', faculty: 'Prof. Siddharth Joshi' },
    ],
  },
  {
    department: 'Electronics & Comm.',
    courses: [
      { course: 'B.Tech Electronics & Comm.', code: 'BTEC', maxSem: 8 },
      { course: 'M.Tech Embedded Systems', code: 'MTES', maxSem: 4 },
      { course: 'B.Tech Electrical Engineering', code: 'BTEE', maxSem: 8 },
    ],
    mentors: ['Prof. Vikramaditya Nair', 'Dr. Kavita Kulkarni', 'Prof. Arvind Rao'],
    subjects: [
      { code: 'EC501', subject: 'Digital Signal Processing', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'CS504', subject: 'Computer Networks', faculty: 'Prof. Vikramaditya Nair' },
      { code: 'EC502', subject: 'Embedded IoT Systems', faculty: 'Dr. Kavita Kulkarni' },
    ],
  },
  {
    department: 'Mechanical Engineering',
    courses: [
      { course: 'B.Tech Mechanical Engineering', code: 'BTME', maxSem: 8 },
      { course: 'M.Tech CAD/CAM & Robotics', code: 'MTCR', maxSem: 4 },
      { course: 'B.Tech Mechatronics', code: 'BTMX', maxSem: 8 },
    ],
    mentors: ['Dr. Harish Deshpande', 'Prof. Nitin Gokhale', 'Dr. Sunita Patil'],
    subjects: [
      { code: 'ME501', subject: 'Thermodynamics & Heat Transfer', faculty: 'Dr. Harish Deshpande' },
      { code: 'ME502', subject: 'CAD/CAM & Robotics', faculty: 'Prof. Nitin Gokhale' },
      { code: 'ME503', subject: 'Fluid Mechanics', faculty: 'Dr. Sunita Patil' },
    ],
  },
  {
    department: 'Civil Engineering',
    courses: [
      { course: 'B.Tech Civil Engineering', code: 'BTCE', maxSem: 8 },
      { course: 'M.Tech Structural Engineering', code: 'MTSE', maxSem: 4 },
      { course: 'Diploma Civil Engineering', code: 'DPCE', maxSem: 6 },
    ],
    mentors: ['Dr. Rameshwar Iyer', 'Prof. Snehal Bhosale', 'Dr. Vivek Joshi'],
    subjects: [
      { code: 'CE501', subject: 'Structural Analysis & Design', faculty: 'Dr. Rameshwar Iyer' },
      { code: 'CE502', subject: 'Geotechnical Engineering', faculty: 'Prof. Snehal Bhosale' },
      { code: 'CE503', subject: 'Transportation & Surveying', faculty: 'Dr. Vivek Joshi' },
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

export function generateBulkStudentsLocal(studentsPerClass = 10) {
  const students = [];
  let seq = 1;

  for (const deptSpec of INSTITUTIONAL_STRUCTURE) {
    for (const courseSpec of deptSpec.courses) {
      const batches = [
        {
          id: 'odd',
          shortCode: 'A',
          semesters: Array.from({ length: courseSpec.maxSem }, (_, i) => i + 1).filter(
            (s) => s % 2 === 1
          ),
        },
        {
          id: 'even',
          shortCode: 'B',
          semesters: Array.from({ length: courseSpec.maxSem }, (_, i) => i + 1).filter(
            (s) => s % 2 === 0
          ),
        },
      ];

      for (const batch of batches) {
        for (let idx = 0; idx < studentsPerClass; idx += 1) {
          const numStr = String(seq).padStart(3, '0');
          const first = FIRST_NAMES[(seq * 7 + idx * 3) % FIRST_NAMES.length];
          const last = LAST_NAMES[(seq * 11 + idx * 5) % LAST_NAMES.length];
          const name = `${first} ${last}`;
          const semester = batch.semesters[idx % batch.semesters.length];
          const section = idx % 2 === 0 ? 'A' : 'B';
          const roll = `${courseSpec.code}${batch.shortCode}2026${String(idx + 1).padStart(2, '0')}`;
          const id = `STU-BULK-${numStr}`;
          const slug = `${first}.${last}.${numStr}`.toLowerCase().replace(/[^a-z0-9.]/g, '');
          const instituteEmail = `${slug}@smartcampus.edu.in`;

          const totalFee = courseSpec.course.startsWith('M.Tech')
            ? 82000
            : courseSpec.course.startsWith('Diploma')
            ? 42000
            : 68500;
          const feePattern = seq % 5;
          const paidAmount =
            feePattern === 0 ? 0 : feePattern === 1 ? Math.round(totalFee * 0.5) : totalFee;
          const feeStatus =
            paidAmount >= totalFee ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';
          const cgpa = Number((6.6 + ((seq * 13 + idx * 7) % 31) * 0.1).toFixed(2));
          const phoneMid = String(10000 + ((seq * 7919) % 89999)).padStart(5, '0');
          const phoneEnd = String(10000 + ((seq * 4127) % 89999)).padStart(5, '0');

          const attendance = deptSpec.subjects.map((subj, sIdx) => {
            const total = 36 + ((seq + sIdx) % 5);
            const isAtRisk = seq % 9 === 0 && sIdx === 0;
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
            department: deptSpec.department,
            course: courseSpec.course,
            courseSemester: `${courseSpec.course} - Sem ${semester}`,
            semester,
            batch: batch.id,
            section,
            status: 'Active',
            email: instituteEmail,
            instituteEmail,
            phone: `+91 98${phoneMid.slice(0, 3)} ${phoneEnd}`,
            cgpa,
            mentor: deptSpec.mentors[idx % deptSpec.mentors.length],
            hostel: HOSTELS[(seq + idx) % HOSTELS.length],
            totalFee,
            paidAmount,
            feeStatus,
            attendance,
          });

          seq += 1;
        }
      }
    }
  }

  return students;
}
