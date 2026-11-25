import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Check,
  Compass,
  Copy,
  FileText,
  GraduationCap,
  KeyRound,
  Loader2,
  Maximize2,
  Minimize2,
  Printer,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import {
  callGeminiAI,
  extractTextFromPDF,
  getStoredGeminiKey,
  resolveGeminiApiKey,
  setStoredGeminiKey,
} from '../utils/ai';

const TABS = [
  { id: 'planner', label: 'Study Planner', icon: BookOpen },
  { id: 'pdf', label: 'Chat with PDF', icon: FileText },
  { id: 'generator', label: 'Paper Generator', icon: GraduationCap },
  { id: 'campus', label: 'Campus Info Bot', icon: Compass },
];

export default function AICopilot({ open, onClose, focusedNote, onClearFocusedNote }) {
  const { activeRole, activeStudent, data } = useCampus();

  const [activeTab, setActiveTab] = useState('planner');
  const [expandedWide, setExpandedWide] = useState(false);

  // API Key Override UI
  const [keyPanelOpen, setKeyPanelOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getStoredGeminiKey());
  const [keySavedToast, setKeySavedToast] = useState('');

  // Tab 1: Study Planner Chat
  const [plannerInput, setPlannerInput] = useState('');
  const [plannerMessages, setPlannerMessages] = useState([]);
  const [plannerLoading, setPlannerLoading] = useState(false);

  // Tab 2: PDF Chat
  const [pdfMeta, setPdfMeta] = useState(null); // { name, pageCount, charCount, text }
  const [pdfParsing, setPdfParsing] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [pdfDragging, setPdfDragging] = useState(false);
  const [pdfInput, setPdfInput] = useState('');
  const [pdfMessages, setPdfMessages] = useState([]);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pdfFileRef = useRef(null);

  // Tab 3: Question Paper Generator
  const [genSubject, setGenSubject] = useState('Data Structures & Algorithms (CS501)');
  const [genTopic, setGenTopic] = useState('Unit 3: Trees, AVL Rotations, BFS/DFS & Dijkstra');
  const [genDifficulty, setGenDifficulty] = useState('Medium');
  const [genType, setGenType] = useState('Mid-Sem Question Paper');
  const [genOutput, setGenOutput] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [copiedPaper, setCopiedPaper] = useState(false);

  // Tab 4: Campus Info Bot
  const [campusInput, setCampusInput] = useState('');
  const [campusMessages, setCampusMessages] = useState([]);
  const [campusLoading, setCampusLoading] = useState(false);

  // When opened with a specific Study Material note, switch to Tab 1 and pre-fill prompt
  useEffect(() => {
    if (open && focusedNote) {
      setActiveTab('planner');
      setPlannerInput(
        `Explain the key concepts, exam questions, and quick revision points from "${focusedNote.subject} — ${focusedNote.unit}".`
      );
    }
  }, [open, focusedNote]);

  const hasApiKey = Boolean(resolveGeminiApiKey());
  const envKeyConfigured = Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim());
  const overrideActive = Boolean(getStoredGeminiKey());

  const lowAttendanceSubjects = useMemo(
    () => activeStudent?.attendance?.filter((a) => a.percentage < 75) || [],
    [activeStudent]
  );

  if (!open) return null;

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    setStoredGeminiKey(apiKeyInput);
    setKeySavedToast(
      apiKeyInput.trim()
        ? 'API key saved to localStorage.'
        : 'Browser key override cleared.'
    );
    setTimeout(() => setKeySavedToast(''), 2500);
  };

  // ---------- TAB 1: STUDY PLANNER ----------
  const buildPlannerSystemContext = () => {
    const attendanceSummary = (activeStudent?.attendance || [])
      .map(
        (a) =>
          `- ${a.code} ${a.subject}: ${a.attended}/${a.total} (${a.percentage}%)${
            a.percentage < 75 ? ' [BELOW 75% WARNING]' : ''
          }${a.weakUnit ? ` | Weak Unit: ${a.weakUnit}` : ''}`
      )
      .join('\n');

    const notesSummary = data.studyMaterials
      .map(
        (m) =>
          `[${m.code} - ${m.subject} | ${m.unit}]:\n${m.content}`
      )
      .join('\n\n');

    const pendingAssignments = data.assignments
      .filter((a) => a.status === 'Pending')
      .map((a) => `- ${a.code} ${a.title} (Due: ${a.dueDate})`)
      .join('\n');

    const focusedBlock = focusedNote
      ? `\n\nFOCUSED STUDY MATERIAL SELECTED BY USER:\n${focusedNote.code} ${focusedNote.subject} — ${focusedNote.unit}\n${focusedNote.content}`
      : '';

    return `You are SmartCampus AI Student Assistant & Study Planner for an Indian university.
Current Role: ${activeRole}
Student Profile: ${activeStudent?.name} (Roll: ${activeStudent?.roll}, Dept: ${activeStudent?.department}, Sem: ${activeStudent?.semester}, CGPA: ${activeStudent?.cgpa}, Mentor: ${activeStudent?.mentor})

Subject-wise Attendance:
${attendanceSummary}

Pending Assignments:
${pendingAssignments || 'None'}

Available Study Notes & Syllabi:
${notesSummary}${focusedBlock}

Give structured, actionable, encouraging advice grounded strictly in the student's actual subjects, weak units, attendance percentages, and syllabus notes.`;
  };

  const sendPlannerPrompt = async (textOverride) => {
    const promptText = (textOverride ?? plannerInput).trim();
    if (!promptText || plannerLoading) return;
    if (textOverride === undefined) setPlannerInput('');

    setPlannerMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setPlannerLoading(true);
    const reply = await callGeminiAI(promptText, buildPlannerSystemContext());
    setPlannerMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setPlannerLoading(false);
  };

  // ---------- TAB 2: CHAT WITH PDF ----------
  const processPdfFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setPdfError('Please upload a valid .pdf file.');
      return;
    }
    setPdfError('');
    setPdfParsing(true);
    try {
      const result = await extractTextFromPDF(file);
      if (!result.text) {
        setPdfError(
          'Extracted 0 characters. This PDF may be scanned images without selectable text.'
        );
        setPdfMeta(null);
      } else {
        setPdfMeta({
          name: file.name,
          pageCount: result.pageCount,
          charCount: result.charCount,
          text: result.text,
        });
        setPdfMessages([
          {
            role: 'ai',
            text: `Loaded "${file.name}" (${result.pageCount} pages, ${result.charCount.toLocaleString()} characters). Ask any question or click "Summarize Key Exam Points".`,
          },
        ]);
      }
    } catch (err) {
      setPdfError(
        err instanceof Error ? `Failed to parse PDF: ${err.message}` : 'PDF parsing failed.'
      );
      setPdfMeta(null);
    } finally {
      setPdfParsing(false);
    }
  };

  const sendPdfPrompt = async (textOverride) => {
    const promptText = (textOverride ?? pdfInput).trim();
    if (!promptText || !pdfMeta || pdfLoading) return;
    if (textOverride === undefined) setPdfInput('');

    setPdfMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setPdfLoading(true);
    const truncated = pdfMeta.text.slice(0, 60000);
    const sysContext = `You are SmartCampus PDF Study Assistant. Answer strictly based on the uploaded college PDF "${pdfMeta.name}" (${pdfMeta.pageCount} pages). Cite page numbers where possible.\n\nEXTRACTED PDF CONTENT:\n${truncated}`;
    const reply = await callGeminiAI(promptText, sysContext);
    setPdfMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setPdfLoading(false);
  };

  // ---------- TAB 3: PAPER GENERATOR ----------
  const handleGeneratePaper = async (e) => {
    e.preventDefault();
    if (!genSubject.trim() || !genTopic.trim() || genLoading) return;
    setGenLoading(true);
    const sysContext = `You are a senior university professor creating well-formatted academic assessments for B.Tech engineering students. Include clear section headers, mark distribution, and a complete Answer Key / Solution Outline at the end.`;
    const prompt = `Generate a ${genDifficulty} difficulty "${genType}" for:
- Subject: ${genSubject}
- Unit / Topic: ${genTopic}

Requirements:
- Include clear instructions, marks breakdown, and well-structured questions.
- Provide a complete Answer Key / Marking Scheme section at the bottom.`;
    const reply = await callGeminiAI(prompt, sysContext);
    setGenOutput(reply);
    setGenLoading(false);
  };

  const handleCopyPaper = async () => {
    if (!genOutput) return;
    try {
      await navigator.clipboard.writeText(genOutput);
      setCopiedPaper(true);
      setTimeout(() => setCopiedPaper(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  // ---------- TAB 4: CAMPUS INFO BOT ----------
  const sendCampusPrompt = async (textOverride) => {
    const promptText = (textOverride ?? campusInput).trim();
    if (!promptText || campusLoading) return;
    if (textOverride === undefined) setCampusInput('');

    setCampusMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setCampusLoading(true);

    const campusContext = `You are SmartCampus Intelligent Info Bot. Answer the user's question accurately using ONLY the live campus database below. If a specific bus route or notice isn't listed, say so clearly and list the closest available routes/items.

NOTICES:
${JSON.stringify(data.notices, null, 2)}

BUS ROUTES & TIMINGS:
${JSON.stringify(data.buses, null, 2)}

FEES LEDGER (${activeStudent?.name}):
${JSON.stringify(data.fees, null, 2)}

TIMETABLE:
${JSON.stringify(data.timetable, null, 2)}

FACULTY DIRECTORY:
${JSON.stringify(data.faculty, null, 2)}`;

    const reply = await callGeminiAI(promptText, campusContext);
    setCampusMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setCampusLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs">
      <div
        className={`flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-2xl transition-all duration-200 ${
          expandedWide ? 'max-w-5xl' : 'max-w-xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Sparkles className="h-5 w-5 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold">AI Campus Copilot</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    hasApiKey
                      ? 'bg-emerald-400/25 text-emerald-100'
                      : 'bg-amber-400/25 text-amber-100'
                  }`}
                >
                  {hasApiKey ? 'Gemini Ready' : 'Key Required'}
                </span>
              </div>
              <p className="text-[11px] text-indigo-100">
                {activeStudent?.name} • Role: {activeRole}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setKeyPanelOpen((v) => !v)}
              title="Configure Gemini API Key"
              className={`rounded-lg p-2 transition ${
                keyPanelOpen
                  ? 'bg-white/25 text-white'
                  : 'text-indigo-100 hover:bg-white/15 hover:text-white'
              }`}
            >
              <KeyRound className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setExpandedWide((v) => !v)}
              title={expandedWide ? 'Switch to drawer view' : 'Expand to wide workspace'}
              className="hidden rounded-lg p-2 text-indigo-100 hover:bg-white/15 hover:text-white sm:inline-flex"
            >
              {expandedWide ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-indigo-100 hover:bg-white/15 hover:text-white"
              aria-label="Close AI Copilot"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Collapsible API Key Bar */}
        {keyPanelOpen && (
          <form
            onSubmit={handleSaveApiKey}
            className="border-b border-slate-200 bg-slate-50 px-5 py-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">
                Gemini API Key Settings
              </span>
              <span className="text-[11px] text-slate-500">
                {overrideActive
                  ? 'Using browser localStorage key'
                  : envKeyConfigured
                  ? 'Using VITE_GEMINI_API_KEY from .env'
                  : 'No API key detected'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste Gemini API key (optional override for .env)..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Save Key
              </button>
              {overrideActive && (
                <button
                  type="button"
                  onClick={() => {
                    setApiKeyInput('');
                    setStoredGeminiKey('');
                    setKeySavedToast('Browser override cleared.');
                    setTimeout(() => setKeySavedToast(''), 2000);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Clear
                </button>
              )}
            </div>
            {keySavedToast && (
              <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                {keySavedToast}
              </p>
            )}
          </form>
        )}

        {/* 4-Tab Bar */}
        <div className="grid grid-cols-4 gap-1 border-b border-slate-200 bg-slate-50/80 p-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:text-xs ${
                  active
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-indigo-100'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: STUDY PLANNER */}
        {activeTab === 'planner' && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Context Badges */}
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                <p className="text-[11px] font-bold tracking-wide text-indigo-700 uppercase">
                  Context Injected: {activeStudent?.name} ({activeStudent?.roll})
                </p>
                <p className="mt-1 text-xs text-slate-700">
                  Loaded {data.studyMaterials.length} unit notes &amp;{' '}
                  {activeStudent?.attendance?.length || 0} subject attendance records.
                </p>
                {lowAttendanceSubjects.length > 0 && (
                  <div className="mt-2 flex items-start gap-2 rounded-xl bg-amber-100/80 px-2.5 py-2 text-[11px] font-medium text-amber-900">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>
                      Risk Alert: {lowAttendanceSubjects[0].subject} (
                      {lowAttendanceSubjects[0].percentage}%) —{' '}
                      {lowAttendanceSubjects[0].weakUnit}
                    </span>
                  </div>
                )}
              </div>

              {focusedNote && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-900">
                  <span className="truncate font-semibold">
                    Focused Note: {focusedNote.code} — {focusedNote.unit}
                  </span>
                  <button
                    type="button"
                    onClick={onClearFocusedNote}
                    className="rounded p-0.5 text-violet-600 hover:bg-violet-100"
                    title="Clear focused note"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    sendPlannerPrompt(
                      "I have an exam on Monday and I'm weak in Unit 3. Make me a 3-day study plan."
                    )
                  }
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-left text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  ✨ &ldquo;I have an exam on Monday and I&apos;m weak in Unit 3. Make me a 3-day study plan.&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendPlannerPrompt(
                      'Analyze my current attendance percentages, identify <75% exam eligibility risks, tell me how many classes I need to attend, and summarize my pending assignments.'
                    )
                  }
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  📊 Analyze Attendance &amp; Exam Risk
                </button>
              </div>

              {/* Conversation */}
              <div className="space-y-3">
                {plannerMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {msg.role === 'ai' && (
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-indigo-600 uppercase">
                          <Bot className="h-3.5 w-3.5" />
                          SmartCampus Copilot
                        </div>
                      )}
                      {msg.text}
                    </div>
                  </div>
                ))}
                {plannerLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    Generating personalized study plan...
                  </div>
                )}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPlannerPrompt();
              }}
              className="flex items-center gap-2 border-t border-slate-200 p-4"
            >
              <input
                type="text"
                value={plannerInput}
                onChange={(e) => setPlannerInput(e.target.value)}
                placeholder="Ask for a study plan, Unit 3 explanation, or exam strategy..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={plannerLoading || !plannerInput.trim()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: CHAT WITH COLLEGE PDF */}
        {activeTab === 'pdf' && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Drag & Drop PDF Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setPdfDragging(true);
                }}
                onDragLeave={() => setPdfDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setPdfDragging(false);
                  const droppedFile = e.dataTransfer.files?.[0];
                  processPdfFile(droppedFile);
                }}
                onClick={() => pdfFileRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
                  pdfDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40'
                }`}
              >
                <input
                  ref={pdfFileRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => processPdfFile(e.target.files?.[0])}
                />
                {pdfParsing ? (
                  <div className="flex flex-col items-center gap-2 text-xs font-semibold text-indigo-700">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    Extracting text from PDF in browser...
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5">
                    <Upload className="h-6 w-6 text-indigo-600" />
                    <p className="text-xs font-bold text-slate-800">
                      Drop a college PDF here or click to upload
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Lecture slides, syllabus PDFs, or past question papers
                    </p>
                  </div>
                )}
              </div>

              {pdfError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  {pdfError}
                </div>
              )}

              {pdfMeta && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-emerald-900">
                      📄 {pdfMeta.name}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-700">
                      {pdfMeta.pageCount} page{pdfMeta.pageCount === 1 ? '' : 's'} •{' '}
                      {pdfMeta.charCount.toLocaleString()} characters extracted
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        sendPdfPrompt(
                          'Summarize the key exam points, definitions, formulas, and likely viva/exam questions from this PDF.'
                        )
                      }
                      className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      Summarize Key Exam Points
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdfMeta(null);
                        setPdfMessages([]);
                      }}
                      className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
                      title="Remove PDF"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* PDF Chat Messages */}
              <div className="space-y-3">
                {pdfMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {pdfLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    Reading PDF sections &amp; answering...
                  </div>
                )}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPdfPrompt();
              }}
              className="flex items-center gap-2 border-t border-slate-200 p-4"
            >
              <input
                type="text"
                disabled={!pdfMeta}
                value={pdfInput}
                onChange={(e) => setPdfInput(e.target.value)}
                placeholder={
                  pdfMeta
                    ? `Ask a question about ${pdfMeta.name}...`
                    : 'Upload a PDF above first...'
                }
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!pdfMeta || pdfLoading || !pdfInput.trim()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: ASSIGNMENT & QUESTION PAPER GENERATOR */}
        {activeTab === 'generator' && (
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <form
              onSubmit={handleGeneratePaper}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Subject
                </label>
                <input
                  required
                  type="text"
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Unit / Topic
                </label>
                <input
                  required
                  type="text"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Difficulty
                  </label>
                  <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Format Type
                  </label>
                  <select
                    value={genType}
                    onChange={(e) => setGenType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Mid-Sem Question Paper">Mid-Sem Question Paper</option>
                    <option value="MCQ Quiz">MCQ Quiz</option>
                    <option value="Coding Assignment">Coding Assignment</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={genLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {genLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Structured Paper &amp; Answer Key...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-200" />
                    Generate {genType}
                  </>
                )}
              </button>
            </form>

            {genOutput && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-xs font-bold text-slate-900">
                    Generated {genType}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPaper}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      {copiedPaper ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print
                    </button>
                  </div>
                </div>
                <div className="text-xs leading-relaxed whitespace-pre-wrap text-slate-800">
                  {genOutput}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INTELLIGENT CAMPUS SEARCH & INFO BOT */}
        {activeTab === 'campus' && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs text-slate-700">
                <p className="font-bold text-indigo-800">
                  Live Campus Knowledge Graph Connected
                </p>
                <p className="mt-1">
                  Ask natural-language questions across {data.notices.length} notices,{' '}
                  {data.buses.length} bus routes, {data.fees.length} fee records,{' '}
                  {data.timetable.length} classes, and {data.faculty.length} faculty profiles.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'When does the Kothrud or City Center bus reach campus?',
                  'What are the upcoming exam notices?',
                  'What are Dr. Meera Krishnan’s office hours and cabin?',
                  'How much fee balance is pending right now?',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => sendCampusPrompt(sample)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-[11px] font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {campusMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {campusLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    Searching campus records...
                  </div>
                )}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendCampusPrompt();
              }}
              className="flex items-center gap-2 border-t border-slate-200 p-4"
            >
              <input
                type="text"
                value={campusInput}
                onChange={(e) => setCampusInput(e.target.value)}
                placeholder="Ask about buses, exam notices, fees, timetable, or faculty..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={campusLoading || !campusInput.trim()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
