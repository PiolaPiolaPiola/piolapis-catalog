/* ------------------------------------------------------------------ *
 * Modal: Nueva API (Contract-First o Data-First)
 * ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ *
 * Helpers de endpoints: métodos, parámetros y ejemplos de URL
 * ------------------------------------------------------------------ */
export const METHOD_BODY = { GET: false, POST: true, PUT: true, PATCH: true, DELETE: false };

export const DEFAULT_STATUS = { GET: 200, POST: 201, PUT: 200, PATCH: 200, DELETE: 204 };

export const normBase = (raw) => {
  const v = raw.trim();
  if (!v) return '';
  return v.startsWith('/') ? v.replace(/\/+$/, '') : `/${v}`;
};

// Same rule as shared/contracts/common/routes.ts: the standards prefix without its version, then the API version.
const standardsBase = (stdPrefix = '/api/v1') => stdPrefix.replace(/\/v\d+.*$/, '');
export const apiPrefix = (version, basePath = '', stdPrefix = '/api/v1') => `${standardsBase(stdPrefix)}/${version}${basePath}`;

export const emptyEndpointDraft = (method = 'POST') => ({
  method, path: '', summary: '', status: DEFAULT_STATUS[method],
  reqEntity: '', reqFields: [], resEntity: '', resFields: [], pathParams: [], queryParams: [],
});

export const pathParamNames = (path) => [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

/* Detecta los {params} de la ruta y conserva el tipo/obligatoriedad ya configurados. */
export const pathParamsFor = (path, saved = []) => pathParamNames(path).map((n) =>
  saved.find((p) => p.name === n) ?? { name: n, type: /Id$/.test(n) ? 'uuid' : 'string', required: true });

export const sampleValue = (type) => ({
  uuid: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90', integer: 1, decimal: 10.5, boolean: true, 'date-time': '2026-11-10T20:00:00Z',
})[type] ?? 'valor';

export const queryString = (e) => (e.queryParams ?? [])
  .map((q) => `${q.name}=${encodeURIComponent(q.example ?? sampleValue(q.type))}`).join('&');

/* URL de ejemplo con path params y query params reemplazados. */
export const requestUrl = (e) => {
  const params = pathParamsFor(e.path, e.pathParams);
  const path = e.path.replace(/\{(\w+)\}/g, (_, n) => String(sampleValue(params.find((p) => p.name === n)?.type)));
  const qs = queryString(e);
  return `https://api.example.com${path}${qs ? `?${qs}` : ''}`;
};
