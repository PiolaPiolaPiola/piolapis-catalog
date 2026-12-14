import { eq } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { entities, projectsApis, projectsEndpoints } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type { ApplyFindingResult, AuditResult } from '../../../shared/contracts/index.js';
import { auditContract, type AuditComputation } from '../domain/audit.js';
import { applyContractPatch, applyEntityPatch, isEntityPatch } from '../domain/patches.js';
import type { EndpointData, EntityWithId } from '../domain/types.js';
import { contractOf, loadApi, loadEntities, loadStandards, toEntityData } from './context.js';
import type { Standards } from '../../../shared/contracts/index.js';

interface AuditContext {
  apiId: string;
  projectId: string;
  apiName: string;
  apiVersion: string;
  adr: string[];
  endpointRows: Awaited<ReturnType<typeof loadApi>>['endpoints'];
  endpoints: EndpointData[];
  std: Standards;
  entities: EntityWithId[];
}

async function buildContext(apiId: string): Promise<AuditContext> {
  const { row, endpoints } = await loadApi(apiId);
  const std = await loadStandards(row.projectId);
  const entityList = toEntityData(await loadEntities(row.projectId));
  return {
    apiId,
    projectId: row.projectId,
    apiName: row.name,
    apiVersion: row.version,
    adr: row.adr,
    endpointRows: endpoints,
    endpoints: contractOf(endpoints),
    std,
    entities: entityList,
  };
}

function evaluate(ctx: AuditContext, endpoints: EndpointData[], entityList: EntityWithId[]): AuditComputation {
  return auditContract({ id: ctx.apiId, version: ctx.apiVersion, adr: ctx.adr, endpoints }, ctx.std, entityList);
}

export async function getAudit(apiId: string): Promise<AuditResult> {
  const ctx = await buildContext(apiId);
  return toAuditResult(apiId, evaluate(ctx, ctx.endpoints, ctx.entities));
}

// Maps a computation to the public shape; shared by single and workspace audits.
export function toAuditResult(apiId: string, audit: AuditComputation): AuditResult {
  return {
    apiId,
    score: audit.score,
    standardsScore: audit.standardsScore,
    adrScore: audit.adrScore,
    level: audit.level,
    complianceOk: audit.complianceOk,
    endpointStates: audit.endpointStates,
    findings: audit.findings,
    badges: audit.badges,
  };
}

function conflict(error: unknown, message: string): never {
  if (typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505') {
    throw new AppError('DUPLICATE', message, 409);
  }
  throw error;
}

// Applies one suggested fix: dictionary patches change entities, contract patches change endpoints.
export async function applyFinding(apiId: string, findingId: string): Promise<ApplyFindingResult> {
  const ctx = await buildContext(apiId);
  const current = evaluate(ctx, ctx.endpoints, ctx.entities);
  const finding = current.findings.find((f) => f.id === findingId);
  if (!finding) {
    throw new AppError('FINDING_NOT_FOUND', 'Esa sugerencia ya no está vigente. Vuelve a auditar la API.', 404);
  }
  const before = current.score;

  if (isEntityPatch(finding.patch)) {
    const nextEntities = applyEntityPatch(ctx.entities, finding.patch);
    await db.transaction(async (tx) => {
      for (let i = 0; i < nextEntities.length; i++) {
        const next = nextEntities[i];
        const prev = ctx.entities[i];
        if (JSON.stringify(next) === JSON.stringify(prev)) continue;
        await tx
          .update(entities)
          .set({ name: next.name, fields: next.fields, updatedAt: new Date() })
          .where(eq(entities.id, prev.id));
      }
    }).catch((error: unknown) => conflict(error, 'Ya existe una entidad con ese nombre.'));
    const after = evaluate(ctx, ctx.endpoints, toEntityData(await loadEntities(ctx.projectId))).score;
    return { target: 'entities', before, after };
  }

  const nextEndpoints = applyContractPatch(ctx.endpoints, finding.epIndex, finding.patch);
  await db.transaction(async (tx) => {
    for (let i = 0; i < nextEndpoints.length; i++) {
      const next = nextEndpoints[i];
      const prev = ctx.endpointRows[i];
      if (JSON.stringify(next) === JSON.stringify(prev.contract)) continue;
      await tx
        .update(projectsEndpoints)
        .set({ method: next.method, path: next.path, summary: next.summary, contract: next, updatedAt: new Date() })
        .where(eq(projectsEndpoints.id, prev.id));
    }
    await tx.update(projectsApis).set({ updatedAt: new Date() }).where(eq(projectsApis.id, apiId));
  }).catch((error: unknown) => conflict(error, `Ya existe ${finding.location} en ${ctx.apiName}.`));

  const after = evaluate(ctx, nextEndpoints, ctx.entities).score;
  return { target: 'contract', before, after };
}
