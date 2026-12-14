import { z } from 'zod';

export const uuidParamSchema = z.object({
  id: z.string().uuid('El identificador no es válido'),
});

export type UuidParam = z.infer<typeof uuidParamSchema>;
