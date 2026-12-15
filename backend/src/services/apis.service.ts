import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { projectsApis, projectsEndpoints } from '../db/schema/index.js';
import type { ApiRow } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type { Api, ApiSummary, CreateApiInput, EndpointDraft, ExportDocument, UpdateApiInput } from '../../../shared/contracts/index.js';
import { auditContract } from '../domain/audit.js';
import { buildGuide, buildOpenApi, buildPostman, toYaml } from '../domain/exporters.js';
import { draftToEndpoint, apiPrefix, normalizeBasePath } from '../domain/endpoint-builder.js';
import { parseContract } from '../domain/contract-parser.js';
import type { EndpointData } from '../domain/types.js';
import { ensureProject, loadApi, loadEndpointRows, loadEntities, loadStandards, toApi, toEntityData } from './context.js';

const ADR_PLACEHOLDER = '(sin ADR.md cargado)';

function conflictError(error: unknown, message: string): never {
  // 23505 = unique_violation (same API name and version, or the same method and path).
  if (typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505') {
    throw new AppError('DUPLICATE', message, 409);
  }
  throw error;
}

export async function listApis(projectId: string): Promise<ApiSummary[]> {
  await ensureProject(projectId);
  const apiRows = await db
    .select()
    .from(projectsApis)
    .where(eq(projectsApis.projectId, projectId))
    .orderBy(desc(projectsApis.createdAt));
  if (apiRows.length === 0) return [];

  const endpointRows = await loadEndpointRows(apiRows.map((a) => a.id));
  const std = await loadStandards(projectId);
  const entities = toEntityData(await loadEntities(projectId));

  return apiRows.map((api) => {
    const endpoints = endpointRows.filter((e) => e.apiId === api.id).map((e) => e.contract);
    const audit = auditContract({ id: api.id, version: api.version, adr: api.adr, endpoints }, std, entities);
    return {
      id: api.id,
      projectId: api.projectId,
      name: api.name,
      version: api.version,
      owner: api.owner,
      endpointCount: endpoints.length,
      score: audit.score,
      complianceOk: audit.complianceOk,
    };
  });
}

export async function getApi(apiId: string): Promise<Api> {
  const { row, endpoints } = await loadApi(apiId);
  return toApi(row, endpoints);
}

// Contract-First parses the OpenAPI text; Data-First builds endpoints from the drafts.
async function buildContractFromInput(
  input: CreateApiInput,
  projectId: string
): Promise<{ version: string; basePath: string; endpoints: EndpointData[] }> {
  if (input.mode === 'contract') {
    if (!input.contract.trim()) throw new AppError('CONTRACT_REQUIRED', 'Pega o sube el contrato OpenAPI.', 400);
    const parsed = parseContract(input.contract, input.version);
    return { version: parsed.version, basePath: '', endpoints: parsed.endpoints };
  }
  const version = input.version.trim() || 'v1';
  const basePath = normalizeBasePath(input.basePath);
  const std = await loadStandards(projectId);
  const prefix = apiPrefix(version, basePath, std.prefix);
  const entities = toEntityData(await loadEntities(projectId));
  const endpoints = input.endpoints.map((d) => draftToEndpoint(d, entities, std, prefix));
  const keys = endpoints.map((e) => `${e.method} ${e.path}`);
  const dup = keys.find((k, i) => keys.indexOf(k) !== i);
  if (dup) throw new AppError('DUPLICATE_ENDPOINT', `Hay endpoints repetidos: ${dup}.`, 409);
  return { version, basePath, endpoints };
}

export async function createApi(projectId: string, input: CreateApiInput): Promise<Api> {
  await ensureProject(projectId);
  const name = input.name.trim();
  const owner = input.owner.trim();
  if (!name || !owner) {
    throw new AppError('API_FIELDS_REQUIRED', 'Completa el nombre y el dueño de la API.', 400);
  }
  const built = await buildContractFromInput(input, projectId);
  const adr = input.adr.trim() ? input.adr.split('\n') : [ADR_PLACEHOLDER];

  const created = await db.transaction(async (tx) => {
    const [api] = await tx
      .insert(projectsApis)
      .values({
        projectId,
        name,
        version: built.version,
        owner,
        protocol: input.protocol,
        basePath: built.basePath || '/',
        adr,
      })
      .returning();
    if (built.endpoints.length) {
      await tx.insert(projectsEndpoints).values(built.endpoints.map((contract, position) => ({
        apiId: api.id,
        method: contract.method,
        path: contract.path,
        summary: contract.summary,
        contract,
        position,
      })));
    }
    return api;
  }).catch((error: unknown) => conflictError(error, `Ya existe una API llamada ${name} ${built.version}.`));

  return getApi(created.id);
}

