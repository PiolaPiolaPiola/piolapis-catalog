// Thin fetch wrapper. All business rules live in the backend; this module only moves JSON.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, code, status, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    // Message per input name, e.g. { name: 'Escribe un nombre…' }. Empty when the error is not about a field.
    this.fields = fields;
  }
}

// The server reports nested paths such as "endpoints.0.path"; the form only needs the last part.
function fieldMessages(details = []) {
  const fields = {};
  for (const d of details) {
    const key = String(d.field ?? '').split('.').pop();
    if (key && !fields[key]) fields[key] = d.message;
  }
  return fields;
}

async function request(method, path, body) {
  const init = { method, headers: {} };
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, init);
  } catch {
    throw new ApiError('No pudimos conectarnos con el servidor. Revisa que esté encendido.', 'NETWORK_ERROR', 0);
  }
  if (res.status === 204) return null;
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    // Validation errors: show the first concrete message so the user knows what to fix.
    const fields = fieldMessages(json?.error?.details);
    const firstDetail = json?.error?.details?.[0]?.message;
    throw new ApiError(
      firstDetail ?? json?.error?.message ?? 'No pudimos completar la acción. Intenta de nuevo.',
      json?.error?.code ?? 'HTTP_ERROR',
      res.status,
      fields,
    );
  }
  if (!json || !('data' in json)) {
    throw new ApiError('El servidor respondió algo inesperado. Revisa la URL de la API.', 'BAD_RESPONSE', res.status);
  }
  return json.data;
}

export const http = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
};
