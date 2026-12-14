import { eq } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { projectsApis, projectsEndpoints } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import { getStandards } from './standards.service.js';
import type { AuditFinding, AuditResult, Standards } from '../../../shared/contracts/index.js';

// Weights mirror the mockup (RULE_META). Each finding subtracts its weight from 100.
const RULE_WEIGHTS: Record<string, { severity: 'error' | 'warning'; weight: number }> = {
  'STD-URL-01': { severity: 'error', weight: 6 },
  'STD-HDR-02': { severity: 'error', weight: 12 },
  'STD-RES-01': { severity: 'error', weight: 12 },
  'STD-RES-03': { severity: 'error', weight: 12 },
  'STD-RES-04': { severity: 'warning', weight: 2 },
  'STD-ERR-01': { severity: 'warning', weight: 4 },
};

type EndpointRow = typeof projectsEndpoints.$inferSelect;

interface Param {
  name?: string;
  in?: string;
}

function responseCodes(endpoint: EndpointRow): string[] {
  return Object.keys(endpoint.responses ?? {});
}

function jsonSchemaProperties(response: unknown): string[] | null {
  if (typeof response !== 'object' || response === null) return null;
  const content = (response as { content?: Record<string, { schema?: { properties?: object } }> }).content;
  const schema = content?.['application/json']?.schema;
  if (!schema?.properties) return null;
  return Object.keys(schema.properties);
}

function finding(
  endpoint: EndpointRow,
  rule: string,
  suffix: string,
  title: string,
  detail: string
): AuditFinding {
  const meta = RULE_WEIGHTS[rule];
  return {
    id: `${endpoint.id}:${rule}:${suffix}`,
    rule,
    severity: meta.severity,
    weight: meta.weight,
    method: endpoint.method,
    path: endpoint.path,
    title,
    detail,
  };
}

function auditEndpoint(endpoint: EndpointRow, std: Standards): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const params = (endpoint.parameters ?? []) as Param[];
  const codes = responseCodes(endpoint);

  // STD-URL-01: the route must start with the standard prefix.
  if (std.routePrefix !== '/' && !endpoint.path.startsWith(std.routePrefix)) {
    findings.push(
      finding(endpoint, 'STD-URL-01', 'prefix', `Ruta sin prefijo ${std.routePrefix}`, `La ruta ${endpoint.path} no empieza con el prefijo del estándar.`)
    );
  }

  // STD-HDR-02: every required header must be declared.
  for (const header of std.requiredHeaders) {
    const declared = params.some((p) => p.in === 'header' && p.name?.toLowerCase() === header.toLowerCase());
    if (!declared) {
      findings.push(
        finding(endpoint, 'STD-HDR-02', header, `Falta el header ${header}`, `La petición no declara el header obligatorio ${header}.`)
      );
    }
  }

  // STD-RES-01: the first 2xx response (except 204) must declare the envelope keys.
  const successCode = codes.find((c) => c.startsWith('2') && c !== '204');
  if (successCode && std.envelopeKeys.length > 0) {
    const props = jsonSchemaProperties(endpoint.responses[successCode]) ?? [];
    const missing = std.envelopeKeys.filter((k) => !props.includes(k));
    if (missing.length > 0) {
      findings.push(
        finding(endpoint, 'STD-RES-01', 'envelope', 'Respuesta sin sobre estándar', `Faltan las claves del sobre en la respuesta ${successCode}: ${missing.join(', ')}.`)
      );
    }
  }

  // STD-RES-03 / STD-RES-04: the expected status code per method must be documented.
  const expected = std.statusCodes[endpoint.method as keyof Standards['statusCodes']];
  if (expected !== undefined && !codes.includes(String(expected))) {
    const rule = endpoint.method === 'POST' ? 'STD-RES-03' : 'STD-RES-04';
    findings.push(
      finding(endpoint, rule, String(expected), `${endpoint.method} sin código ${expected}`, `El estándar espera el código ${expected} para ${endpoint.method}; no está documentado.`)
    );
  }

  // STD-ERR-01: routes with parameters must document at least one 4xx response.
  if (std.requireErrorDocs && endpoint.path.includes('{') && !codes.some((c) => c.startsWith('4'))) {
    findings.push(
      finding(endpoint, 'STD-ERR-01', 'errors', 'Sin errores 4xx documentados', `La ruta ${endpoint.path} tiene parámetros pero no documenta errores 4xx.`)
    );
  }

  return findings;
}

export function scoreFindings(findings: AuditFinding[]): number {
  const penalty = findings.reduce((sum, f) => sum + f.weight, 0);
  return Math.max(0, 100 - penalty);
}

// Loads an API and its endpoints. Shared by audit, AI audit and export.
export async function loadApi(apiId: string): Promise<{ api: typeof projectsApis.$inferSelect; endpoints: EndpointRow[] }> {
  const [api] = await db.select().from(projectsApis).where(eq(projectsApis.id, apiId)).limit(1);
  if (!api) {
    throw new AppError('API_NOT_FOUND', 'API no encontrada', 404);
  }
  const endpoints = await db.select().from(projectsEndpoints).where(eq(projectsEndpoints.apiId, apiId));
  return { api, endpoints };
}

export async function auditApi(apiId: string): Promise<AuditResult> {
  const [{ endpoints }, std] = await Promise.all([loadApi(apiId), getStandards()]);
  const findings = endpoints.flatMap((endpoint) => auditEndpoint(endpoint, std));
  return { apiId, score: scoreFindings(findings), findings };
}
