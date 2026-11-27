import { GoogleGenAI } from '@google/genai';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const GEMINI_STORAGE_KEY = 'gemini_api_key';
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
];

export function getStoredGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_STORAGE_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key) {
  try {
    const trimmed = (key || '').trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(GEMINI_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resolveGeminiApiKey() {
  const localKey = getStoredGeminiKey();
  const envKey = import.meta.env.VITE_GEMINI_API_KEY?.trim() || '';
  return localKey || envKey;
}

/**
 * Extracts readable text from an uploaded PDF File using pdfjs-dist.
 * Returns { text, pageCount, charCount }.
 */
export async function extractTextFromPDF(file) {
  if (!file) {
    throw new Error('No PDF file provided.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(`--- Page ${pageNum} ---\n${strings.join(' ')}`);
  }

  const text = pageTexts.join('\n\n').trim();
  return {
    text,
    pageCount: pdf.numPages,
    charCount: text.length,
  };
}

function extractPlainTextFromGeminiResponse(response) {
  if (!response) return '';

  if (typeof response.output_text === 'string' && response.output_text.trim()) {
    return response.output_text.trim();
  }

  if (Array.isArray(response.outputs) && response.outputs.length > 0) {
    const outputChunks = [];
    for (const item of response.outputs) {
      if (typeof item === 'string' && item.trim()) {
        outputChunks.push(item.trim());
      } else if (typeof item?.text === 'string' && item.text.trim()) {
        outputChunks.push(item.text.trim());
      } else if (Array.isArray(item?.content)) {
        for (const part of item.content) {
          if (typeof part?.text === 'string' && part.text.trim()) {
            outputChunks.push(part.text.trim());
          }
        }
      } else if (Array.isArray(item?.parts)) {
        for (const part of item.parts) {
          if (typeof part?.text === 'string' && part.text.trim()) {
            outputChunks.push(part.text.trim());
          }
        }
      }
    }
    if (outputChunks.length > 0) {
      return outputChunks.join('\n').trim();
    }
  }

  if (typeof response.text === 'string' && response.text.trim()) {
    return response.text.trim();
  }

  const candidateParts = response?.candidates?.[0]?.content?.parts;
  if (Array.isArray(candidateParts) && candidateParts.length > 0) {
    const text = candidateParts
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('\n')
      .trim();
    if (text) return text;
  }

  return '';
}

function isRetryableModelError(err) {
  const message = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  const status = err?.status || err?.code || '';
  return (
    status === 503 ||
    status === 429 ||
    status === 404 ||
    message.includes('503') ||
    message.includes('429') ||
    message.includes('404') ||
    message.includes('high demand') ||
    message.includes('overloaded') ||
    message.includes('unavailable') ||
    message.includes('not found') ||
    message.includes('resource_exhausted')
  );
}

function extractJsonSection(systemContext, label, nextLabel) {
  try {
    const startIdx = systemContext.indexOf(label);
    if (startIdx === -1) return [];
    const afterLabel = startIdx + label.length;
    const endIdx = nextLabel ? systemContext.indexOf(nextLabel, afterLabel) : -1;
    const raw = (endIdx === -1
      ? systemContext.slice(afterLabel)
      : systemContext.slice(afterLabel, endIdx)
    ).trim();
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function buildPdfFallback(userPrompt, systemContext) {
  const marker = 'EXTRACTED PDF CONTENT:';
  const idx = systemContext.indexOf(marker);
  const pdfText = idx !== -1 ? systemContext.slice(idx + marker.length).trim() : '';
  const nameMatch = systemContext.match(/uploaded college PDF "([^"]+)"/i);
  const fileName = nameMatch?.[1] || 'Uploaded PDF';

  const cleanLines = pdfText
    .replace(/--- Page \d+ ---/g, '\n')
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  const keywords = userPrompt
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3 && !['what', 'from', 'this', 'with', 'about', 'explain', 'summarize'].includes(w));

  const matched = cleanLines.filter((line) =>
    keywords.some((kw) => line.toLowerCase().includes(kw))
  );
  const highlights = (matched.length > 0 ? matched : cleanLines).slice(0, 6);

  return [
    `### Summary & Insights from **${fileName}**`,
    '',
    highlights.length > 0
      ? highlights.map((h) => `- ${h}.`).join('\n')
      : '- Document loaded successfully. Review key headings, definitions, and worked examples across the extracted pages.',
    '',
    '**Quick Exam Prep Tips:**',
    '- Focus on core definitions, complexity/formula derivations, and diagrams mentioned in the first few pages.',
    '- Practice writing 2–3 step worked examples for each major concept.',
  ].join('\n');
}

function buildPaperGeneratorFallback(userPrompt) {
  const subjMatch = userPrompt.match(/Subject:\s*(.+)/i);
  const topicMatch = userPrompt.match(/Unit \/ Topic:\s*(.+)/i);
  const diffMatch = userPrompt.match(/Generate a (\w+) difficulty "([^"]+)"/i);

  const subject = subjMatch?.[1]?.trim() || 'Data Structures & Algorithms (CS501)';
  const topic = topicMatch?.[1]?.trim() || 'Unit 3: Trees, AVL & Graph Algorithms';
  const difficulty = diffMatch?.[1] || 'Medium';
  const paperType = diffMatch?.[2] || 'Mid-Sem Question Paper';

  if (paperType.toLowerCase().includes('mcq')) {
    return [
      `### ${subject} — ${paperType} (${difficulty})`,
      `**Topic:** ${topic} | **Total Marks:** 10 (5 × 2 Marks)`,
      '',
      '1. What is the maximum allowed balance factor range for any node in an AVL tree?',
      '   - A) {-2, -1, 0}  B) {-1, 0, +1}  C) {0, +1, +2}  D) {-2, 0, +2}',
      '2. Which traversal guarantees sorted output on a valid Binary Search Tree?',
      '   - A) Preorder  B) Postorder  C) Inorder  D) Level-order',
      '3. What is the time complexity of BFS on a graph with V vertices and E edges using an adjacency list?',
      '   - A) O(V^2)  B) O(V + E)  C) O(E log V)  D) O(V log V)',
      '4. Dijkstra’s algorithm is NOT guaranteed to produce correct shortest paths when the graph contains:',
      '   - A) Cycles  B) Undirected edges  C) Negative edge weights  D) Disconnected nodes',
      '5. Which data structure powers Kruskal’s MST algorithm for fast cycle detection?',
      '   - A) Stack  B) Disjoint Set (Union-Find)  C) Hash Table  D) Deque',
      '',
      '**Answer Key:** 1-B, 2-C, 3-B, 4-C, 5-B',
    ].join('\n');
  }

  if (paperType.toLowerCase().includes('coding')) {
    return [
      `### ${subject} — ${paperType} (${difficulty})`,
      `**Topic:** ${topic} | **Max Marks:** 25`,
      '',
      '**Problem 1 (12 Marks):** Implement an AVL Tree supporting `insert(key)` and `inorder()` with LL, RR, LR, and RL rotations. Print the balance factor of each node after insertion.',
      '**Problem 2 (13 Marks):** Implement Dijkstra’s Shortest Path algorithm using a Min-Heap (Priority Queue) on a weighted adjacency list and print shortest distances from source vertex `0`.',
      '',
      '**Evaluation Rubric & Solution Outline:**',
      '- Correct rotation height updates in O(1) per rotation; overall insert O(log n).',
      '- Min-heap relaxation achieves O((V + E) log V) with distance array initialized to ∞.',
    ].join('\n');
  }

  return [
    `### ${subject} — ${paperType} (${difficulty})`,
    `**Topic:** ${topic} | **Duration:** 90 Minutes | **Max Marks:** 30`,
    '',
    '**Section A — Short Answer (3 × 2 = 6 Marks)**',
    '1. Define Balance Factor in an AVL Tree and list all four rotation cases.',
    '2. Differentiate between BFS and DFS with one practical application for each.',
    '3. State why Bellman-Ford handles negative edge weights whereas Dijkstra does not.',
    '',
    '**Section B — Analytical & Problem Solving (3 × 8 = 24 Marks)**',
    '4. Insert the keys `[30, 20, 40, 10, 25, 5]` sequentially into an initially empty AVL tree, showing each rotation step.',
    '5. Trace Prim’s and Kruskal’s MST algorithms on a 6-vertex weighted graph and compare their time complexities.',
    '6. Write pseudocode for Kahn’s Topological Sort algorithm and analyze its complexity.',
    '',
    '**Answer Key / Marking Scheme:**',
    '- **Q1:** BF = height(left) - height(right) ∈ {-1, 0, +1}; rotations: LL, RR, LR, RL.',
    '- **Q2:** BFS uses a Queue (shortest path in unweighted graphs); DFS uses a Stack/Recursion (cycle detection, topological sort).',
    '- **Q3:** Dijkstra greedily finalizes the closest unvisited node assuming non-negative weights; Bellman-Ford relaxes all E edges V-1 times.',
    '- **Q4–Q6:** Award full marks for step-by-step tree diagrams, MST edge selection order, and O(V + E) queue-based in-degree reduction.',
  ].join('\n');
}

function buildCampusInfoFallback(userPrompt, systemContext) {
  const notices = extractJsonSection(systemContext, 'NOTICES:', 'BUS ROUTES & TIMINGS:');
  const buses = extractJsonSection(systemContext, 'BUS ROUTES & TIMINGS:', 'FEES LEDGER');
  const fees = extractJsonSection(systemContext, 'FEES LEDGER', 'TIMETABLE:');
  const timetable = extractJsonSection(systemContext, 'TIMETABLE:', 'FACULTY DIRECTORY:');
  const faculty = extractJsonSection(systemContext, 'FACULTY DIRECTORY:', null);

  const q = userPrompt.toLowerCase();

  if (q.includes('bus') || q.includes('route') || q.includes('transport') || q.includes('reach')) {
    const matched = buses.filter(
      (b) =>
        b.routeNo?.toLowerCase().includes(q) ||
        b.stops?.some((s) => q.split(/\W+/).some((w) => w.length > 3 && s.toLowerCase().includes(w)))
    );
    const list = matched.length > 0 ? matched : buses;
    return [
      '### Campus Bus Schedule & Live Status',
      ...(matched.length === 0 && q.includes('satellite')
        ? ['*Note: No dedicated "Satellite" stop is listed in the active campus routes; here are the available shuttle routes:*', '']
        : []),
      ...list.map(
        (b) =>
          `- **${b.routeNo}** (${b.busNumber}) — **${b.status}** | Departs ${b.departureTime}, ETA Campus: **${b.etaCampus}** | Driver: ${b.driverName} (${b.driverPhone})`
      ),
    ].join('\n');
  }

  if (q.includes('notice') || q.includes('exam') || q.includes('placement') || q.includes('hackathon')) {
    return [
      '### Upcoming Campus Notices',
      ...notices.map(
        (n) => `- **[${n.category}] ${n.title}** (${n.date}) — ${n.description}`
      ),
    ].join('\n');
  }

  if (q.includes('fee') || q.includes('due') || q.includes('paid') || q.includes('balance')) {
    const pending = fees.filter((f) => f.status === 'Pending');
    const pendingTotal = pending.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    return [
      `### Fee Summary — Pending Balance: ₹${pendingTotal.toLocaleString('en-IN')}`,
      ...fees.map(
        (f) =>
          `- **${f.title}** (${f.category}): ₹${Number(f.amount).toLocaleString('en-IN')} — **${f.status}** (Due: ${f.dueDate})`
      ),
    ].join('\n');
  }

  if (q.includes('office') || q.includes('cabin') || q.includes('faculty') || q.includes('meera') || q.includes('professor')) {
    return [
      '### Faculty Directory & Office Hours',
      ...faculty.map(
        (f) =>
          `- **${f.name}** (${f.designation}, ${f.department}) — Office Hours: **${f.officeHours}** | ${f.cabin} | ${f.email}`
      ),
    ].join('\n');
  }

  return [
    '### Campus Information Summary',
    `- **Notices:** ${notices.length} active announcements (Next exam notice: ${notices[0]?.title || 'Check Notices tab'}).`,
    `- **Transport:** ${buses.length} shuttle routes arriving between 8:30 AM and 8:42 AM.`,
    `- **Timetable:** ${timetable.length} weekly slots scheduled Monday–Saturday.`,
    `- **Faculty:** ${faculty.length} faculty members available during listed office hours.`,
  ].join('\n');
}

function buildStudyPlannerFallback(userPrompt, systemContext) {
  const q = userPrompt.toLowerCase();
  const studentMatch = systemContext.match(/Student Profile:\s*([^\n]+)/);
  const studentLine = studentMatch?.[1] || 'Aarav Sharma (Roll: CS202401, Sem: 5)';

  const warningLines = systemContext
    .split('\n')
    .filter((l) => l.includes('BELOW 75% WARNING') || l.includes('Weak Unit:'));

  if (q.includes('attendance') || q.includes('risk') || q.includes('75%')) {
    return [
      `### Attendance & Exam Eligibility Risk Report`,
      `**Student:** ${studentLine}`,
      '',
      warningLines.length > 0
        ? `**Flagged Subjects (<75%):**\n${warningLines.map((w) => w.trim()).join('\n')}`
        : '- All enrolled subjects currently meet the 75% minimum attendance requirement.',
      '',
      '**Recovery Calculation (CS501 — 27/40 = 68%):**',
      '- Attending the next **12 consecutive lectures** brings attendance to **39/52 (75.0%)**.',
      '- Action: Do not miss any Monday, Wednesday, or Friday CS501 lectures, and meet Dr. Meera Krishnan during office hours (Mon & Wed, 2:30 PM – 4:00 PM) regarding Unit 3.',
    ].join('\n');
  }

  return [
    `### Personalized 3-Day Unit 3 Recovery & Study Plan`,
    `**Student:** ${studentLine}`,
    ...(warningLines.length > 0
      ? [`**Priority Focus:** ${warningLines[0].replace(/^- /, '')}`, '']
      : ['']),
    '**Day 1 — Binary Trees, BST & AVL Rotations**',
    '- Revise tree traversals (Inorder, Preorder, Postorder, Level-order) and BST deletion cases.',
    '- Practice 5 hand-traced AVL insertions/deletions covering LL, RR, LR, and RL rotations.',
    '',
    '**Day 2 — Graph Traversals & Minimum Spanning Trees**',
    '- Master BFS (`O(V + E)`, unweighted shortest path) vs DFS (cycle detection, Kahn’s Topological Sort).',
    '- Trace Prim’s and Kruskal’s MST (Union-Find with path compression) on sample weighted graphs.',
    '',
    '**Day 3 — Shortest Paths, Lab Code & Timed Mock Quiz**',
    '- Implement Dijkstra’s algorithm (`O((V + E) log V)` with min-heap) and review Bellman-Ford negative-edge handling.',
    '- Solve 2 past mid-sem problems in 45 minutes and complete your pending CS501 assignment.',
  ].join('\n');
}

function buildLocalDemoFallback(userPrompt, systemContext = '') {
  let body = '';

  if (systemContext.includes('EXTRACTED PDF CONTENT:')) {
    body = buildPdfFallback(userPrompt, systemContext);
  } else if (
    systemContext.includes('university professor') ||
    userPrompt.includes('Mid-Sem Question Paper') ||
    userPrompt.includes('MCQ Quiz') ||
    userPrompt.includes('Coding Assignment')
  ) {
    body = buildPaperGeneratorFallback(userPrompt);
  } else if (
    systemContext.includes('BUS ROUTES & TIMINGS:') ||
    systemContext.includes('NOTICES:')
  ) {
    body = buildCampusInfoFallback(userPrompt, systemContext);
  } else {
    body = buildStudyPlannerFallback(userPrompt, systemContext);
  }

  return `${body}\n\n---\n*(Offline/High-Demand Demo Fallback Active)*`;
}

/**
 * Calls Gemini Flash models with automatic fallback across:
 * ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"]
 * Falls back cleanly to a context-aware local demo response if no key is set or all models fail.
 */
export async function callGeminiAI(userPrompt, systemContext = '') {
  const apiKey = resolveGeminiApiKey();

  if (!apiKey) {
    return buildLocalDemoFallback(userPrompt, systemContext);
  }

  const ai = new GoogleGenAI({ apiKey });
  const trimmedSystem = systemContext ? systemContext.trim() : '';
  const combinedContents = trimmedSystem
    ? `${trimmedSystem}\n\nUser Request:\n${userPrompt}`
    : userPrompt;

  for (const model of FALLBACK_MODELS) {
    try {
      let response;
      if (typeof ai?.models?.generateContent === 'function') {
        response = await ai.models.generateContent({
          model,
          contents: combinedContents,
        });
      } else if (typeof ai?.interactions?.create === 'function') {
        response = await ai.interactions.create({
          model,
          system_instruction: trimmedSystem || undefined,
          input: userPrompt,
        });
      }

      const extracted = extractPlainTextFromGeminiResponse(response);
      if (extracted) {
        return extracted;
      }
    } catch (err) {
      if (isRetryableModelError(err)) {
        continue;
      }
      // Also continue trying remaining models on any per-model failure
      continue;
    }
  }

  return buildLocalDemoFallback(userPrompt, systemContext);
}
