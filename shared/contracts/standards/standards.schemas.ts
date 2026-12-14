import { z } from 'zod';
import { CASINGS, DATE_FORMATS, ID_FORMATS } from '../domain/constants.js';

const httpStatus = z.number().int().min(100, 'El código HTTP no es válido').max(599, 'El código HTTP no es válido');

export const standardsSchema = z.object({
  prefix: z.string().trim().max(120, 'El prefijo es muy largo'),
  headers: z
    .array(
      z.object({
        key: z.string().trim().min(1, 'El header necesita un nombre').max(60),
        required: z.boolean(),
        desc: z.string().trim().max(300),
      })
    )
    .max(30),
  pageParam: z.string().trim().min(1, 'Escribe el parámetro de página').max(40),
  sizeParam: z.string().trim().min(1, 'Escribe el parámetro de tamaño').max(40),
  defaultSize: z.number().int().min(1).max(1000),
  maxSize: z.number().int().min(1).max(1000),
  envelope: z.object({
    success: z.boolean(),
    data: z.boolean(),
    meta: z.boolean(),
    errors: z.boolean(),
  }),
  codes: z.object({
    GET: httpStatus,
    POST: httpStatus,
    PUT: httpStatus,
    DELETE: httpStatus,
  }),
  casing: z.enum(CASINGS),
  dateFormat: z.enum(DATE_FORMATS),
  idFormat: z.enum(ID_FORMATS),
  requireDescriptions: z.boolean(),
  requireExamples: z.boolean(),
  errors: z
    .array(
      z.object({
        code: z.string().trim().min(1, 'Cada error necesita un código').max(60),
        status: z.number().int().min(400, 'Un error usa 4xx o 5xx').max(599, 'Un error usa 4xx o 5xx'),
        message: z.string().trim().max(300),
      })
    )
    .max(50),
});

export type Standards = z.infer<typeof standardsSchema>;
