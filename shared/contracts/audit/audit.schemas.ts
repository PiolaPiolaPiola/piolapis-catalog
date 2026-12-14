import { z } from 'zod';

export const auditFindingSchema = z.object({
  id: z.string(),
  rule: z.string(),
  severity: z.enum(['error', 'warning']),
  weight: z.number().int(),
  method: z.string(),
  path: z.string(),
  title: z.string(),
  detail: z.string(),
});

export const auditResultSchema = z.object({
  apiId: z.string().uuid(),
  score: z.number().int().min(0).max(100),
  findings: z.array(auditFindingSchema),
});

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

export type AuditFinding = z.infer<typeof auditFindingSchema>;
export type AuditResult = z.infer<typeof auditResultSchema>;
export type AiSuggestion = z.infer<typeof aiSuggestionSchema>;
export type AiAuditResult = z.infer<typeof aiAuditResultSchema>;
