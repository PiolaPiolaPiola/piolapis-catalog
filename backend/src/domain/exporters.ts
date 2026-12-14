import type { Standards } from '../../../shared/contracts/index.js';
import type { EndpointData } from './types.js';
import { pathParamsFor } from './endpoint-builder.js';
import { sampleValue } from './text-utils.js';

export interface ExportableApi {
  name: string;
  version: string;
  endpoints: EndpointData[];
}

const queryString = (e: EndpointData): string => e.queryParams
  .map((q) => `${q.name}=${encodeURIComponent(String(q.example ?? sampleValue(q.type)))}`)
  .join('&');

// Example URL with path and query parameters replaced by sample values.
export function requestUrl(e: EndpointData): string {
  const params = pathParamsFor(e.path, e.pathParams);
  const path = e.path.replace(/\{(\w+)\}/g, (_, n: string) => String(sampleValue(params.find((p) => p.name === n)?.type ?? 'string')));
  const qs = queryString(e);
  return `https://api.example.com${path}${qs ? `?${qs}` : ''}`;
}

function postmanUrl(e: EndpointData) {
  const params = pathParamsFor(e.path, e.pathParams);
  const qs = queryString(e);
  return {
    raw: `{{baseUrl}}${e.path.replace(/\{(\w+)\}/g, ':$1')}${qs ? `?${qs}` : ''}`,
    host: ['{{baseUrl}}'],
    path: e.path.split('/').filter(Boolean).map((s) => s.replace(/\{(\w+)\}/, ':$1')),
    variable: params.map((p) => ({ key: p.name, value: String(sampleValue(p.type)) })),
    query: e.queryParams.map((q) => ({
      key: q.name,
      value: String(q.example ?? sampleValue(q.type)),
      description: q.required ? 'Obligatorio' : 'Opcional',
    })),
  };
}

function requestHeaders(e: EndpointData) {
  return e.headers.map((h) => ({
    key: h,
    value: h === 'Authorization' ? 'Bearer {{token}}' : h === 'X-Correlation-ID' ? '{{$guid}}' : `{{${h}}}`,
  }));
}

export function buildPostman(api: ExportableApi) {
  return {
    info: {
      name: `${api.name} ${api.version}`,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    variable: [
      { key: 'baseUrl', value: 'https://api.example.com' },
      { key: 'token', value: '' },
    ],
    item: api.endpoints.map((e) => ({
      name: e.summary,
      request: {
        method: e.method,
        header: requestHeaders(e),
        url: postmanUrl(e),
        ...(e.body ? { body: { mode: 'raw', raw: JSON.stringify(e.body, null, 2), options: { raw: { language: 'json' } } } } : {}),
      },
    })),
  };
}

// Tipo canónico → OpenAPI 3.1 schema.
function oaSchema(type: string): Record<string, unknown> {
  const map: Record<string, Record<string, unknown>> = {
    uuid: { type: 'string', format: 'uuid' },
    integer: { type: 'integer' },
    decimal: { type: 'number' },
    boolean: { type: 'boolean' },
    'date-time': { type: 'string', format: 'date-time' },
    unix: { type: 'integer' },
    object: { type: 'object' },
  };
  return map[type] ?? { type: 'string' };
}

export function buildOpenApi(api: ExportableApi): Record<string, unknown> {
  const paths: Record<string, Record<string, unknown>> = {};
  api.endpoints.forEach((e) => {
    const method = e.method.toLowerCase();
    const responseProps = e.response && typeof e.response === 'object' ? Object.keys(e.response) : [];
    const op: Record<string, unknown> = {
      summary: e.summary,
      parameters: [
        ...e.headers.map((h) => ({ name: h, in: 'header', required: true, schema: { type: 'string' } })),
        ...pathParamsFor(e.path, e.pathParams).map((p) => ({ name: p.name, in: 'path', required: true, schema: oaSchema(p.type) })),
        ...e.queryParams.map((q) => ({
          name: q.name,
          in: 'query',
          required: !!q.required,
          schema: oaSchema(q.type),
          example: q.example ?? sampleValue(q.type),
        })),
      ],
      responses: {
        [String(e.status)]: e.status === 204
          ? { description: 'Sin contenido' }
          : {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: Object.fromEntries(e.envelope.map((k) => [
                    k,
                    k === 'data' && responseProps.length
                      ? { type: 'object', properties: Object.fromEntries(responseProps.map((n) => [n, {}])) }
                      : {},
                  ])),
                },
              },
            },
          },
        400: { description: 'Error de validación' },
        500: { description: 'Error interno' },
      },
    };
    if (e.body) {
      op.requestBody = { required: true, content: { 'application/json': { schema: { type: 'object', example: e.body } } } };
    }
    paths[e.path] = { ...(paths[e.path] ?? {}), [method]: op };
  });
  return {
    openapi: '3.1.0',
    info: { title: api.name, version: api.version },
    servers: [{ url: 'https://api.example.com' }],
    paths,
  };
}

export function buildGuide(api: ExportableApi, std: Standards): string {
  const lines = [`# Guía de integración · ${api.name} ${api.version}`, '', 'Base URL: `https://api.example.com`', ''];
  lines.push('## Headers obligatorios', '', '| Header | Descripción |', '| --- | --- |');
  std.headers.filter((h) => h.required).forEach((h) => lines.push(`| \`${h.key}\` | ${h.desc} |`));
  lines.push('', '## Endpoints', '');
  api.endpoints.forEach((e) => {
    lines.push(`### ${e.method} ${e.path}`, '', `${e.summary}.`, '');
    const paramRows = [
      ...pathParamsFor(e.path, e.pathParams).map((p) => `| \`${p.name}\` | path | ${p.type} | Sí |`),
      ...e.queryParams.map((q) => `| \`${q.name}\` | query | ${q.type} | ${q.required ? 'Sí' : 'No'} |`),
    ];
    if (paramRows.length) lines.push('| Parámetro | En | Tipo | Obligatorio |', '| --- | --- | --- | --- |', ...paramRows, '');
    lines.push('```bash');
    const headers = e.headers
      .map((h) => `  -H "${h}: ${h === 'Authorization' ? 'Bearer $TOKEN' : h === 'X-Correlation-ID' ? '$(uuidgen)' : '<valor>'}"`)
      .join(' \\\n');
    const body = e.body ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(e.body)}'` : '';
    lines.push(`curl -X ${e.method} "${requestUrl(e)}" \\\n${headers}${body}`);
    lines.push('```', '');
  });
  lines.push('## Diccionario de errores', '', '| Código | HTTP | Mensaje |', '| --- | --- | --- |');
  std.errors.forEach((er) => lines.push(`| \`${er.code}\` | ${er.status} | ${er.message} |`));
  return lines.join('\n');
}

// Minimal YAML writer for the OpenAPI export (keeps the output identical to the mockup).
export function toYaml(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    return value.map((v) => {
      if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length) {
        const [first, ...rest] = toYaml(v, indent + 1).split('\n');
        return [`${pad}- ${first.trimStart()}`, ...rest].join('\n');
      }
      return `${pad}- ${toYaml(v, indent + 1)}`;
    }).join('\n');
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (!keys.length) return '{}';
  return keys.map((k) => {
    const v = record[k];
    const yamlKey = /^[A-Za-z_][A-Za-z0-9_-]*$/.test(k) ? k : JSON.stringify(k);
    if (v && typeof v === 'object' && Object.keys(v as object).length) return `${pad}${yamlKey}:\n${toYaml(v, indent + 1)}`;
    return `${pad}${yamlKey}: ${toYaml(v, indent + 1)}`;
  }).join('\n');
}
