import type { Standards } from '../../../shared/contracts/index.js';

// Rules every new project starts with (the mockup's DEFAULT_STANDARDS).
export const DEFAULT_STANDARDS: Standards = {
  prefix: '/api/v1',
  headers: [
    { key: 'Authorization', required: true, desc: 'Token de acceso del servicio de identidad.' },
    { key: 'X-Correlation-ID', required: true, desc: 'Identificador para trazar cada petición.' },
    { key: 'Idempotency-Key', required: false, desc: 'Evita duplicados en operaciones de escritura.' },
  ],
  pageParam: 'page',
  sizeParam: 'pageSize',
  defaultSize: 20,
  maxSize: 100,
  envelope: { success: true, data: true, meta: true, errors: true },
  codes: { GET: 200, POST: 201, PUT: 200, DELETE: 204 },
  casing: 'camelCase',
  dateFormat: 'ISO-8601',
  idFormat: 'UUID',
  requireDescriptions: true,
  requireExamples: false,
  errors: [
    { code: 'PAYMENT_DECLINED', status: 402, message: 'El pago fue rechazado por el emisor.' },
    { code: 'VALIDATION_ERROR', status: 400, message: 'Revisa los campos marcados.' },
    { code: 'NOT_FOUND', status: 404, message: 'El recurso solicitado no existe.' },
    { code: 'INTERNAL_ERROR', status: 500, message: 'Ocurrió un error inesperado. Intenta de nuevo.' },
  ],
};
