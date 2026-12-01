export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function apiRequest(path, { method = 'GET', body, timeoutMs = 6000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const json = await response.json().catch(() => null);
    return {
      ok: response.ok && (json?.ok !== false),
      status: response.status,
      networkError: false,
      ...(json && typeof json === 'object' ? json : { data: json }),
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      networkError: true,
      message: err?.name === 'AbortError' ? 'Request timed out.' : err?.message || 'Network error.',
    };
  } finally {
    clearTimeout(timer);
  }
}

function buildQueryString(params = {}) {
  const entries = Object.entries(params).filter(
    ([, val]) => val !== undefined && val !== null && val !== ''
  );
  if (entries.length === 0) return '';
  const qs = new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
  return qs ? `?${qs}` : '';
}

export const campusApi = {
  checkHealth: () => apiRequest('/api/health', { timeoutMs: 4000 }),
  fetchBootstrap: (params = {}) =>
    apiRequest(`/api/bootstrap${buildQueryString(params)}`, { timeoutMs: 8000 }),
  fetchResource: (resource, params = {}) =>
    apiRequest(`/api/${resource}${buildQueryString(params)}`, { timeoutMs: 8000 }),
  resetDemo: () => apiRequest('/api/reset-demo', { method: 'POST', timeoutMs: 8000 }),

  login: (loginId, password) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: { loginId, password },
    }),

  register: (payload) =>
    apiRequest('/api/auth/register', {
      method: 'POST',
      body: payload,
    }),

  approveUser: (userId, config = {}) =>
    apiRequest(`/api/auth/users/${encodeURIComponent(userId)}/approve`, {
      method: 'POST',
      body: config,
      timeoutMs: 12000,
    }),

  rejectUser: (userId) =>
    apiRequest(`/api/auth/users/${encodeURIComponent(userId)}/reject`, {
      method: 'POST',
    }),

  updateUserCredentials: (userId, payload) =>
    apiRequest(`/api/auth/users/${encodeURIComponent(userId)}/credentials`, {
      method: 'PATCH',
      body: payload,
      timeoutMs: 10000,
    }),

  seedStudents: (mode = 'upsert') =>
    apiRequest('/api/admin/seed-students', {
      method: 'POST',
      body: { mode },
      timeoutMs: 30000,
    }),

  semesterRollover: (payload = {}) =>
    apiRequest('/api/admin/semester-rollover', {
      method: 'POST',
      body: payload,
      timeoutMs: 25000,
    }),

  undoSemesterRollover: () =>
    apiRequest('/api/admin/semester-rollover/undo', {
      method: 'POST',
      timeoutMs: 25000,
    }),

  resetSemesterRollover: () =>
    apiRequest('/api/admin/semester-rollover/reset', {
      method: 'POST',
      timeoutMs: 25000,
    }),

  submitAssignment: (assignmentId, payload) =>
    apiRequest(`/api/assignments/${encodeURIComponent(assignmentId)}/submit`, {
      method: 'POST',
      body: payload,
      timeoutMs: 15000,
    }),

  gradeAssignment: (assignmentId, payload) =>
    apiRequest(`/api/assignments/${encodeURIComponent(assignmentId)}/grade`, {
      method: 'POST',
      body: payload,
      timeoutMs: 10000,
    }),

  createItem: (resource, payload) =>
    apiRequest(`/api/${resource}`, {
      method: 'POST',
      body: payload,
      timeoutMs: 15000,
    }),

  updateItem: (resource, id, patch) =>
    apiRequest(`/api/${resource}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: patch,
      timeoutMs: 15000,
    }),

  deleteItem: (resource, id) =>
    apiRequest(`/api/${resource}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  markBulkAttendance: (payload) =>
    apiRequest('/api/attendance/bulk', {
      method: 'POST',
      body: payload,
    }),
};
