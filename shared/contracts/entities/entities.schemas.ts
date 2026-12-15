import { z } from 'zod';
import { ENTITY_KINDS, FIELD_TYPES } from '../domain/constants.js';
import { identifierField } from '../common/formats.schemas.js';
import { FORBIDDEN_SQL, hasDangerousContent } from '../common/security.schemas.js';

export const entityFieldSchema = z.object({
  name: z.string().min(1),
  type: z.enum(FIELD_TYPES),
  required: z.boolean(),
  pk: z.boolean(),
  fk: z.string().nullable(),
  description: z.string(),
  example: z.union([z.string(), z.number(), z.boolean()]),
});

export const entitySchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  table: z.string(),
  source: z.enum(['ddl', 'mermaid', 'dbml', 'manual']),
  fields: z.array(entityFieldSchema),
});

export const importEntitiesSchema = z
  .object({
    kind: z.enum(ENTITY_KINDS),
    text: z.string().trim().min(1, 'Pega un modelo antes de extraer').max(500_000),
  })
  .superRefine((input, ctx) => {
    if (hasDangerousContent(input.text)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['text'], message: 'El modelo contiene HTML o scripts, que no se permiten.' });
    }
    // Comments can mention DROP or DELETE without running anything; only real statements count.
    const statements = input.text.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    if (input.kind === 'ddl' && FORBIDDEN_SQL.test(statements)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['text'],
        message: 'El DDL contiene sentencias que modifican datos (DROP, DELETE, UPDATE, INSERT o similares). Pega solo CREATE TABLE.',
      });
    }
  });

export const createEntitySchema = z.object({
  name: identifierField('El nombre de la entidad', 80),
});

export const addEntityFieldSchema = z.object({
  name: identifierField('El nombre del campo', 80),
  type: z.enum(FIELD_TYPES),
});

export const entityIdParamSchema = z.object({
  entityId: z.string().uuid('El identificador no es válido'),
});

export const entityFieldParamSchema = z.object({
  entityId: z.string().uuid('El identificador no es válido'),
  fieldName: z.string().min(1).max(80),
});

export const importResultSchema = z.object({
  entities: z.array(entitySchema),
  log: z.array(z.string()),
  extracted: z.number().int().min(0),
});

export type Entity = z.infer<typeof entitySchema>;
export type EntityField = z.infer<typeof entityFieldSchema>;
export type ImportEntitiesInput = z.infer<typeof importEntitiesSchema>;
