import type { EndpointDraft, PathParam, Standards } from '../../../shared/contracts/index.js';
import { apiRoot } from '../../../shared/contracts/index.js';
import type { EndpointData, EntityData } from './types.js';
import { ep } from './endpoint-defaults.js';
import { sampleFor } from './text-utils.js';

export const METHOD_HAS_BODY: Record<string, boolean> = { GET: false, POST: true, PUT: true, PATCH: true, DELETE: false };

// Path parameter names in "{name}" form, in order of appearance.
export function pathParamNames(path: string): string[] {
  return [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
}

// Keeps the type and requirement already configured for each {param}; defaults the rest.
export function pathParamsFor(path: string, saved: PathParam[] = []): PathParam[] {
  return pathParamNames(path).map((name) =>
    saved.find((p) => p.name === name) ?? { name, type: /Id$/.test(name) ? 'uuid' : 'string', required: true }
  );
}

export function apiPrefix(version: string, basePath = '', stdPrefix = '/api/v1'): string {
  return `${apiRoot(stdPrefix, version)}${basePath}`;
}

// Normalizes the base path typed in the dialog: "payments" → "/payments", trailing slashes removed.
export function normalizeBasePath(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  return value.startsWith('/') ? value.replace(/\/+$/, '') : `/${value}`;
}

export function emptyDraft(method: EndpointDraft['method'] = 'POST'): EndpointDraft {
  return {
    method,
    path: '',
    summary: '',
    status: method === 'GET' || method === 'PUT' || method === 'PATCH' ? 200 : method === 'POST' ? 201 : 204,
    reqEntity: '',
    reqFields: [],
    resEntity: '',
    resFields: [],
    pathParams: [],
    queryParams: [],
  };
}

// Converts the form draft into a normalized endpoint, using the entity dictionary for sample bodies.
export function draftToEndpoint(
  draft: EndpointDraft,
  entities: EntityData[],
  std: Standards,
  prefix: string
): EndpointData {
  const pick = (name: string) => entities.find((en) => en.name === name);
  const sample = (entityName: string, names: string[]) => {
    const en = pick(entityName);
    if (!en || names.length === 0) return undefined;
    return Object.fromEntries(
      en.fields.filter((f) => names.includes(f.name)).map((f) => [f.name, sampleFor(f.type)])
    );
  };
  const path = `${prefix}${draft.path}`;
  const body = METHOD_HAS_BODY[draft.method] ? sample(draft.reqEntity, draft.reqFields) : undefined;
  const response = draft.status !== 204 ? sample(draft.resEntity, draft.resFields) : undefined;
  const pathParams = pathParamsFor(path, draft.pathParams);
  const requiredHeaders = std.headers.filter((h) => h.required).map((h) => h.key);
  const envelope = (Object.keys(std.envelope) as Array<keyof Standards['envelope']>).filter((k) => std.envelope[k]);

  return ep(draft.method, path, draft.summary.trim() || `${draft.method} ${path}`, {
    headers: requiredHeaders,
    status: draft.status,
    envelope,
    errorCodes: pathParams.length ? ['NOT_FOUND'] : [],
    casing: body && Object.keys(body).some((k) => k.includes('_')) ? 'snake_case' : 'camelCase',
    body: body ?? null,
    response: response ?? null,
    pathParams,
    queryParams: draft.queryParams,
  });
}
