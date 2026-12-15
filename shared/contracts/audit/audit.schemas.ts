import { z } from 'zod';
import { FIELD_TYPES } from '../domain/constants.js';

export const auditPatchSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('addHeader'), key: z.string() }),
  z.object({ type: z.literal('setEnvelope'), keys: z.array(z.string()) }),
  z.object({ type: z.literal('setStatus'), status: z.number().int() }),
  z.object({ type: z.literal('setErrorCodes'), codes: z.array(z.string()) }),
  z.object({ type: z.literal('flatten'), path: z.string() }),
  z.object({ type: z.literal('setPrefix'), path: z.string() }),
  z.object({ type: z.literal('setCasing'), casing: z.enum(['camelCase', 'snake_case']) }),
  z.object({
    type: z.literal('addQueryParams'),
    params: z.array(z.object({
      name: z.string(),
      type: z.enum(FIELD_TYPES),
      required: z.boolean(),
      example: z.union([z.string(), z.number(), z.boolean()]).optional(),
    })),
  }),
  z.object({ type: z.literal('addEntityField'), entity: z.string(), field: z.string(), to: z.enum(FIELD_TYPES) }),
  z.object({
    type: z.literal('alignEntity'),
    entity: z.string(),
    field: z.string(),
    rename: z.string().optional(),
    to: z.enum(FIELD_TYPES).optional(),
  }),
]);

export const auditFindingSchema = z.object({
  id: z.string(),
  rule: z.string(),
  severity: z.enum(['error', 'warning']),
  weight: z.number().int(),
  epIndex: z.number().int(),
  title: z.string(),
  location: z.string(),
  adr: z.boolean(),
  adrLine: z.number().int().nullable(),
  adrRef: z.string(),
  detail: z.string(),
  fixLabel: z.string(),
  fixCode: z.string(),
  patch: auditPatchSchema,
});

export const badgeSchema = z.object({
  key: z.enum(['first', 'clean', 'adr', 'dict', 'perfect']),
  label: z.string(),
  ok: z.boolean(),
});

export const auditResultSchema = z.object({
  apiId: z.string().uuid(),
  score: z.number().int().min(0).max(100),
  standardsScore: z.number().int().min(0).max(100),
  adrScore: z.number().int().min(0).max(100),
  level: z.number().int().min(0).max(3),
  complianceOk: z.boolean(),
  endpointStates: z.array(z.enum(['pass', 'warning', 'error'])),
  findings: z.array(auditFindingSchema),
  badges: z.array(badgeSchema),
});

export const applyFindingResultSchema = z.object({
  target: z.enum(['contract', 'entities']),
  before: z.number().int(),
  after: z.number().int(),
});

export type AuditPatch = z.infer<typeof auditPatchSchema>;
export type AuditFinding = z.infer<typeof auditFindingSchema>;
export type AuditResult = z.infer<typeof auditResultSchema>;
export type ApplyFindingResult = z.infer<typeof applyFindingResultSchema>;

export const aiSuggestionSchema = z.object({
  findingId: z.string(),
  explanation: z.string(),
  fix: z.string(),
});

export const aiAuditResultSchema = z.object({
  model: z.string(),
  remainingToday: z.number().int().min(0),
  suggestions: z.array(aiSuggestionSchema),
});

export type AiSuggestion = z.infer<typeof aiSuggestionSchema>;
export type AiAuditResult = z.infer<typeof aiAuditResultSchema>;

export const findingParamSchema = z.object({
  apiId: z.string().uuid(),
  findingId: z.string().min(1).max(200),
});

export type FindingParam = z.infer<typeof findingParamSchema>;
