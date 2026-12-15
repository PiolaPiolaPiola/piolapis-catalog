import { asc, eq, sql } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { entities, projects, projectsApis } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type { CreateProjectInput, PaginationMeta, Project } from '../../../shared/contracts/index.js';

type ProjectRow = typeof projects.$inferSelect;

// Qualified table names: unqualified columns inside the subquery would bind to the inner table.
const apiCountSql = sql<number>`(select count(*)::int from projects_apis as pa where pa.project_id = projects.id)`;

function toProject(row: ProjectRow, apiCount: number): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    apiCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const [row] = await db
    .insert(projects)
    .values({ name: input.name, description: input.description ?? null })
    .returning();
  return toProject(row, 0);
}

export async function listProjects(
  page: number,
  pageSize: number
): Promise<{ data: Project[]; meta: PaginationMeta }> {
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(projects);
  const rows = await db
    .select({ project: projects, apiCount: apiCountSql })
    .from(projects)
    .orderBy(asc(projects.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return {
    data: rows.map((r) => toProject(r.project, Number(r.apiCount))),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getProject(id: string): Promise<Project> {
  const [row] = await db
    .select({ project: projects, apiCount: apiCountSql })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  if (!row) {
    throw new AppError('PROJECT_NOT_FOUND', 'Proyecto no encontrado', 404);
  }
  return toProject(row.project, Number(row.apiCount));
}

export async function deleteProject(id: string): Promise<void> {
  // A project with APIs or entities cannot be deleted: children must go first.
  const [apiCount] = await db.select({ n: sql<number>`count(*)::int` }).from(projectsApis).where(eq(projectsApis.projectId, id));
  if (apiCount && apiCount.n > 0) {
    throw new AppError('PROJECT_HAS_APIS', 'Primero elimina sus APIs. El proyecto no se puede borrar mientras tenga alguna.', 409);
  }
  const [entityCount] = await db.select({ n: sql<number>`count(*)::int` }).from(entities).where(eq(entities.projectId, id));
  if (entityCount && entityCount.n > 0) {
    throw new AppError('PROJECT_HAS_ENTITIES', 'Primero elimina sus entidades. El proyecto no se puede borrar mientras tenga alguna.', 409);
  }
  const deleted = await db.delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
  if (deleted.length === 0) {
    throw new AppError('PROJECT_NOT_FOUND', 'Proyecto no encontrado', 404);
  }
}
