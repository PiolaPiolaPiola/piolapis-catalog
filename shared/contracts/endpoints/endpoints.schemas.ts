import { z } from 'zod';

export const endpointListQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const endpointSummarySchema = z.object({
  id: z.string().uuid(),
  apiId: z.string().uuid(),
  method: z.string(),
  path: z.string(),
  summary: z.string().nullable(),
  parameterCount: z.number().int(),
  hasRequestBody: z.boolean(),
});

export const endpointDetailSchema = endpointSummarySchema.extend({
  description: z.string().nullable(),
  parameters: z.array(z.unknown()),
  requestBody: z.unknown().nullable(),
  responses: z.record(z.string(), z.unknown()),
});

export type EndpointListQuery = z.infer<typeof endpointListQuerySchema>;
export type EndpointSummary = z.infer<typeof endpointSummarySchema>;
export type EndpointDetail = z.infer<typeof endpointDetailSchema>;

export const endpointIdParamSchema = z.object({
  endpointId: z.string().uuid('El identificador no es válido'),
});
