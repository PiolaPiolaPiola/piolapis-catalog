import { z } from 'zod';
import { standardsSchema } from '../standards/standards.schemas.js';
import { entitySchema } from '../entities/entities.schemas.js';
import { apiSchema } from '../apis/apis.schemas.js';
import { auditResultSchema } from '../audit/audit.schemas.js';

// Everything one project screen needs, returned in a single response.
export const workspaceSchema = z.object({
  standards: standardsSchema,
  entities: z.array(entitySchema),
  apis: z.array(apiSchema),
  audits: z.record(z.string(), auditResultSchema),
});

export type Workspace = z.infer<typeof workspaceSchema>;