export async function deleteApi(apiId: string): Promise<void> {
  // An API with endpoints cannot be deleted: endpoints go first.
  const [endpointCount] = await db.select({ n: sql<number>`count(*)::int` }).from(projectsEndpoints).where(eq(projectsEndpoints.apiId, apiId));
  if (endpointCount && endpointCount.n > 0) {
    throw new AppError('API_HAS_ENDPOINTS', 'Primero elimina sus endpoints. La API no se puede borrar mientras tenga alguno.', 409);
  }
  const deleted = await db.delete(projectsApis).where(eq(projectsApis.id, apiId)).returning({ id: projectsApis.id });
  if (deleted.length === 0) throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
}

// Edits the API's own data. Version and base path stay fixed: they are part of every endpoint's path.
export async function updateApi(apiId: string, input: UpdateApiInput): Promise<Api> {
  const changes: Partial<typeof projectsApis.$inferInsert> = {};
  if (input.name !== undefined) changes.name = input.name;
  if (input.owner !== undefined) changes.owner = input.owner;
  if (input.adr !== undefined) changes.adr = input.adr.trim() ? input.adr.split('\n') : [ADR_PLACEHOLDER];
  if (Object.keys(changes).length === 0) return getApi(apiId);
  const { row } = await loadApi(apiId);
  await db.update(projectsApis).set({ ...changes, updatedAt: new Date() }).where(eq(projectsApis.id, apiId))
    .catch((error: unknown) => conflictError(error, `Ya existe una API llamada ${input.name ?? row.name} ${row.version}.`));
  return getApi(apiId);
}

export async function deleteEndpoint(apiId: string, endpointId: string): Promise<void> {
  const deleted = await db
    .delete(projectsEndpoints)
    .where(and(eq(projectsEndpoints.id, endpointId), eq(projectsEndpoints.apiId, apiId)))
    .returning({ id: projectsEndpoints.id });
  if (deleted.length === 0) throw new AppError('ENDPOINT_NOT_FOUND', 'Endpoint no encontrado', 404);
}

// Builds the candidate endpoint the "Nuevo endpoint" dialog previews and adds.
async function candidateFor(api: ApiRow, draft: EndpointDraft): Promise<EndpointData> {
  const std = await loadStandards(api.projectId);
  const entities = toEntityData(await loadEntities(api.projectId));
  return draftToEndpoint(draft, entities, std, apiPrefix(api.version, api.basePath === '/' ? '' : api.basePath, std.prefix));
}

export async function addEndpoint(apiId: string, draft: EndpointDraft): Promise<Api> {
  const { row, endpoints } = await loadApi(apiId);
  const candidate = await candidateFor(row, draft);
  if (endpoints.some((e) => e.method === candidate.method && e.path === candidate.path)) {
    throw new AppError('DUPLICATE_ENDPOINT', `Ya existe ${candidate.method} ${candidate.path} en ${row.name}.`, 409);
  }
  await db.insert(projectsEndpoints).values({
    apiId,
    method: candidate.method,
    path: candidate.path,
    summary: candidate.summary,
    contract: candidate,
    position: endpoints.length,
  }).catch((error: unknown) => conflictError(error, `Ya existe ${candidate.method} ${candidate.path} en ${row.name}.`));
  return getApi(apiId);
}

export async function previewEndpoint(
  apiId: string,
  draft: EndpointDraft,
  format: 'openapi' | 'postman' | 'guide'
): Promise<ExportDocument> {
  const { row } = await loadApi(apiId);
  const candidate = await candidateFor(row, draft);
  const tmp = { name: row.name, version: row.version, endpoints: [candidate] };
  if (format === 'openapi') {
    return {
      content: toYaml(buildOpenApi(tmp)),
      filename: 'openapi.yaml',
      mime: 'text/yaml',
      label: 'openapi.yaml',
    };
  }
  if (format === 'postman') {
    return {
      content: JSON.stringify(buildPostman(tmp), null, 2),
      filename: 'postman_collection.json',
      mime: 'application/json',
      label: 'postman_collection.json',
    };
  }
  const std = await loadStandards(row.projectId);
  return {
    content: buildGuide(tmp, std),
    filename: 'guia-integracion.md',
    mime: 'text/markdown',
    label: 'guia-integracion.md',
  };
}

