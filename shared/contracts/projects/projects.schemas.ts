import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(120, 'El nombre es muy largo'),
  description: z.string().trim().max(500, 'La descripción es muy larga').optional(),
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
