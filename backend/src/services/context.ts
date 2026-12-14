import { asc, eq, inArray } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { entities, projects, projectStandards, projectsApis, projectsEndpoints } from '../db/schema/index.js';
import type { EntityRow, ApiRow, EndpointRow } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type { Api, Entity, Endpoint, Standards } from '../../../shared/contracts/index.js';
import { DEFAULT_STANDARDS } from '../domain/standards-defaults.js';
import type { EndpointData, EntityWithId } from '../domain/types.js';

// Shared loaders: each service reads the rows it needs through these functions.

export async function ensureProject(projectId: string): Promise<void> {
  const [row] = await db.select({ id: projects.id }).from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!row) throw new AppError('PROJECT_NOT_FOUND', 'Proyecto no encontrado', 404);
}

export async function loadStandards(projectId: string): Promise<Standards> {
  const [row] = await db
    .select({ config: projectStandards.config })
    .from(projectStandards)
    .where(eq(projectStandards.projectId, projectId))
    .limit(1);
  return row?.config ?? DEFAULT_STANDARDS;
}

export function toEntity(row: EntityRow): Entity {
  return {
    id: row.id,
    projectId: row.projectId,
    name: row.name,
    table: row.tableName,
    source: row.source,
    fields: row.fields,
  };
}

export async function loadEntities(projectId: string): Promise<Entity[]> {
  const rows = await db
    .select()
    .from(entities)
    .where(eq(entities.projectId, projectId))
    .orderBy(asc(entities.createdAt), asc(entities.name));
  return rows.map(toEntity);
}

export function toEndpoint(row: EndpointRow): Endpoint {
  return { id: row.id, ...row.contract };
}

export async function loadEndpointRows(apiIds: string[]): Promise<EndpointRow[]> {
  if (apiIds.length === 0) return [];
  return db
    .select()
    .from(projectsEndpoints)
    .where(inArray(projectsEndpoints.apiId, apiIds))
    .orderBy(asc(projectsEndpoints.position));
}

export function toApi(api: ApiRow, endpointRows: EndpointRow[]): Api {
  return {
    id: api.id,
    projectId: api.projectId,
    name: api.name,
    version: api.version,
    owner: api.owner,
    protocol: 'REST',
    basePath: api.basePath === '/' ? '' : api.basePath,
    adr: api.adr,
    endpoints: endpointRows.map(toEndpoint),
    createdAt: api.createdAt.toISOString(),
    updatedAt: api.updatedAt.toISOString(),
  };
}

// Loads one API with its endpoints; throws 404 when it does not exist.
export async function loadApi(apiId: string): Promise<{ row: ApiRow; endpoints: EndpointRow[] }> {
  const [row] = await db.select().from(projectsApis).where(eq(projectsApis.id, apiId)).limit(1);
  if (!row) throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
  const endpoints = await loadEndpointRows([apiId]);
  return { row, endpoints };
}

export function toEntityData(list: Entity[]): EntityWithId[] {
  return list.map((e) => ({ id: e.id, name: e.name, table: e.table, source: e.source, fields: e.fields }));
}

export function contractOf(endpoints: EndpointRow[]): EndpointData[] {
  return endpoints.map((e) => e.contract);
}

export async function findEntityRow(entityId: string): Promise<EntityRow> {
  const [row] = await db.select().from(entities).where(eq(entities.id, entityId)).limit(1);
  if (!row) throw new AppError('ENTITY_NOT_FOUND', 'Entidad no encontrada', 404);
  return row;
}

