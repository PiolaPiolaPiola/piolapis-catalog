import { z } from 'zod';
import { CASINGS, FIELD_TYPES, HTTP_METHODS } from '../domain/constants.js';
import { identifierField, optionalIdentifierField, routePathField } from '../common/formats.schemas.js';
import { safeTextField } from '../common/security.schemas.js';

export const fieldTypeSchema = z.enum(FIELD_TYPES);

export const pathParamSchema = z.object({
  name: identifierField('El path param', 80),
  type: fieldTypeSchema,
  required: z.boolean(),
});

export const queryParamSchema = z.object({
  name: identifierField('El query param', 80),
  type: fieldTypeSchema,
  required: z.boolean(),
  example: z.union([z.string(), z.number(), z.boolean()]).optional(),
});

// Normalized endpoint: the only shape the audit, patches and exports understand.
export const endpointSchema = z.object({
  id: z.string().uuid(),
  method: z.enum(HTTP_METHODS),
  path: z.string(),
  summary: z.string(),
  headers: z.array(z.string()),
  status: z.number().int(),
  envelope: z.array(z.string()),
  errorCodes: z.array(z.string()),
  nestedCreate: z.boolean(),
  casing: z.enum(CASINGS),
  body: z.unknown().nullable(),
  response: z.unknown().nullable(),
  pathParams: z.array(pathParamSchema),
  queryParams: z.array(queryParamSchema),
});

// What the "Nuevo endpoint" and Data-First forms send. The path is relative to the API prefix.
export const endpointDraftSchema = z.object({
  method: z.enum(HTTP_METHODS),
  path: routePathField(300),
  summary: safeTextField(200, 'El resumen'),
  status: z.number().int().min(100).max(599),
  reqEntity: optionalIdentifierField(120),
  reqFields: z.array(identifierField('El campo', 80)).max(200),
  resEntity: optionalIdentifierField(120),
  resFields: z.array(identifierField('El campo', 80)).max(200),
  pathParams: z.array(pathParamSchema).max(20),
  queryParams: z.array(queryParamSchema).max(50),
});

export const previewEndpointSchema = z.object({
  draft: endpointDraftSchema,
  format: z.enum(['openapi', 'postman', 'guide']),
});

export type Endpoint = z.infer<typeof endpointSchema>;
export type EndpointDraft = z.infer<typeof endpointDraftSchema>;
export type PathParam = z.infer<typeof pathParamSchema>;
export type QueryParam = z.infer<typeof queryParamSchema>;
