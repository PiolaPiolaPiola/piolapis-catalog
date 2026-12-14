import type { Casing, FieldType } from '../../../shared/contracts/index.js';

export const ID_FIELD = /(^id$|Id$|_id$)/;

const TYPE_SAMPLES: Partial<Record<FieldType, string | number | boolean | Record<string, never>>> = {
  uuid: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90',
  string: 'texto',
  integer: 1,
  decimal: 10.5,
  boolean: true,
  'date-time': '2026-11-10T20:00:00Z',
  'unix-ms': 1762804800000,
  object: {},
};

export function sampleFor(type: FieldType | string): string | number | boolean | Record<string, never> {
  return TYPE_SAMPLES[type as FieldType] ?? 'texto';
}

// Example value used in request URLs and OpenAPI examples (differs from the body samples on purpose).
export function sampleValue(type: string): string | number | boolean {
  const samples: Record<string, string | number | boolean> = {
    uuid: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90',
    integer: 1,
    decimal: 10.5,
    boolean: true,
    'date-time': '2026-11-10T20:00:00Z',
  };
  return samples[type] ?? 'valor';
}

// Families compare contract types with model types: 'uuid' and 'string' are both text.
export function typeFamily(type: string): string {
  if (['uuid', 'string', 'date-time'].includes(type)) return 'text';
  if (['integer', 'decimal', 'unix-ms'].includes(type)) return 'number';
  return type;
}

export function inferType(value: unknown): FieldType {
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'decimal';
  if (typeof value === 'boolean') return 'boolean';
  if (value && typeof value === 'object') return 'object';
  const text = String(value);
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(text)) return 'uuid';
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return 'date-time';
  return 'string';
}

// SQL, Mermaid and DBML types → canonical dictionary types.
export function canonicalType(raw: string): FieldType {
  const t = raw.toLowerCase().replace(/\(.*$/, '');
  if (/uuid|uniqueidentifier/.test(t)) return 'uuid';
  if (/bool/.test(t)) return 'boolean';
  if (/^((tiny|small|big|medium)?int(eger)?\d*|(big)?serial)$/.test(t)) return 'integer';
  if (/dec|numeric|float|double|real|money/.test(t)) return 'decimal';
  if (/timestamp|datetime|time|^date$/.test(t)) return 'date-time';
  if (/json|object/.test(t)) return 'object';
  return 'string';
}

// Converts a field name to the active naming convention.
export function toCaseName(name: string, casing: Casing): string {
  if (casing === 'snake_case') {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/-/g, '_').toLowerCase();
  }
  return name
    .replace(/[_-]([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase())
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

// Converts the keys of an example body to the given convention.
export function toCasing(body: unknown, casing: Casing): unknown {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return body;
  const out: Record<string, unknown> = {};
  Object.entries(body as Record<string, unknown>).forEach(([key, value]) => {
    const next = casing === 'snake_case'
      ? key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`)
      : key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    out[next] = value;
  });
  return out;
}
