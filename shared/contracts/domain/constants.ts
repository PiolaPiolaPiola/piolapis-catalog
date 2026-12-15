// Vocabulary shared by the backend rules and the frontend pickers.
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

export const FIELD_TYPES = [
  'uuid', 'string', 'integer', 'decimal', 'boolean', 'date-time', 'unix-ms', 'object',
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const CASINGS = ['camelCase', 'snake_case'] as const;
export type Casing = (typeof CASINGS)[number];

export const DATE_FORMATS = ['ISO-8601', 'Unix ms'] as const;
export const ID_FORMATS = ['UUID', 'Entero'] as const;
export const STATUS_CODES = [200, 201, 202, 204] as const;

export const ENTITY_KINDS = ['ddl', 'mermaid', 'dbml'] as const;
export type EntityKind = (typeof ENTITY_KINDS)[number];

// Business error catalog offered by the Estándares screen (picklist for the error table).
export const ERROR_CATALOG = [
  { code: 'VALIDATION_ERROR', status: 400, message: 'Revisa los campos marcados.' },
  { code: 'UNAUTHORIZED', status: 401, message: 'Tu sesión no es válida o expiró.' },
  { code: 'PAYMENT_DECLINED', status: 402, message: 'El pago fue rechazado por el emisor.' },
  { code: 'FORBIDDEN', status: 403, message: 'No tienes permiso para esta operación.' },
  { code: 'NOT_FOUND', status: 404, message: 'El recurso solicitado no existe.' },
  { code: 'CONFLICT', status: 409, message: 'El recurso ya existe o cambió.' },
  { code: 'RATE_LIMITED', status: 429, message: 'Demasiadas solicitudes. Intenta más tarde.' },
  { code: 'INTERNAL_ERROR', status: 500, message: 'Ocurrió un error inesperado. Intenta de nuevo.' },
] as const;
