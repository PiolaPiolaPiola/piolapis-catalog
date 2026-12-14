import { z } from 'zod';

// The raw OpenAPI document (JSON or YAML) is sent as text and parsed by the backend.
export const registerApiSchema = z.object({
  content: z
    .string()
    .min(1, 'El documento OpenAPI es obligatorio')
    .max(2_000_000, 'El documento es demasiado grande'),
});

export const apiSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  owner: z.string().nullable(),
  basePath: z.string(),
  endpointCount: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type RegisterApiInput = z.infer<typeof registerApiSchema>;
export type Api = z.infer<typeof apiSchema>;

export const projectIdParamSchema = z.object({
  projectId: z.string().uuid('El identificador no es válido'),
});

export const apiIdParamSchema = z.object({
  apiId: z.string().uuid('El identificador no es válido'),
});
