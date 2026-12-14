import { z } from 'zod';

export const standardsSchema = z.object({
  routePrefix: z
    .string()
    .regex(/^\/[a-z0-9/-]*$/, 'El prefijo debe empezar con / y usar solo minúsculas, números o guiones.')
    .max(64),
  requiredHeaders: z.array(z.string().min(1).max(64)).max(20),
  envelopeKeys: z.array(z.string().min(1).max(32)).max(10),
  statusCodes: z.object({
    GET: z.number().int().min(100).max(599),
    POST: z.number().int().min(100).max(599),
    PUT: z.number().int().min(100).max(599),
    PATCH: z.number().int().min(100).max(599),
    DELETE: z.number().int().min(100).max(599),
  }),
  requireErrorDocs: z.boolean(),
});

export type Standards = z.infer<typeof standardsSchema>;

export const DEFAULT_STANDARDS: Standards = {
  routePrefix: '/v1',
  requiredHeaders: ['Authorization'],
  envelopeKeys: ['data'],
  statusCodes: { GET: 200, POST: 201, PUT: 200, PATCH: 200, DELETE: 204 },
  requireErrorDocs: true,
};
