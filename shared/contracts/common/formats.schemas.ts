import { z } from 'zod';

// One place for the format rules shared by the backend and the frontend.
export const FORMAT_PATTERNS = {
  // Entity, field, parameter and pagination names: SQL-like identifiers.
  identifier: /^[A-Za-z_][A-Za-z0-9_]*$/,
  // HTTP header names (RFC 7230 token, restricted to letters, digits and hyphen).
  headerName: /^[A-Za-z0-9-]+$/,
  // Error codes such as VALIDATION_ERROR.
  errorCode: /^[A-Z][A-Z0-9_]*$/,
  // Versions such as v1, 1.2, v1.2.3 or 2.0.0-beta.
  apiVersion: /^v?\d+(\.\d+){0,2}([-.][A-Za-z0-9]+)?$/,
  // Route paths: start with "/", URL-safe characters and {param} placeholders.
  routePath: /^\/[A-Za-z0-9\-._~/{}]*$/,
  // Standards prefix: empty or a route path.
  prefix: /^(\/[A-Za-z0-9\-._~/]*)?$/,
} as const;

export const MESSAGES = {
  identifier: 'Usa solo letras, números y guion bajo, y no empieces con número.',
  headerName: 'El header solo puede tener letras, números y guion.',
  errorCode: 'El código usa mayúsculas, números y guion bajo, y empieza con letra (ej. NOT_FOUND).',
  apiVersion: 'La versión tiene que ser algo como v1, 1.2 o 2.0.0.',
  routePath: 'La ruta debe empezar con / y solo usar letras, números, - . _ ~ / y {parámetros}.',
  prefix: 'El prefijo debe estar vacío o empezar con / y usar caracteres de URL.',
} as const;

// Required identifier with a length limit.
export function identifierField(label: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} es obligatorio`)
    .max(max, `${label} es muy largo`)
    .regex(FORMAT_PATTERNS.identifier, MESSAGES.identifier);
}

// Identifier that may be left empty (for example, an endpoint without a request entity).
export function optionalIdentifierField(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .refine((value) => value === '' || FORMAT_PATTERNS.identifier.test(value), MESSAGES.identifier);
}

export function routePathField(max: number) {
  return z.string().trim().min(1, 'La ruta es obligatoria').max(max, 'La ruta es muy larga').regex(FORMAT_PATTERNS.routePath, MESSAGES.routePath);
}
