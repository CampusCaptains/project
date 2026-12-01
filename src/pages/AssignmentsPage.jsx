import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Paperclip,
  Plus,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CAMPUS_DEPARTMENTS,
  departmentsMatch,
  useCampus,
} from '../context/CampusContext';
import { downloadBase64File, readFileAsBase64 } from '../utils/fileHelpers';
import {
  CascadeFilterBar,
  SortBar,
  SortIcon,
  sortRows,
  useCascadeFilter,
  useTableSort,
} from '../components/CascadeFilterBar';
import { ACADEMIC_DEPARTMENTS, inferSemester } from '../utils/academicStructure';
import { computeLetterGrade, HARD_COPY_STATUSES } from '../utils/studentBulkSeed';

const STATUS_FILTERS = ['All', 'Pending', 'Submitted', 'Graded'];

const HARD_COPY_BADGE_STYLES = {
  'Not Required': 'bg-slate-100 text-slate-600 ring-slate-200',
  'Pending Hard Copy': 'bg-amber-50 text-amber-800 ring-amber-200',
  'Submitted Hard Copy': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Verified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export default function AssignmentsPage({ globalSearch = '' }) {
  const {
    data,
    currentUser,
    activeRole,
    activeStudent,
    facultyDepartments,
    facultySubjects,
    visibleStudents,
    addAssignment,
    deleteAssignment,
    submitAssignmentWork,
    gradeAssignmentSubmission,
  } = useCampus();

  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = activeRole === 'faculty' || activeRole === 'admin';
  const isStudent = activeRole === 'student';

  const allowedDepts = useMemo(() => {
    if (activeRole === 'faculty' && facultyDepartments.length > 0) {
      return facultyDepartments;
    }
    return ACADEMIC_DEPARTMENTS;
  }, [activeRole, facultyDepartments]);

  const cascade = useCascadeFilter(activeRole === 'faculty' ? allowedDepts : []);
  const { sortKey, sortDir, toggleSort } = useTableSort('dueDate', 'asc');
  const {
    sortKey: reviewSortKey,
    sortDir: reviewSortDir,
    toggleSort: toggleReviewSort,
  } = useTableSort('studentName', 'asc');

  // Student submission modal state
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [submissionNote, setSubmissionNote] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submissionError, setSubmissionError] = useState('');
  const [submittingBusy, setSubmittingBusy] = useState(false);

  // Faculty submissions & grading modal state
  const [reviewingAssignmentId, setReviewingAssignmentId] = useState(null);
  const [gradeDrafts, setGradeDrafts] = useState({}); // { [studentId]: { marks, feedback, savedMsg } }
  const [savingStudentId, setSavingStudentId] = useState(null);

  // Create Assignment form state
  const defaultFacultySubj = facultySubjects[0];
  const [form, setForm] = useState({
    title: '',
    subject: defaultFacultySubj?.subjectName || 'Data Structures & Algorithms',
    code: defaultFacultySubj?.subjectCode || 'CS501',
    department:
      defaultFacultySubj?.targetDepartment ||
      currentUser?.department ||
      'Computer Science',
    dueDate: '2026-12-08',
    maxMarks: 25,
    hardCopyRequired: false,
    description: '',
  });
  const [createAttachment, setCreateAttachment] = useState(null);
  const [createError, setCreateError] = useState('');

  const query = globalSearch.trim().toLowerCase();

  // Role-isolated assignments list
  const roleScopedAssignments = useMemo(() => {
    const all = data.assignments || [];
    if (isStudent) {
      const studentDept = activeStudent?.department;
      const studentCodes = new Set(
        (activeStudent?.attendance || []).map((a) => a.code?.toUpperCase())
      );
      return all.filter((item) => {
        const code = (item.subjectCode || item.code || '').toUpperCase();
        return (
          (!item.department && studentCodes.has(code)) ||
          departmentsMatch(item.department, studentDept) ||
          studentCodes.has(code)
        );
      });
    }
    if (activeRole === 'faculty') {
      const facCodes = new Set(
        facultySubjects.map((s) => s.subjectCode?.toUpperCase()).filter(Boolean)
      );
      const facNames = new Set(
        facultySubjects.map((s) => s.subjectName?.toLowerCase()).filter(Boolean)
      );
      return all.filter((item) => {
        const code = (item.subjectCode || item.code || '').toUpperCase();
        const subj = (item.subject || '').toLowerCase();
        return (
          facCodes.has(code) ||
          facNames.has(subj) ||
          (item.createdById && item.createdById === currentUser?.id) ||
          (item.createdBy && item.createdBy === currentUser?.name) ||
          (item.faculty && item.faculty === currentUser?.name)
        );
      });
    }
    return all;
  }, [
    data.assignments,
    isStudent,
    activeStudent,
    activeRole,
    facultySubjects,
    currentUser,
  ]);

  // Helper to get student-specific submission & status
  const getStudentSubmission = (item) => {
    if (!activeStudent) return null;
    return (item.submissions || []).find((s) => s.studentId === activeStudent.id) || null;
  };

  const getEffectiveStatus = (item) => {
    if (isStudent) {
      const sub = getStudentSubmission(item);
      return sub?.status || 'Pending';
    }
    const digitalSubs = (item.submissions || []).filter(
      (s) => s.status === 'Submitted' || s.status === 'Graded'
    );
    if (digitalSubs.length > 0 && digitalSubs.every((s) => s.status === 'Graded')) return 'Graded';
    if (digitalSubs.length > 0) return 'Submitted';
    return 'Pending';
  };

  const filtered = useMemo(() => {
    const matched = roleScopedAssignments.filter((item) => {
      if (!isStudent && !cascade.filterAcademicItem(item)) return false;
      const effectiveStatus = getEffectiveStatus(item);
      const matchesStatus =
        statusFilter === 'All' || effectiveStatus === statusFilter;
      const code = item.subjectCode || item.code || '';
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        code.toLowerCase().includes(query) ||
        (item.department || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
    return sortRows(matched, sortKey, sortDir, (item, key) => {
      if (key === 'semester') return inferSemester(item) ?? 0;
      if (key === 'status') return getEffectiveStatus(item);
      if (key === 'score') {
        if (isStudent) {
          const sub = getStudentSubmission(item);
          return sub?.marks != null ? Number(sub.marks) : -1;
        }
        return Number(item.maxMarks ?? 0);
      }
      return item?.[key];
    });
  }, [roleScopedAssignments, cascade, statusFilter, query, activeStudent?.id, isStudent, sortKey, sortDir]);

  const reviewingAssignment = useMemo(
    () =>
      (data.assignments || []).find((a) => a.id === reviewingAssignmentId) || null,
    [data.assignments, reviewingAssignmentId]
  );

  // Build roster for the currently reviewed assignment (strictly scoped to visibleStudents for faculty)
  const reviewRoster = useMemo(() => {
    if (!reviewingAssignment || !canManage) return [];
    const submissions = reviewingAssignment.submissions || [];
    const subByStudentId = new Map(submissions.map((s) => [s.studentId, s]));

    const baseRoster = activeRole === 'faculty' ? visibleStudents : data.students || [];
    const deptStudents = baseRoster.filter(
      (st) =>
        !reviewingAssignment.department ||
        departmentsMatch(st.department, reviewingAssignment.department)
    );

    const rows = deptStudents.map((st) => {
      const sub = subByStudentId.get(st.id) || null;
      return {
        studentId: st.id,
        studentName: st.name,
        studentRoll: st.roll,
        studentEmail: st.email,
        department: st.department,
        submission: sub,
        status: sub?.status || 'Pending',
      };
    });

    // Include any submission whose student isn't in deptStudents
    submissions.forEach((sub) => {
      if (!rows.some((r) => r.studentId === sub.studentId)) {
        rows.push({
          studentId: sub.studentId,
          studentName: sub.studentName,
          studentRoll: sub.studentRoll || '',
          studentEmail: sub.studentEmail || '',
          department: sub.department || reviewingAssignment.department || '',
          submission: sub,
          status: sub.status || 'Submitted',
        });
      }
    });

    return sortRows(rows, reviewSortKey, reviewSortDir, (row, key) => {
      if (key === 'marks') {
        return row.submission?.marks != null ? Number(row.submission.marks) : -1;
      }
      if (key === 'hardCopyStatus') {
        return (
          row.submission?.hardCopyStatus ||
          (reviewingAssignment.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required')
        );
      }
      return row?.[key];
    });
  }, [reviewingAssignment, canManage, activeRole, visibleStudents, data.students, reviewSortKey, reviewSortDir]);

  const openCreateModal = () => {
    if (!canManage) return;
    const first = facultySubjects[0];
    setForm({
      title: '',
      subject: first?.subjectName || 'Data Structures & Algorithms',
      code: first?.subjectCode || 'CS501',
      department:
        first?.targetDepartment || currentUser?.department || 'Computer Science',
      dueDate: '2026-12-08',
      maxMarks: 25,
      hardCopyRequired: false,
      description: '',
    });
    setCreateAttachment(null);
    setCreateError('');
    setCreateOpen(true);
  };

  const handleSelectFacultySubject = (code) => {
    const matched = facultySubjects.find((s) => s.subjectCode === code);
    if (matched) {
      setForm((prev) => ({
        ...prev,
        code: matched.subjectCode,
        subject: matched.subjectName,
        department: matched.targetDepartment || prev.department,
      }));
    }
  };

  const handleCreateFileChange = async (e) => {
    const file = e.target.files?.[0];
    setCreateError('');
    if (!file) {
      setCreateAttachment(null);
      return;
    }
    try {
      const encoded = await readFileAsBase64(file);
      setCreateAttachment(encoded);
    } catch (err) {
      setCreateError(err.message);
      e.target.value = '';
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addAssignment({
      title: form.title.trim(),
      subject: form.subject.trim(),
      code: form.code.trim().toUpperCase(),
      subjectCode: form.code.trim().toUpperCase(),
      department: form.department,
      dueDate: form.dueDate,
      maxMarks: Number(form.maxMarks) || 25,
      hardCopyRequired: Boolean(form.hardCopyRequired),
      faculty: currentUser?.name || 'Faculty',
      createdBy: currentUser?.name || 'Faculty',
      createdById: currentUser?.id || '',
      description: form.description.trim(),
      fileName: createAttachment?.fileName || '',
      fileType: createAttachment?.fileType || '',
      fileData: createAttachment?.fileData || '',
      status: 'Pending',
      marks: null,
      submissions: [],
    });
    setCreateOpen(false);
  };

  const openSubmitModal = (item) => {
    const existing = getStudentSubmission(item);
    setSubmittingAssignment(item);
    setSubmissionNote(existing?.submissionNote || '');
    setSubmissionFile(
      existing?.fileData
        ? {
            fileName: existing.fileName,
            fileType: existing.fileType,
            fileData: existing.fileData,
          }
        : null
    );
    setSubmissionError('');
  };

  const handleSubmissionFileChange = async (e) => {
    const file = e.target.files?.[0];
    setSubmissionError('');
    if (!file) return;
    try {
      const encoded = await readFileAsBase64(file);
      setSubmissionFile(encoded);
    } catch (err) {
      setSubmissionError(err.message);
      e.target.value = '';
    }
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!submittingAssignment || !activeStudent) return;
    if (!submissionNote.trim() && !submissionFile?.fileData) {
      setSubmissionError('Please enter a submission note or attach a file.');
      return;
    }
    setSubmittingBusy(true);
    try {
      await submitAssignmentWork(submittingAssignment.id, {
        studentId: activeStudent.id,
        studentName: activeStudent.name,
        studentEmail: activeStudent.email || currentUser?.email || '',
        studentRoll: activeStudent.roll || '',
        department: activeStudent.department || currentUser?.department || '',
        submissionNote: submissionNote.trim(),
        fileName: submissionFile?.fileName || '',
        fileType: submissionFile?.fileType || '',
        fileData: submissionFile?.fileData || '',
      });
      setSubmittingAssignment(null);
    } finally {
      setSubmittingBusy(false);
    }
  };

  const openReviewModal = (item) => {
    setReviewingAssignmentId(item.id);
    const defaultHC = item.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required';
    const drafts = {};
    (item.submissions || []).forEach((s) => {
      drafts[s.studentId] = {
        marks: s.marks !== null && s.marks !== undefined ? String(s.marks) : '',
        grade:
          s.grade ||
          (s.marks !== null && s.marks !== undefined
            ? computeLetterGrade(s.marks, item.maxMarks)
            : ''),
        feedback: s.feedback || '',
        hardCopyStatus: s.hardCopyStatus || defaultHC,
        hardCopyReceivedDate: s.hardCopyReceivedDate || '',
        hardCopyNotes: s.hardCopyNotes || '',
        savedMsg: '',
      };
    });
    setGradeDrafts(drafts);
  };

  const updateDraft = (studentId, key, value, maxMarks = 25, defaultHC = 'Not Required') => {
    setGradeDrafts((prev) => {
      const existing = prev[studentId] || {
        marks: '',
        grade: '',
        feedback: '',
        hardCopyStatus: defaultHC,
        hardCopyReceivedDate: '',
        hardCopyNotes: '',
      };
      const next = {
        ...existing,
        savedMsg: '',
        [key]: value,
      };
      if (key === 'marks') {
        next.grade = value === '' ? '' : computeLetterGrade(value, maxMarks);
      }
      if (
        key === 'hardCopyStatus' &&
        (value === 'Submitted Hard Copy' || value === 'Verified') &&
        !existing.hardCopyReceivedDate
      ) {
        next.hardCopyReceivedDate = new Date().toISOString().slice(0, 10);
      }
      return {
        ...prev,
        [studentId]: next,
      };
    });
  };

  const handleSaveStudentGrade = async (row) => {
    if (!reviewingAssignment) return;
    const defaultHC = reviewingAssignment.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required';
    const draft = gradeDrafts[row.studentId] || {
      marks:
        row.submission?.marks !== null && row.submission?.marks !== undefined
          ? String(row.submission.marks)
          : '',
      grade: row.submission?.grade || '',
      feedback: row.submission?.feedback || '',
      hardCopyStatus: row.submission?.hardCopyStatus || defaultHC,
      hardCopyReceivedDate: row.submission?.hardCopyReceivedDate || '',
      hardCopyNotes: row.submission?.hardCopyNotes || '',
    };
    const maxMarks = Number(reviewingAssignment.maxMarks) || 25;
    const hasMarks = draft.marks !== '' && draft.marks !== null && draft.marks !== undefined;
    const numeric = hasMarks ? Math.min(maxMarks, Math.max(0, Number(draft.marks) || 0)) : null;
    const resolvedGrade = hasMarks
      ? draft.grade?.trim() || computeLetterGrade(numeric, maxMarks)
      : draft.grade?.trim() || '';

    setSavingStudentId(row.studentId);
    try {
      await gradeAssignmentSubmission(reviewingAssignment.id, {
        studentId: row.studentId,
        studentName: row.studentName,
        studentEmail: row.studentEmail,
        studentRoll: row.studentRoll,
        department: row.department,
        marks: numeric,
        grade: resolvedGrade,
        feedback: draft.feedback || '',
        hardCopyStatus: draft.hardCopyStatus || defaultHC,
        hardCopyReceivedDate: draft.hardCopyReceivedDate || '',
        hardCopyNotes: draft.hardCopyNotes || '',
        gradedBy: currentUser?.name || 'Faculty',
      });
      setGradeDrafts((prev) => ({
        ...prev,
        [row.studentId]: {
          ...draft,
          marks: hasMarks ? String(numeric) : '',
          grade: resolvedGrade,
          savedMsg: 'Saved',
        },
      }));
    } finally {
      setSavingStudentId(null);
    }
  };

  const statusStyles = {
    Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    Submitted: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    Graded: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Assignments</h2>
            <p className="text-xs text-slate-500">
              {isStudent
                ? `${activeStudent?.department || 'Department'} coursework • Showing ${filtered.length} of ${roleScopedAssignments.length} tasks`
                : activeRole === 'faculty'
                ? `Assigned subject coursework • Click any assignment to review student submissions & grade`
                : `Showing ${filtered.length} of ${roleScopedAssignments.length} coursework tasks`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((status) => {
              const count =
                status === 'All'
                  ? roleScopedAssignments.length
                  : roleScopedAssignments.filter((a) => getEffectiveStatus(a) === status)
                      .length;
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            {canManage && (
              <button
                type="button"
                onClick={openCreateModal}
                className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Create Assignment
              </button>
            )}
          </div>
        </div>

        {!isStudent && (
          <CascadeFilterBar
            filterState={cascade}
            depts={allowedDepts}
            showCourse
            showSemester
            recordCount={filtered.length}
            recordLabel="assignment"
          />
        )}

        <SortBar
          options={[
            { key: 'dueDate', label: 'Due Date' },
            { key: 'title', label: 'Title' },
            { key: 'department', label: 'Department' },
            { key: 'semester', label: 'Semester' },
            { key: 'status', label: 'Status' },
            { key: 'score', label: isStudent ? 'Score' : 'Max Marks' },
          ]}
          sortKey={sortKey}
          sortDir={sortDir}
          onToggle={toggleSort}
        />
      </div>

      {/* Assignments Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const code = item.subjectCode || item.code || '';
          const mySub = isStudent ? getStudentSubmission(item) : null;
          const displayStatus = getEffectiveStatus(item);
          const deptStudentsCount = (data.students || []).filter(
            (st) => !item.department || departmentsMatch(st.department, item.department)
          ).length;
          const submittedCount = (item.submissions || []).filter(
            (s) => s.status === 'Submitted' || s.status === 'Graded'
          ).length;
          const gradedCount = (item.submissions || []).filter(
            (s) => s.status === 'Graded'
          ).length;

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <ClipboardList className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {code} • {item.department || 'All Depts'} • {item.createdBy || item.faculty}
                      </span>
                      <p className="text-xs font-semibold text-slate-700">{item.subject}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                        statusStyles[displayStatus] || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {displayStatus}
                    </span>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => deleteAssignment(item.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete assignment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {item.description}
                </p>

                {canManage && item.hardCopyRequired && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                    Hard Copy Required •{' '}
                    {(item.submissions || []).filter((s) => s.hardCopyStatus === 'Verified' || s.hardCopyStatus === 'Submitted Hard Copy').length}{' '}
                    received
                  </div>
                )}

                {item.fileData && item.fileName && (
                  <button
                    type="button"
                    onClick={() => downloadBase64File(item.fileData, item.fileName)}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <Download className="h-3 w-3" />
                    Download Brief ({item.fileName})
                  </button>
                )}

                {/* Student submission / grade / hard-copy tracking summary */}
                {isStudent && (mySub || item.hardCopyRequired) && (() => {
                  const hcStatus =
                    mySub?.hardCopyStatus ||
                    (item.hardCopyRequired ? 'Pending Hard Copy' : 'Not Required');
                  const hcBadge =
                    HARD_COPY_BADGE_STYLES[hcStatus] || HARD_COPY_BADGE_STYLES['Not Required'];
                  const letterGrade =
                    mySub?.grade ||
                    (mySub?.marks != null
                      ? computeLetterGrade(mySub.marks, item.maxMarks)
                      : '');
                  return (
                    <div className="mt-3 space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">
                          {mySub?.submittedAt
                            ? `Your Submission (${mySub.submittedAt})`
                            : 'Submission & Physical Tracking'}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${hcBadge}`}
                          >
                            Hard Copy: {hcStatus}
                          </span>
                          {mySub?.fileData && mySub?.fileName && (
                            <button
                              type="button"
                              onClick={() => downloadBase64File(mySub.fileData, mySub.fileName)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                            >
                              <Download className="h-3 w-3" />
                              {mySub.fileName}
                            </button>
                          )}
                        </div>
                      </div>
                      {mySub?.submissionNote && (
                        <p className="text-[11px] text-slate-600">{mySub.submissionNote}</p>
                      )}
                      {mySub?.hardCopyReceivedDate && (
                        <p className="text-[11px] text-slate-500">
                          Hard Copy Received: <strong>{mySub.hardCopyReceivedDate}</strong>
                          {mySub.hardCopyNotes ? ` — ${mySub.hardCopyNotes}` : ''}
                        </p>
                      )}
                      {!mySub?.hardCopyReceivedDate && mySub?.hardCopyNotes && (
                        <p className="text-[11px] text-slate-500">
                          Hard Copy Note: {mySub.hardCopyNotes}
                        </p>
                      )}
                      {mySub?.status === 'Graded' && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2 text-[11px] text-emerald-900">
                          <strong>
                            Graded: {mySub.marks}/{item.maxMarks}
                            {letterGrade ? ` (Grade ${letterGrade})` : ''}
                          </strong>
                          {mySub.feedback ? ` — ${mySub.feedback}` : ''}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Due: {item.dueDate}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {isStudent && mySub?.status === 'Graded' && mySub?.marks !== null
                      ? `Score: ${mySub.marks}/${item.maxMarks}${
                          mySub.grade || computeLetterGrade(mySub.marks, item.maxMarks)
                            ? ` (${mySub.grade || computeLetterGrade(mySub.marks, item.maxMarks)})`
                            : ''
                        }`
                      : `Max: ${item.maxMarks}`}
                  </span>
                </div>

                {isStudent && (!mySub || mySub.status === 'Pending') && (
                  <button
                    type="button"
                    onClick={() => openSubmitModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Submit Assignment
                  </button>
                )}

                {isStudent && mySub && mySub.status === 'Submitted' && (
                  <button
                    type="button"
                    onClick={() => openSubmitModal(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Update Submission
                  </button>
                )}

                {canManage && (
                  <button
                    type="button"
                    onClick={() => openReviewModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Submissions &amp; Grading ({submittedCount}/{deptStudentsCount} • {gradedCount} graded)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No assignments match your role or filter criteria.
        </div>
      )}

      {/* Create Assignment Modal (Faculty / Admin) */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create Assignment</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Assignment Title *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Red-Black Tree Insertion Benchmark"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {activeRole === 'faculty' && facultySubjects.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Quick Pick Assigned Subject
                  </label>
                  <select
                    value={form.code}
                    onChange={(e) => handleSelectFacultySubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {facultySubjects.map((s, i) => (
                      <option key={`${s.subjectCode}-${i}`} value={s.subjectCode}>
                        {s.subjectCode} — {s.subjectName} ({s.targetDepartment})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Subject Code *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Subject Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {CAMPUS_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Max Marks
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={form.maxMarks}
                    onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe deliverables, test cases, and submission format..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(form.hardCopyRequired)}
                  onChange={(e) => setForm({ ...form, hardCopyRequired: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span>Require Physical Hard-Copy Submission (defaults student roster to Pending Hard Copy)</span>
              </label>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Optional Attachment (PDF/DOC/Image, max 4 MB)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-indigo-400">
                  <Paperclip className="h-4 w-4 text-indigo-600" />
                  <span className="truncate">
                    {createAttachment?.fileName || 'Choose assignment brief file...'}
                  </span>
                  <input
                    type="file"
                    onChange={handleCreateFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Submit Assignment Modal */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Submit Assignment</h3>
                <p className="text-xs text-slate-500">{submittingAssignment.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittingAssignment(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submissionError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {submissionError}
              </div>
            )}

            <form onSubmit={handleSubmitWork} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Submission Note / Summary
                </label>
                <textarea
                  rows={3}
                  value={submissionNote}
                  onChange={(e) => setSubmissionNote(e.target.value)}
                  placeholder="Describe your solution, GitHub/implementation summary, or notes for faculty..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Attach Solution File (PDF/DOC/ZIP/Image, max 4 MB)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-indigo-400">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  <span className="truncate">
                    {submissionFile?.fileName || 'Select file to upload...'}
                  </span>
                  <input
                    type="file"
                    onChange={handleSubmissionFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSubmittingAssignment(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submittingBusy ? 'Submitting...' : 'Submit to Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Faculty / Admin Student Submissions & Grading Modal */}
      {reviewingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                    {reviewingAssignment.subjectCode || reviewingAssignment.code}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {reviewingAssignment.department || 'All Departments'}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Max Marks: {reviewingAssignment.maxMarks}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">
                  Student Submissions &amp; Grading — {reviewingAssignment.title}
                </h3>
                <p className="text-xs text-slate-500">
                  All enrolled {reviewingAssignment.department} students ({reviewRoster.length}) • Download submitted files and save marks directly to MongoDB
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewingAssignmentId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th
                      onClick={() => toggleReviewSort('studentName')}
                      className="cursor-pointer select-none px-3 py-3 hover:text-indigo-700"
                    >
                      Student <SortIcon colKey="studentName" sortKey={reviewSortKey} sortDir={reviewSortDir} />
                    </th>
                    <th
                      onClick={() => toggleReviewSort('status')}
                      className="cursor-pointer select-none px-3 py-3 hover:text-indigo-700"
                    >
                      Status <SortIcon colKey="status" sortKey={reviewSortKey} sortDir={reviewSortDir} />
                    </th>
                    <th className="px-3 py-3">Digital Submission</th>
                    <th
                      onClick={() => toggleReviewSort('marks')}
                      className="cursor-pointer select-none px-3 py-3 hover:text-indigo-700"
                    >
                      Marks / Grade <SortIcon colKey="marks" sortKey={reviewSortKey} sortDir={reviewSortDir} />
                    </th>
                    <th
                      onClick={() => toggleReviewSort('hardCopyStatus')}
                      className="cursor-pointer select-none px-3 py-3 hover:text-indigo-700"
                    >
                      Hard-Copy Tracking <SortIcon colKey="hardCopyStatus" sortKey={reviewSortKey} sortDir={reviewSortDir} />
                    </th>
                    <th className="px-3 py-3">Feedback</th>
                    <th className="px-3 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reviewRoster.map((row) => {
                    const defaultHC = reviewingAssignment.hardCopyRequired
                      ? 'Pending Hard Copy'
                      : 'Not Required';
                    const draft = gradeDrafts[row.studentId] || {
                      marks:
                        row.submission?.marks !== null &&
                        row.submission?.marks !== undefined
                          ? String(row.submission.marks)
                          : '',
                      grade:
                        row.submission?.grade ||
                        (row.submission?.marks != null
                          ? computeLetterGrade(row.submission.marks, reviewingAssignment.maxMarks)
                          : ''),
                      feedback: row.submission?.feedback || '',
                      hardCopyStatus: row.submission?.hardCopyStatus || defaultHC,
                      hardCopyReceivedDate: row.submission?.hardCopyReceivedDate || '',
                      hardCopyNotes: row.submission?.hardCopyNotes || '',
                      savedMsg: '',
                    };
                    const sub = row.submission;

                    return (
                      <tr key={row.studentId} className="align-top hover:bg-slate-50/70">
                        <td className="px-3 py-3">
                          <p className="font-semibold text-slate-900">{row.studentName}</p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {row.studentRoll || row.studentId} • {row.department}
                          </p>
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                              statusStyles[row.status] || 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {row.status}
                          </span>
                          {sub?.submittedAt && (
                            <span className="mt-1 block text-[10px] text-slate-400">
                              {sub.submittedAt}
                            </span>
                          )}
                        </td>

                        <td className="max-w-[200px] px-3 py-3">
                          {sub && (sub.submissionNote || sub.fileData) ? (
                            <div className="space-y-1.5">
                              {sub.submissionNote && (
                                <p className="text-[11px] text-slate-600">
                                  {sub.submissionNote}
                                </p>
                              )}
                              {sub.fileData && sub.fileName ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    downloadBase64File(sub.fileData, sub.fileName)
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                                >
                                  <Download className="h-3 w-3" />
                                  {sub.fileName}
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-400">
                                  No file attached
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              Not submitted yet
                            </span>
                          )}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              max={reviewingAssignment.maxMarks}
                              value={draft.marks}
                              onChange={(e) =>
                                updateDraft(
                                  row.studentId,
                                  'marks',
                                  e.target.value,
                                  reviewingAssignment.maxMarks,
                                  defaultHC
                                )
                              }
                              placeholder={`/ ${reviewingAssignment.maxMarks}`}
                              className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={draft.grade}
                              onChange={(e) =>
                                updateDraft(
                                  row.studentId,
                                  'grade',
                                  e.target.value,
                                  reviewingAssignment.maxMarks,
                                  defaultHC
                                )
                              }
                              placeholder="Grade"
                              className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-center font-mono text-xs font-bold uppercase focus:border-indigo-500 focus:outline-none"
                            />
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <div className="space-y-1.5 min-w-[180px]">
                            <select
                              value={draft.hardCopyStatus}
                              onChange={(e) =>
                                updateDraft(
                                  row.studentId,
                                  'hardCopyStatus',
                                  e.target.value,
                                  reviewingAssignment.maxMarks,
                                  defaultHC
                                )
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold focus:border-indigo-500 focus:outline-none"
                            >
                              {HARD_COPY_STATUSES.map((hc) => (
                                <option key={hc} value={hc}>
                                  {hc}
                                </option>
                              ))}
                            </select>
                            <div className="flex gap-1">
                              <input
                                type="date"
                                value={draft.hardCopyReceivedDate}
                                onChange={(e) =>
                                  updateDraft(
                                    row.studentId,
                                    'hardCopyReceivedDate',
                                    e.target.value,
                                    reviewingAssignment.maxMarks,
                                    defaultHC
                                  )
                                }
                                title="Hard-copy received date"
                                className="w-28 rounded-lg border border-slate-200 px-1.5 py-1 text-[10px] focus:border-indigo-500 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={draft.hardCopyNotes}
                                onChange={(e) =>
                                  updateDraft(
                                    row.studentId,
                                    'hardCopyNotes',
                                    e.target.value,
                                    reviewingAssignment.maxMarks,
                                    defaultHC
                                  )
                                }
                                placeholder="Receipt / desk note..."
                                className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-[11px] focus:border-indigo-500 focus:outline-none"
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <input
                            type="text"
                            value={draft.feedback}
                            onChange={(e) =>
                              updateDraft(
                                row.studentId,
                                'feedback',
                                e.target.value,
                                reviewingAssignment.maxMarks,
                                defaultHC
                              )
                            }
                            placeholder="Optional feedback..."
                            className="w-36 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                          />
                        </td>

                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            disabled={savingStudentId === row.studentId}
                            onClick={() => handleSaveStudentGrade(row)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <Award className="h-3 w-3" />
                            {savingStudentId === row.studentId
                              ? 'Saving...'
                              : draft.savedMsg || 'Save'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {reviewRoster.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500">
                  No students enrolled in {reviewingAssignment.department} yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
