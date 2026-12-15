import { z } from 'zod';
import { endpointDraftSchema, endpointSchema } from '../endpoints/endpoints.schemas.js';
import { HTTP_METHODS } from '../domain/constants.js';
import { FORMAT_PATTERNS, MESSAGES } from '../common/formats.schemas.js';
import { hasDangerousContent, safeTextField } from '../common/security.schemas.js';

// Contract text is OpenAPI JSON or YAML: it may hold "<" in descriptions, so only
// active HTML and scripts are rejected here. The parser cleans the summaries it keeps.
const contractTextField = (max: number, label: string) =>
  z
    .string()
    .max(max, `${label} es muy largo`)
    .refine((value) => !hasDangerousContent(value), `${label} contiene HTML o scripts, que no se permiten`);

export const protocolSchema = z.literal('REST');

// Empty is allowed: Data-First defaults to v1, Contract-First takes the version from info.version.
const versionField = z
  .string()
  .trim()
  .max(20, 'La versión es muy larga')
  .refine((value) => value === '' || FORMAT_PATTERNS.apiVersion.test(value), MESSAGES.apiVersion);

// Contract-First: the OpenAPI text (JSON or YAML) is parsed by the backend.
const contractApiSchema = z.object({
  mode: z.literal('contract'),
  name: safeTextField(120, 'El nombre de la API', 1),
  version: versionField,
  owner: safeTextField(120, 'El responsable'),
  protocol: protocolSchema,
  adr: safeTextField(100_000, 'El ADR'),
  contract: contractTextField(2_000_000, 'El contrato'),
});

// Data-First: endpoints built from the form and the entity dictionary.
const dataApiSchema = z.object({
  mode: z.literal('data'),
  name: safeTextField(120, 'El nombre de la API', 1),
  version: versionField,
  owner: safeTextField(120, 'El responsable'),
  protocol: protocolSchema,
  // Optional: empty means the API is served at the prefix root. The slash may be omitted ("payments").
  basePath: z
    .string()
    .trim()
    .max(120, 'La ruta base es muy larga')
    .refine((value) => value === '' || FORMAT_PATTERNS.routePath.test(value.startsWith('/') ? value : `/${value}`), MESSAGES.routePath),
  adr: safeTextField(100_000, 'El ADR'),
  endpoints: z.array(endpointDraftSchema).max(200),
});

export const createApiSchema = z.discriminatedUnion('mode', [contractApiSchema, dataApiSchema]);

export const apiSummarySchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  owner: z.string(),
  endpointCount: z.number().int(),
  score: z.number().int().min(0).max(100),
  complianceOk: z.boolean(),
});

export const apiSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  owner: z.string(),
  protocol: protocolSchema,
  basePath: z.string(),
  adr: z.array(z.string()),
  endpoints: z.array(endpointSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// Only the API's own data is editable; version and base path are fixed.
export const updateApiSchema = z
  .object({
    name: safeTextField(120, 'El nombre de la API', 1).optional(),
    owner: safeTextField(120, 'El responsable').optional(),
    adr: safeTextField(100_000, 'El ADR').optional(),
  })
  .refine((value) => Object.values(value).some((v) => v !== undefined), 'No hay cambios que guardar');

export const endpointParamSchema = z.object({
  apiId: z.string().uuid('El identificador no es válido'),
  endpointId: z.string().uuid('El identificador no es válido'),
});

export const apiIdParamSchema = z.object({
  apiId: z.string().uuid('El identificador no es válido'),
});

export const projectIdParamSchema = z.object({
  projectId: z.string().uuid('El identificador no es válido'),
});

export const endpointMethodSchema = z.enum(HTTP_METHODS);

export type CreateApiInput = z.infer<typeof createApiSchema>;
export type UpdateApiInput = z.infer<typeof updateApiSchema>;
export type ApiSummary = z.infer<typeof apiSummarySchema>;
export type Api = z.infer<typeof apiSchema>;
