import { z } from 'zod';

export const exportQuerySchema = z.object({
  format: z.enum(['postman', 'openapi', 'guide']),
  openapi: z.enum(['yaml', 'json']).default('yaml'),
});

export const exportDocumentSchema = z.object({
  content: z.string(),
  filename: z.string(),
  mime: z.string(),
  label: z.string(),
});

export type ExportQuery = z.infer<typeof exportQuerySchema>;
export type ExportDocument = z.infer<typeof exportDocumentSchema>;
