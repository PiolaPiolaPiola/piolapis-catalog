import { z } from 'zod';
import { safeTextField } from '../common/security.schemas.js';

export const createProjectSchema = z.object({
  name: safeTextField(120, 'El nombre', 1),
  description: safeTextField(500, 'La descripción').optional(),
});

export const projectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  apiCount: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type Project = z.infer<typeof projectSchema>;
