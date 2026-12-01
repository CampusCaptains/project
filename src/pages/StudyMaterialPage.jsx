import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Paperclip,
  Plus,
  Sparkles,
  Trash2,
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
  sortRows,
  useCascadeFilter,
  useTableSort,
} from '../components/CascadeFilterBar';
import { ACADEMIC_DEPARTMENTS, inferSemester } from '../utils/academicStructure';

const CATEGORIES = ['All', 'Unit Notes', 'Test Result', 'Question Bank', 'Lab Manual'];

export default function StudyMaterialPage({ globalSearch = '', onAskAIWithNote }) {
  const {
    data,
    currentUser,
    activeRole,
    activeStudent,
    facultyDepartments,
    facultySubjects,
    addStudyMaterial,
    deleteStudyMaterial,
  } = useCampus();

  const [subjectFilter, setSubjectFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [expandedIds, setExpandedIds] = useState(() => ({
    'MAT-02': true,
  }));
  const [modalOpen, setModalOpen] = useState(false);

  const defaultFacultySubj = facultySubjects[0];
  const [form, setForm] = useState({
    subject: defaultFacultySubj?.subjectName || 'Data Structures & Algorithms',
    code: defaultFacultySubj?.subjectCode || 'CS501',
    department:
      defaultFacultySubj?.targetDepartment ||
      currentUser?.department ||
      'Computer Science',
    category: 'Unit Notes',
    unit: '',
    content: '',
  });
  const [attachedFile, setAttachedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const canManage = activeRole === 'faculty' || activeRole === 'admin';
  const isStudent = activeRole === 'student';
  const query = globalSearch.trim().toLowerCase();

  const allowedDepts = useMemo(() => {
    if (activeRole === 'faculty' && facultyDepartments.length > 0) {
      return facultyDepartments;
    }
    return ACADEMIC_DEPARTMENTS;
  }, [activeRole, facultyDepartments]);

  const cascade = useCascadeFilter(activeRole === 'faculty' ? allowedDepts : []);
  const { sortKey, sortDir, toggleSort } = useTableSort('updatedAt', 'desc');

  // Role-isolated materials list
  const roleScopedMaterials = useMemo(() => {
    const all = data.studyMaterials || [];
    if (isStudent) {
      const dept = activeStudent?.department;
      return all.filter(
        (m) => !m.department || departmentsMatch(m.department, dept)
      );
    }
    if (activeRole === 'faculty') {
      const facCodes = new Set(
        facultySubjects.map((s) => s.subjectCode?.toUpperCase()).filter(Boolean)
      );
      const facNames = new Set(
        facultySubjects.map((s) => s.subjectName?.toLowerCase()).filter(Boolean)
      );
      return all.filter((m) => {
        const code = (m.code || '').toUpperCase();
        const subj = (m.subject || '').toLowerCase();
        return (
          facCodes.has(code) ||
          facNames.has(subj) ||
          facultyDepartments.some((d) => departmentsMatch(m.department, d)) ||
          (m.uploadedById && m.uploadedById === currentUser?.id) ||
          (m.uploadedBy && m.uploadedBy === currentUser?.name)
        );
      });
    }
    return all;
  }, [
    data.studyMaterials,
    isStudent,
    activeStudent?.department,
    activeRole,
    facultySubjects,
    facultyDepartments,
    currentUser,
  ]);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(roleScopedMaterials.map((m) => m.subject)));
    return ['All', ...unique];
  }, [roleScopedMaterials]);

  const filtered = useMemo(() => {
    const matched = roleScopedMaterials.filter((mat) => {
      if (!isStudent && !cascade.filterAcademicItem(mat)) return false;
      const matCategory = mat.category || mat.type || 'Unit Notes';
      const matchesSubj = subjectFilter === 'All' || mat.subject === subjectFilter;
      const matchesCat =
        categoryFilter === 'All' || matCategory === categoryFilter;
      const matchesQuery =
        !query ||
        mat.unit.toLowerCase().includes(query) ||
        mat.subject.toLowerCase().includes(query) ||
        (mat.content || '').toLowerCase().includes(query) ||
        (mat.fileName || '').toLowerCase().includes(query);
      return matchesSubj && matchesCat && matchesQuery;
    });
    return sortRows(matched, sortKey, sortDir, (mat, key) => {
      if (key === 'semester') return inferSemester(mat) ?? 0;
      if (key === 'category') return mat.category || mat.type || 'Unit Notes';
      return mat?.[key];
    });
  }, [roleScopedMaterials, isStudent, cascade, subjectFilter, categoryFilter, query, sortKey, sortDir]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openModal = () => {
    if (!canManage) return;
    const first = facultySubjects[0];
    setForm({
      subject: first?.subjectName || 'Data Structures & Algorithms',
      code: first?.subjectCode || 'CS501',
      department:
        first?.targetDepartment || currentUser?.department || 'Computer Science',
      category: 'Unit Notes',
      unit: '',
      content: '',
    });
    setAttachedFile(null);
    setUploadError('');
    setModalOpen(true);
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

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setUploadError('');
    if (!file) {
      setAttachedFile(null);
      return;
    }
    try {
      const encoded = await readFileAsBase64(file);
      setAttachedFile(encoded);
    } catch (err) {
      setUploadError(err.message);
      e.target.value = '';
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!form.unit.trim()) return;
    if (!form.content.trim() && !attachedFile?.fileData) {
      setUploadError('Please enter note content/summary or attach a file.');
      return;
    }

    const created = {
      subject: form.subject.trim(),
      code: form.code.trim().toUpperCase(),
      department: form.department,
      category: form.category,
      type: form.category,
      unit: form.unit.trim(),
      uploadedBy: currentUser?.name || 'Faculty',
      uploadedById: currentUser?.id || '',
      updatedAt: new Date().toISOString().slice(0, 10),
      content:
        form.content.trim() ||
        `Attached file: ${attachedFile?.fileName || 'Document'}`,
      fileName: attachedFile?.fileName || '',
      fileType: attachedFile?.fileType || '',
      fileData: attachedFile?.fileData || '',
    };
    addStudyMaterial(created);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Study Material, Syllabi &amp; Test Results
            </h2>
            <p className="text-xs text-slate-500">
              {isStudent
                ? `Department materials for ${activeStudent?.department || 'your department'} • Download files or ask AI Copilot`
                : 'Upload Unit Notes, Test Results, Question Banks, and Lab Manuals (up to 4 MB)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>

            {canManage && (
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Upload Note / Result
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
            recordLabel="material"
          />
        )}

        <SortBar
          options={[
            { key: 'updatedAt', label: 'Updated' },
            { key: 'subject', label: 'Subject' },
            { key: 'unit', label: 'Topic / Unit' },
            { key: 'department', label: 'Department' },
            { key: 'semester', label: 'Semester' },
            { key: 'category', label: 'Category' },
          ]}
          sortKey={sortKey}
          sortDir={sortDir}
          onToggle={toggleSort}
        />
      </div>

      {/* Materials List */}
      <div className="space-y-4">
        {filtered.map((mat) => {
          const isExpanded = !!expandedIds[mat.id];
          const categoryLabel = mat.category || mat.type || 'Unit Notes';
          const isTestResult = categoryLabel === 'Test Result';

          return (
            <div
              key={mat.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-200"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isTestResult
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-violet-50 text-violet-600'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600">
                        {mat.code} • {mat.subject}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          isTestResult
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {categoryLabel}
                      </span>
                      {mat.department && (
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          {mat.department}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{mat.unit}</h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Uploaded by {mat.uploadedBy} • Updated {mat.updatedAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {mat.fileData && mat.fileName && (
                    <button
                      type="button"
                      onClick={() => downloadBase64File(mat.fileData, mat.fileName)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download File ({mat.fileName})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onAskAIWithNote?.(mat)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:from-indigo-700 hover:to-violet-700"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                    Ask AI About This Note
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpand(mat.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {isExpanded ? (
                      <>
                        Hide Notes <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Read Notes <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteStudyMaterial(mat.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete note"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {isExpanded ? (
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs leading-relaxed whitespace-pre-line text-slate-700">
                  {mat.content}
                </div>
              ) : (
                <p className="mt-3 line-clamp-2 text-xs text-slate-500">{mat.content}</p>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No study materials or test results found for this filter.
          </div>
        )}
      </div>

      {/* Add Note / Test Result Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Upload Study Material or Test Result
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {uploadError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {uploadError}
              </div>
            )}

            <form onSubmit={handleAddNote} className="space-y-3.5">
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
                    Code *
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
                    Subject *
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

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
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
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Unit / Topic / Exam Title *
                </label>
                <input
                  required
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="e.g. Mid-Sem Test 1 Result Sheet or Unit 4: TCP Congestion Control"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Attach File (PDF, DOC, CSV, Image — max 4 MB)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-indigo-400">
                  {attachedFile ? (
                    <FileText className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Paperclip className="h-4 w-4 text-indigo-600" />
                  )}
                  <span className="truncate">
                    {attachedFile?.fileName || 'Choose PDF / DOC / CSV / Image file...'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.csv,.txt,.png,.jpg,.jpeg,.xlsx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Text Summary / Notes
                </label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Paste lecture summary, key algorithms, formulas, or test result remarks..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Publish to MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
