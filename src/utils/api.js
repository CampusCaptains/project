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

export const campusApi = {
  checkHealth: () => apiRequest('/api/health', { timeoutMs: 4000 }),
  fetchBootstrap: () => apiRequest('/api/bootstrap', { timeoutMs: 8000 }),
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

  approveUser: (userId) =>
    apiRequest(`/api/auth/users/${encodeURIComponent(userId)}/approve`, {
      method: 'POST',
    }),

  rejectUser: (userId) =>
    apiRequest(`/api/auth/users/${encodeURIComponent(userId)}/reject`, {
      method: 'POST',
    }),

  createItem: (resource, payload) =>
    apiRequest(`/api/${resource}`, {
      method: 'POST',
      body: payload,
    }),

  updateItem: (resource, id, patch) =>
    apiRequest(`/api/${resource}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: patch,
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
