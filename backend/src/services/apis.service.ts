import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { projects, projectsApis, projectsEndpoints } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import { parseOpenApiDocument } from '../utils/openapi-parser.js';
import type { Api, PaginationMeta, RegisterApiInput } from '../../../shared/contracts/index.js';

type ApiRow = typeof projectsApis.$inferSelect;

// Qualified table names: unqualified columns inside the subquery would bind to the inner table.
const endpointCountSql = sql<number>`(select count(*)::int from projects_endpoints as pe where pe.api_id = projects_apis.id)`;

function toApi(row: ApiRow, endpointCount: number): Api {
  return {
    id: row.id,
    projectId: row.projectId,
    name: row.name,
    version: row.version,
    owner: row.owner,
    basePath: row.basePath,
    endpointCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function assertProjectExists(projectId: string): Promise<void> {
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!project) {
    throw new AppError('PROJECT_NOT_FOUND', 'Proyecto no encontrado', 404);
  }
}

export async function registerApi(projectId: string, input: RegisterApiInput): Promise<Api> {
  await assertProjectExists(projectId);
  const parsed = parseOpenApiDocument(input.content);

  const duplicate = await db
    .select({ id: projectsApis.id })
    .from(projectsApis)
    .where(
      and(
        eq(projectsApis.projectId, projectId),
        eq(projectsApis.name, parsed.name),
        eq(projectsApis.version, parsed.version)
      )
    )
    .limit(1);
  if (duplicate.length > 0) {
    throw new AppError('DUPLICATE_API', 'Ya existe una API con ese nombre y versión en el proyecto', 409);
  }

  try {
    return await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(projectsApis)
        .values({
          projectId,
          name: parsed.name,
          version: parsed.version,
          owner: parsed.owner,
          basePath: parsed.basePath,
          openApiDocument: input.content,
        })
        .returning();

      if (parsed.endpoints.length > 0) {
        await tx.insert(projectsEndpoints).values(
          parsed.endpoints.map((endpoint) => ({
            apiId: row.id,
            method: endpoint.method,
            path: endpoint.path,
            summary: endpoint.summary,
            description: endpoint.description,
            parameters: endpoint.parameters,
            requestBody: endpoint.requestBody,
            responses: endpoint.responses,
          }))
        );
      }

      return toApi(row, parsed.endpoints.length);
    });
  } catch (error) {
    // Two requests can pass the check above at the same time; the unique constraint decides.
    if (typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505') {
      throw new AppError('DUPLICATE_API', 'Ya existe una API con ese nombre y versión en el proyecto', 409);
    }
    throw error;
  }
}

export async function listApis(
  projectId: string,
  page: number,
  pageSize: number
): Promise<{ data: Api[]; meta: PaginationMeta }> {
  await assertProjectExists(projectId);
  const where = eq(projectsApis.projectId, projectId);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(projectsApis)
    .where(where);
  const rows = await db
    .select({ api: projectsApis, endpointCount: endpointCountSql })
    .from(projectsApis)
    .where(where)
    .orderBy(desc(projectsApis.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return {
    data: rows.map((r) => toApi(r.api, Number(r.endpointCount))),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getApi(apiId: string): Promise<Api> {
  const [row] = await db
    .select({ api: projectsApis, endpointCount: endpointCountSql })
    .from(projectsApis)
    .where(eq(projectsApis.id, apiId))
    .limit(1);
  if (!row) {
    throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
  }
  return toApi(row.api, Number(row.endpointCount));
}

export async function deleteApi(apiId: string): Promise<void> {
  const deleted = await db
    .delete(projectsApis)
    .where(eq(projectsApis.id, apiId))
    .returning({ id: projectsApis.id });
  if (deleted.length === 0) {
    throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
  }
}
