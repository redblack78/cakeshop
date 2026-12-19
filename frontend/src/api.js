// Tiny wrapper around fetch for talking to the Django REST API.
const TOKEN_KEY = 'cake_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error {
  constructor(status, data) {
    super(describe(data) || `Request failed (${status})`);
    this.status = status;
    this.data = data;
  }
}

// Turns DRF error payloads ({field: ["msg"]} or {detail: "msg"}) into one readable sentence.
function describe(data) {
  if (!data) return '';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, msgs]) => {
      const text = Array.isArray(msgs) ? msgs.join(' ') : typeof msgs === 'object' ? describe(msgs) : String(msgs);
      return field === 'non_field_errors' ? text : `${field.replace(/_/g, ' ')}: ${text}`;
    })
    .join(' ');
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Token ${token}`;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the Django backend running on port 8000?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const money = (v) => {
  const amount = Number(v);
  const isPersian = typeof document !== 'undefined' && document.documentElement.lang === 'fa';
  const formatted = amount.toLocaleString(isPersian ? 'fa-IR' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return isPersian ? `${formatted} تومان` : `${formatted} Toman`;
};
