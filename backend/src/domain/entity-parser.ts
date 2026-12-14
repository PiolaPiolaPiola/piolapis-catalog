import type { EntityField, FieldType, Standards } from '../../../shared/contracts/index.js';
import { AppError } from '../middleware/error-handler.js';
import { canonicalType, ID_FIELD, sampleFor, toCaseName } from './text-utils.js';
import type { EntityData } from './types.js';

type RawField = { name: string; type: FieldType; required: boolean; pk: boolean; fk: string | null; description: string };
type RawEntity = { name: string; table: string; fields: RawField[] };

function field(name: string, type: FieldType, extra: Partial<EntityField> = {}): RawField {
  return {
    name,
    type,
    required: extra.required ?? false,
    pk: extra.pk ?? false,
    fk: extra.fk ?? null,
    description: extra.description ?? '',
  };
}

// Splits by commas that are not inside parentheses (DECIMAL(10,2)).
function splitTop(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function parseDDL(text: string): RawEntity[] {
  const out: RawEntity[] = [];
  const re = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"[]?(\w+)[`"\]]?\s*\(([\s\S]*?)\)\s*;/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const pkColumns: string[] = [];
    const fields: RawField[] = [];
    splitTop(match[2]).forEach((item) => {
      if (/^(PRIMARY\s+KEY|FOREIGN\s+KEY|CONSTRAINT|UNIQUE|KEY|INDEX|CHECK)\b/i.test(item)) {
        const pk = item.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i);
        if (pk) pkColumns.push(...pk[1].split(',').map((c) => c.trim().replace(/[`"[\]]/g, '')));
        return;
      }
      const column = item.match(/^[`"[]?(\w+)[`"\]]?\s+([A-Za-z]+(?:\s*\([^)]*\))?)([\s\S]*)$/);
      if (!column) return;
      const rest = column[3];
      const ref = rest.match(/REFERENCES\s+[`"[]?(\w+)/i);
      fields.push(field(column[1], canonicalType(column[2]), {
        required: /NOT\s+NULL/i.test(rest) || /PRIMARY\s+KEY/i.test(rest),
        pk: /PRIMARY\s+KEY/i.test(rest),
        fk: ref ? ref[1] : null,
      }));
    });
    fields.forEach((f) => {
      if (pkColumns.includes(f.name)) {
        f.pk = true;
        f.required = true;
      }
    });
    out.push({ name: match[1], table: match[1], fields });
  }
  return out;
}

export function parseMermaid(text: string): RawEntity[] {
  const out: RawEntity[] = [];
  let current: RawEntity | null = null;
  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!current) {
      const m = line.match(/^([A-Za-z_]\w*)\s*\{$/);
      if (m) current = { name: m[1], table: m[1], fields: [] };
      return;
    }
    if (line === '}') {
      out.push(current);
      current = null;
      return;
    }
    const a = line.match(/^([A-Za-z_]\w*)\s+([A-Za-z_][\w-]*)(?:\s+(PK|FK|UK)(?:\s*,\s*(PK|FK|UK))?)?(?:\s+"([^"]*)")?$/);
    if (!a) return;
    const keys = [a[3], a[4]];
    current.fields.push(field(a[2], canonicalType(a[1]), {
      pk: keys.includes('PK'),
      required: keys.includes('PK'),
      fk: keys.includes('FK') ? 'sin referencia' : null,
      description: a[5] || '',
    }));
  });
  return out;
}

export function parseDBML(text: string): RawEntity[] {
  const out: RawEntity[] = [];
  let current: RawEntity | null = null;
  text.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!current) {
      const m = line.match(/^Table\s+([A-Za-z_]\w*)\s*(?:as\s+\w+\s*)?\{$/i);
      if (m) current = { name: m[1], table: m[1], fields: [] };
      return;
    }
    if (line === '}') {
      out.push(current);
      current = null;
      return;
    }
    const c = line.match(/^([A-Za-z_]\w*)\s+([A-Za-z_]\w*(?:\([^)]*\))?)\s*(?:\[(.*)\])?$/);
    if (!c) return;
    const attrs = c[3] || '';
    const note = attrs.match(/note:\s*'([^']*)'/i);
    const ref = attrs.match(/ref:\s*[<>-]+\s*(\w+)\./i);
    const isPk = /\bpk\b|primary key/i.test(attrs);
    current.fields.push(field(c[1], canonicalType(c[2]), {
      required: isPk || /not null/i.test(attrs),
      pk: isPk,
      fk: ref ? ref[1] : null,
      description: note ? note[1] : '',
    }));
  });
  return out;
}

// Applies the active standards to one extracted entity and logs every change.
function normalizeEntity(raw: RawEntity, std: Standards, log: string[], kind: 'ddl' | 'mermaid' | 'dbml'): EntityData {
  const fields: EntityField[] = raw.fields.map((f) => {
    const name = toCaseName(f.name, std.casing);
    let type: FieldType = f.type;
    if (ID_FIELD.test(f.name)) {
      if (std.idFormat === 'UUID' && type === 'integer') type = 'uuid';
      if (std.idFormat === 'Entero' && type === 'uuid') type = 'integer';
    }
    if (type === 'date-time' && std.dateFormat === 'Unix ms') type = 'unix-ms';
    const description = std.requireDescriptions && !f.description ? `Campo ${name} de ${raw.name}` : f.description;
    const example = std.requireExamples ? sampleFor(type) : '';
    if (name !== f.name) log.push(`${raw.name}.${f.name} → ${name} (${std.casing})`);
    if (type !== f.type) log.push(`${raw.name}.${name}: ${f.type} → ${type} (estándar)`);
    if (description !== f.description) log.push(`${raw.name}.${name}: descripción agregada`);
    if (example !== '') log.push(`${raw.name}.${name}: ejemplo agregado`);
    return { name, type, required: f.required, pk: f.pk, fk: f.fk, description, example: example as EntityField['example'] };
  });
  // Lowercase tables (payments) become singular Pascal entities (Payment).
  const name = raw.name === raw.name.toLowerCase()
    ? (() => {
      const singular = raw.name.replace(/s$/, '');
      return singular.charAt(0).toUpperCase() + singular.slice(1);
    })()
    : raw.name;
  return { name, table: raw.table, source: kind, fields };
}

export function extractEntities(
  kind: 'ddl' | 'mermaid' | 'dbml',
  text: string,
  std: Standards
): { entities: EntityData[]; log: string[] } {
  const parsers = { ddl: parseDDL, mermaid: parseMermaid, dbml: parseDBML };
  const raw = parsers[kind](text);
  if (!raw.length) {
    throw new AppError(
      'NO_ENTITIES_FOUND',
      'No encontramos tablas o entidades. Revisa que el formato coincida con la opción elegida.',
      422
    );
  }
  const log: string[] = [];
  const entities = raw.map((r) => normalizeEntity(r, std, log, kind));
  return { entities, log };
}
