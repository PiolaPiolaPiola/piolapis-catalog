import { z } from 'zod';
import { CASINGS, DATE_FORMATS, ID_FORMATS } from '../domain/constants.js';
import { FORMAT_PATTERNS, MESSAGES, identifierField } from '../common/formats.schemas.js';
import { safeTextField } from '../common/security.schemas.js';

const httpStatus = z.number().int().min(100, 'El código HTTP no es válido').max(599, 'El código HTTP no es válido');

const baseStandardsSchema = z.object({
  prefix: z
    .string()
    .trim()
    .max(120, 'El prefijo es muy largo')
    .regex(FORMAT_PATTERNS.prefix, MESSAGES.prefix),
  headers: z
    .array(
      z.object({
        key: z
          .string()
          .trim()
          .min(1, 'El header necesita un nombre')
          .max(60)
          .regex(FORMAT_PATTERNS.headerName, MESSAGES.headerName),
        required: z.boolean(),
        desc: safeTextField(300, 'La descripción del header'),
      })
    )
    .max(30),
  pageParam: identifierField('El parámetro de página', 40),
  sizeParam: identifierField('El parámetro de tamaño', 40),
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
        code: z
          .string()
          .trim()
          .min(1, 'Cada error necesita un código')
          .max(60)
          .regex(FORMAT_PATTERNS.errorCode, MESSAGES.errorCode),
        status: z.number().int().min(400, 'Un error usa 4xx o 5xx').max(599, 'Un error usa 4xx o 5xx'),
        message: safeTextField(300, 'El mensaje del error'),
      })
    )
    .max(50),
});

export const standardsSchema = baseStandardsSchema.refine((value) => value.defaultSize <= value.maxSize, {
  message: 'El tamaño por defecto no puede ser mayor que el máximo',
  path: ['defaultSize'],
});

export type Standards = z.infer<typeof standardsSchema>;
