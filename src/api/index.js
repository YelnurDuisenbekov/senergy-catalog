const API_ROOT = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
const API = API_ROOT ? `${API_ROOT}/api` : '/api';
const IS_REMOTE_API = Boolean(API_ROOT);
const FETCH_TIMEOUT_MS = IS_REMOTE_API ? 120_000 : 30_000;
const FETCH_RETRIES = IS_REMOTE_API ? 2 : 0;
const TOKEN_KEY = 'senergy_token';

export function warmupApi() {
  if (!API_ROOT) return;
  fetch(`${API}/health`, { mode: 'cors' }).catch(() => {});
}

async function fetchWithRetry(path, options) {
  let lastError;
  for (let attempt = 0; attempt <= FETCH_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(`${API}${path}`, { ...options, signal: controller.signal });
      window.clearTimeout(timer);
      return res;
    } catch (err) {
      window.clearTimeout(timer);
      lastError = err;
      if (attempt < FETCH_RETRIES) {
        await new Promise((resolve) => { window.setTimeout(resolve, 4000); });
      }
    }
  }
  throw lastError;
}

function networkErrorMessage() {
  if (!IS_REMOTE_API) return 'Сервер API недоступен. Запустите: npm run dev';
  return 'Сервер просыпается (до 1–2 мин). Подождите и попробуйте снова.';
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, fields) {
    super(message);
    this.name = 'ApiError';
    this.fields = fields || {};
  }
}

export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetchWithRetry(path, { ...options, headers });
  } catch {
    throw new ApiError(networkErrorMessage());
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(networkErrorMessage());
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new ApiError(data.error || `Ошибка ${res.status}`, data.fields);
    if (data.fallback) err.fallback = true;
    throw err;
  }
  return data;
}

export const publicApi = {
  createLead: (body) => api('/public/leads', { method: 'POST', body: JSON.stringify(body) }),
};

export const authApi = {
  login: (login, password) => api('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  registerClient: (body) => api('/auth/register-client', { method: 'POST', body: JSON.stringify(body) }),
};

export const usersApi = {
  list: (role) => api(`/users${role ? `?role=${role}` : ''}`),
  me: () => api('/users/me'),
};

export const crmApi = {
  summary: () => api('/crm/summary'),
  leads: () => api('/crm/leads'),
  createLead: (body) => api('/crm/leads', { method: 'POST', body: JSON.stringify(body) }),
  updateLead: (id, body) => api(`/crm/leads/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  markLeadContact: (id) => api(`/crm/leads/${id}/contact`, { method: 'POST' }),
  claimLead: (id) => api(`/crm/leads/${id}/claim`, { method: 'POST' }),
  convertLead: (id, body) => api(`/crm/leads/${id}/convert`, { method: 'POST', body: JSON.stringify(body || {}) }),
  getLeadProposal: (id) => api(`/crm/leads/${id}/proposal`),
  recalcLeadProposal: (id) => api(`/crm/leads/${id}/proposal/recalc`, { method: 'POST' }),
  activities: (params) => {
    const q = new URLSearchParams(params || {}).toString();
    return api(`/crm/activities${q ? `?${q}` : ''}`);
  },
  createActivity: (body) => api('/crm/activities', { method: 'POST', body: JSON.stringify(body) }),
  updateActivity: (id, body) => api(`/crm/activities/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
};

export const portalApi = {
  dashboard: () => api('/portal/dashboard'),
  lead: (id) => api(`/portal/leads/${id}`),
};
