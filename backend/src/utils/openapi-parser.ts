import { load as yamlLoad } from 'js-yaml';
import { AppError } from '../middleware/error-handler.js';

const HTTP_METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const;

export interface ParsedEndpoint {
  method: string;
  path: string;
  summary: string | null;
  description: string | null;
  parameters: unknown[];
  requestBody: unknown | null;
  responses: Record<string, unknown>;
}

export interface ParsedOpenApi {
  name: string;
  version: string;
  owner: string | null;
  basePath: string;
  endpoints: ParsedEndpoint[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function invalidDocument(message: string): never {
  throw new AppError('INVALID_OPENAPI_DOCUMENT', message, 422);
}

function readBasePath(doc: Record<string, unknown>): string {
  const servers = Array.isArray(doc.servers) ? doc.servers : [];
  const first = isRecord(servers[0]) ? servers[0].url : undefined;
  if (typeof first !== 'string') return '/';
  try {
    // Relative server URLs (for example "/v1") resolve against a placeholder origin.
    const pathname = new URL(first, 'http://placeholder.local').pathname;
    return pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  } catch {
    // Server URLs with variables such as "https://{host}" are not valid URLs; keep the root path.
    return '/';
  }
}

export function parseOpenApiDocument(content: string): ParsedOpenApi {
  let doc: unknown;
  try {
    const trimmed = content.trim();
    doc = trimmed.startsWith('{') ? JSON.parse(trimmed) : yamlLoad(trimmed);
  } catch {
    invalidDocument('El documento no es JSON ni YAML válido');
  }

  if (!isRecord(doc)) {
    invalidDocument('El documento debe ser un objeto OpenAPI');
  }

  const openapi = doc.openapi;
  if (typeof openapi !== 'string' || !/^3\.[01]\.\d+$/.test(openapi)) {
    throw new AppError('INVALID_OPENAPI_VERSION', 'Solo se aceptan documentos OpenAPI 3.0 o 3.1', 422);
  }

  const info = doc.info;
  if (!isRecord(info)) {
    invalidDocument('El documento no tiene la sección info');
  }
  const name = typeof info.title === 'string' ? info.title.trim() : '';
  if (!name) {
    invalidDocument('El documento no tiene info.title');
  }
  const version = typeof info.version === 'string' ? info.version.trim() : '';
  if (!version) {
    invalidDocument('El documento no tiene info.version');
  }
  const contact = isRecord(info.contact) ? info.contact : undefined;
  const owner = contact && typeof contact.name === 'string' && contact.name.trim() ? contact.name.trim() : null;

  const paths = isRecord(doc.paths) ? doc.paths : {};
  const endpoints: ParsedEndpoint[] = [];

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!isRecord(pathItem)) continue;
    const sharedParameters = Array.isArray(pathItem.parameters) ? pathItem.parameters : [];

    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!isRecord(operation)) continue;
      const operationParameters = Array.isArray(operation.parameters) ? operation.parameters : [];

      endpoints.push({
        method: method.toUpperCase(),
        path,
        summary: typeof operation.summary === 'string' ? operation.summary : null,
        description: typeof operation.description === 'string' ? operation.description : null,
        parameters: [...sharedParameters, ...operationParameters],
        requestBody: operation.requestBody ?? null,
        responses: isRecord(operation.responses) ? operation.responses : {},
      });
    }
  }

  return { name, version, owner, basePath: readBasePath(doc), endpoints };
}
