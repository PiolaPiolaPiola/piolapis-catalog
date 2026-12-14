import { and, asc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { projectsApis, projectsEndpoints } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type {
  EndpointDetail,
  EndpointListQuery,
  EndpointSummary,
  PaginationMeta,
} from '../../../shared/contracts/index.js';

type EndpointRow = typeof projectsEndpoints.$inferSelect;

function toSummary(row: EndpointRow): EndpointSummary {
  return {
    id: row.id,
    apiId: row.apiId,
    method: row.method,
    path: row.path,
    summary: row.summary,
    parameterCount: row.parameters.length,
    hasRequestBody: row.requestBody !== null && row.requestBody !== undefined,
  };
}

function toDetail(row: EndpointRow): EndpointDetail {
  return {
    ...toSummary(row),
    description: row.description,
    parameters: row.parameters,
    requestBody: row.requestBody ?? null,
    responses: row.responses,
  };
}

// Escapes LIKE wildcards so a search for "50%" matches literally.
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export async function listEndpoints(
  apiId: string,
  query: EndpointListQuery
): Promise<{ data: EndpointSummary[]; meta: PaginationMeta }> {
  const [api] = await db
    .select({ id: projectsApis.id })
    .from(projectsApis)
    .where(eq(projectsApis.id, apiId))
    .limit(1);
  if (!api) {
    throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
  }

  const conditions = [eq(projectsEndpoints.apiId, apiId)];
  if (query.search) {
    const pattern = `%${escapeLike(query.search)}%`;
    const match = or(
      ilike(projectsEndpoints.path, pattern),
      ilike(projectsEndpoints.summary, pattern)
    );
    if (match) conditions.push(match);
  }
  const where = and(...conditions);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(projectsEndpoints)
    .where(where);
  const rows = await db
    .select()
    .from(projectsEndpoints)
    .where(where)
    .orderBy(asc(projectsEndpoints.path), asc(projectsEndpoints.method))
    .limit(query.pageSize)
    .offset((query.page - 1) * query.pageSize);

  return {
    data: rows.map(toSummary),
    meta: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
}

export async function getEndpoint(endpointId: string): Promise<EndpointDetail> {
  const [row] = await db
    .select()
    .from(projectsEndpoints)
    .where(eq(projectsEndpoints.id, endpointId))
    .limit(1);
  if (!row) {
    throw new AppError('ENDPOINT_NOT_FOUND', 'Endpoint no encontrado', 404);
  }
  return toDetail(row);
}
