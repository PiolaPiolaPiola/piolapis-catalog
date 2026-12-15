import { desc, eq } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { projectsApis } from '../db/schema/index.js';
import type { EndpointRow } from '../db/schema/index.js';
import type { Workspace } from '../../../shared/contracts/index.js';
import { auditContract } from '../domain/audit.js';
import { toAuditResult } from './audit.service.js';
import {
  contractOf,
  ensureProject,
  loadEndpointRows,
  loadEntities,
  loadStandards,
  toApi,
  toEntityData,
} from './context.js';

// Loads the whole project in a fixed number of queries (standards, entities, APIs, endpoints)
// and audits every API in memory. Replaces one request per API for the frontend.
export async function getWorkspace(projectId: string): Promise<Workspace> {
  await ensureProject(projectId);
  const [standards, entityList, apiRows] = await Promise.all([
    loadStandards(projectId),
    loadEntities(projectId),
    db.select().from(projectsApis).where(eq(projectsApis.projectId, projectId)).orderBy(desc(projectsApis.createdAt)),
  ]);
  const endpointRows = await loadEndpointRows(apiRows.map((row) => row.id));
  const entityData = toEntityData(entityList);

  const endpointsByApi = new Map<string, EndpointRow[]>();
  for (const endpoint of endpointRows) {
    const list = endpointsByApi.get(endpoint.apiId) ?? [];
    list.push(endpoint);
    endpointsByApi.set(endpoint.apiId, list);
  }
  const apis = apiRows.map((row) => toApi(row, endpointsByApi.get(row.id) ?? []));
  const audits = Object.fromEntries(
    apis.map((api) => {
      const contract = auditContract(
        { id: api.id, version: api.version, adr: api.adr, endpoints: contractOf(endpointsByApi.get(api.id) ?? []) },
        standards,
        entityData
      );
      return [api.id, toAuditResult(api.id, contract)];
    })
  );

  return { standards, entities: entityList, apis, audits };
}
