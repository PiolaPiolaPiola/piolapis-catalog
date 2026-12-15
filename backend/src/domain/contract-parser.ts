import yaml from 'js-yaml';
import { AppError } from '../middleware/error-handler.js';
import type { EndpointData } from './types.js';
import { ep } from './endpoint-defaults.js';
import { sanitizeText } from '../../../shared/contracts/index.js';

const METHODS = ['get', 'post', 'put', 'delete'] as const;

interface SchemaLike {
  properties?: Record<string, unknown>;
  example?: unknown;
}

interface OperationLike {
  summary?: string;
  parameters?: Array<{ name?: string; in?: string }>;
  requestBody?: { content?: Record<string, { schema?: SchemaLike }> };
  responses?: Record<string, { content?: Record<string, { schema?: SchemaLike }> }>;
  'x-error-codes'?: string[];
}

function parseDocument(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    try {
      const doc = yaml.load(text);
      if (doc && typeof doc === 'object') return doc as Record<string, unknown>;
    } catch {
      // fall through to the shared error below
    }
    throw new AppError('INVALID_CONTRACT', 'El contrato no es JSON ni YAML válido.', 400);
  }
}

// Reads an OpenAPI 3.x document (JSON or YAML) into normalized endpoints.
export function parseContract(text: string, requestedVersion: string): {
  endpoints: EndpointData[];
  title: string;
  version: string;
} {
  const doc = parseDocument(text) as {
    info?: { title?: string; version?: string };
    paths?: Record<string, Record<string, OperationLike | undefined>>;
  };
  if (!doc || typeof doc !== 'object' || !doc.paths) {
    throw new AppError('INVALID_CONTRACT', 'El contrato debe ser OpenAPI con una sección "paths".', 400);
  }

  const endpoints: EndpointData[] = [];
  Object.entries(doc.paths).forEach(([path, item]) => {
    METHODS.forEach((m) => {
      const op = item?.[m];
      if (!op) return;
      const responses = op.responses ?? {};
      const status = Number(Object.keys(responses).find((c) => c.startsWith('2')) ?? 200);
      const schema = responses[String(status)]?.content?.['application/json']?.schema;
      const props = Object.keys(schema?.properties ?? {});
      const requestSchema = op.requestBody?.content?.['application/json']?.schema;
      const requestProps = Object.keys((requestSchema?.properties ?? requestSchema?.example ?? {}) as Record<string, unknown>);
      const method = m.toUpperCase() as EndpointData['method'];
      endpoints.push(ep(method, path, sanitizeText(op.summary ?? `${method} ${path}`), {
        headers: (op.parameters ?? []).filter((p) => p.in === 'header' && p.name).map((p) => p.name as string),
        status,
        envelope: ['success', 'data', 'meta', 'errors'].filter((k) => props.includes(k)),
        errorCodes: op['x-error-codes'] ?? [],
        nestedCreate: method === 'POST' && /\/\{[^}]+\}\/[a-zA-Z-]+$/.test(path),
        casing: requestProps.some((k) => k.includes('_')) ? 'snake_case' : 'camelCase',
        body: requestSchema?.example ?? null,
      }));
    });
  });
  if (!endpoints.length) {
    throw new AppError('NO_OPERATIONS', 'No encontramos operaciones GET, POST, PUT o DELETE.', 400);
  }

  const versionMatch = String(doc.info?.version ?? '').match(/v?\d+/);
  const derived = versionMatch ? `v${versionMatch[0].replace('v', '')}` : 'v1';
  return {
    endpoints,
    title: doc.info?.title ?? '',
    version: requestedVersion || derived,
  };
}
