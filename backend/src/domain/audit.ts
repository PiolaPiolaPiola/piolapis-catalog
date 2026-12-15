import type { AuditFinding, AuditPatch, Standards } from '../../../shared/contracts/index.js';
import { apiRoot } from '../../../shared/contracts/index.js';
import { ADR_KEYWORDS, RULE_META, scoreLevel } from './rules.js';
import { inferType, toCasing, typeFamily } from './text-utils.js';
import type { EndpointData, EntityData } from './types.js';

export interface AuditInput {
  id: string;
  version: string;
  adr: string[];
  endpoints: EndpointData[];
}

export interface AuditComputation {
  findings: AuditFinding[];
  standardsScore: number;
  adrScore: number;
  score: number;
  level: number;
  complianceOk: boolean;
  endpointStates: Array<'pass' | 'warning' | 'error'>;
  badges: Array<{ key: 'first' | 'clean' | 'adr' | 'dict' | 'perfect'; label: string; ok: boolean }>;
}

// Full evaluation of one contract against the project's standards and entity dictionary.
export function auditContract(api: AuditInput, std: Standards, entities: EntityData[] = []): AuditComputation {
  const findings: AuditFinding[] = [];
  const expectedBase = apiRoot(std.prefix, api.version);

  const add = (
    rule: string,
    index: number,
    endpoint: EndpointData,
    title: string,
    fix: { patch: AuditPatch; fixLabel: string; fixCode: string; detail: string }
  ) => {
    const meta = RULE_META[rule];
    findings.push({
      // The sequence number keeps two findings of the same rule on one endpoint apart.
      // The audit is deterministic, so the same finding gets the same ID on every read.
      id: `${api.id}:${rule}:${index}:${findings.length}`,
      rule,
      severity: meta.severity,
      weight: meta.weight,
      epIndex: index,
      title,
      location: `${endpoint.method} ${endpoint.path}`,
      adr: meta.adr,
      adrLine: null,
      adrRef: '',
      ...fix,
    });
  };

  api.endpoints.forEach((e, index) => {
    // Required headers
    std.headers
      .filter((h) => h.required && !e.headers.includes(h.key))
      .forEach((h) => {
        add('STD-HDR-02', index, e, `Falta ${h.key} en "${e.summary}"`, {
          patch: { type: 'addHeader', key: h.key },
          fixLabel: `Agregar header ${h.key}`,
          fixCode: `${h.key}: ${h.key === 'Authorization' ? 'Bearer {{token}}' : '{{$guid}}'}`,
          detail: 'La petición no declara un header obligatorio del estándar.',
        });
      });

    // Response envelope (204 responses have no body)
    if (e.status !== 204) {
      const needed = (Object.keys(std.envelope) as Array<keyof Standards['envelope']>).filter((k) => std.envelope[k]);
      const missing = needed.filter((k) => !e.envelope.includes(k));
      if (missing.length) {
        add('STD-RES-01', index, e, `Respuesta sin sobre estándar en "${e.summary}"`, {
          patch: { type: 'setEnvelope', keys: needed },
          fixLabel: 'Envolver la respuesta',
          fixCode: `{\n  ${needed.map((k) => `"${k}": ...`).join(',\n  ')}\n}`,
          detail: `Faltan las claves: ${missing.join(', ')}.`,
        });
      }
    }

    // Expected status code per method
    const expected = std.codes[e.method as keyof Standards['codes']];
    if (expected !== undefined && e.status !== expected) {
      const rule = e.method === 'POST' ? 'STD-RES-03' : 'STD-RES-04';
      add(rule, index, e, `${e.method} responde ${e.status} en lugar de ${expected}`, {
        patch: { type: 'setStatus', status: expected },
        fixLabel: `Cambiar a ${expected}`,
        fixCode: `responses: {\n  "${expected}": { description: "${e.summary}" }\n}`,
        detail: 'El código de estado no coincide con la regla del método.',
      });
    }

    // Business errors documented on routes with path parameters
    if (e.path.includes('{') && e.errorCodes.length === 0) {
      add('STD-ERR-01', index, e, `Sin códigos de error documentados en ${e.path}`, {
        patch: { type: 'setErrorCodes', codes: ['NOT_FOUND'] },
        fixLabel: 'Documentar el código de error',
        fixCode: '"404": { errors: [{ code: "NOT_FOUND" }] }',
        detail: 'La ruta con parámetro no lista los errores que puede devolver.',
      });
    }

    // Nested resources that are created from the parent must be resources of their own
    if (e.nestedCreate) {
      const last = e.path.split('/').pop() ?? '';
      const flatPath = `${expectedBase}/${last}`;
      add('STD-URL-04', index, e, `Recurso anidado creado desde el padre en "${e.summary}"`, {
        patch: { type: 'flatten', path: flatPath },
        fixLabel: 'Crear recurso propio',
        fixCode: `POST ${flatPath}\n{ "paymentId": "...", "amount": 400 }`,
        detail: 'El recurso debe tener su propio identificador y ruta.',
      });
    }

    // Collection GETs (no path parameter) must declare the paging params of the standards
    if (e.method === 'GET' && !e.path.includes('{')) {
      const declared = new Set(e.queryParams.map((q) => q.name));
      const missing = [std.pageParam, std.sizeParam].filter((name) => !declared.has(name));
      if (missing.length) {
        const params = [
          { name: std.pageParam, type: 'integer' as const, required: false, example: 1 },
          { name: std.sizeParam, type: 'integer' as const, required: false, example: std.defaultSize },
        ].filter((p) => missing.includes(p.name));
        add('STD-PAG-01', index, e, `Faltan ${missing.join(' y ')} en "${e.summary}"`, {
          patch: { type: 'addQueryParams', params },
          fixLabel: `Agregar ${missing.join(' y ')}`,
          fixCode: params.map((p) => `${p.name}=${p.example}`).join('&'),
          detail: `Los listados paginan con ${std.pageParam} y ${std.sizeParam}: por defecto ${std.defaultSize} elementos, máximo ${std.maxSize}.`,
        });
      }
    }

    // Route prefix of the declared version
    if (!e.path.startsWith(expectedBase)) {
      const suffix = e.path.replace(/^(\/api)?\/v\d+/, '');
      add('STD-URL-01', index, e, `Ruta fuera del prefijo ${expectedBase}`, {
        patch: { type: 'setPrefix', path: `${expectedBase}${suffix}` },
        fixLabel: `Usar el prefijo ${expectedBase}`,
        fixCode: `${expectedBase}${suffix}`,
        detail: 'La ruta no coincide con la versión declarada de la API.',
      });
    }

    // Field naming convention in the body
    if (e.body && e.casing !== std.casing) {
      add('STD-FLD-01', index, e, `Campos en ${e.casing} en "${e.summary}"`, {
        patch: { type: 'setCasing', casing: std.casing },
        fixLabel: `Convertir a ${std.casing}`,
        fixCode: JSON.stringify(toCasing(e.body, std.casing), null, 2),
        detail: `El estándar pide ${std.casing}.`,
      });
    }
  });

  // Cross-check body fields against the entity dictionary (Data-First)
  if (entities.length) {
    const allFields = entities.flatMap((en) => en.fields.map((f) => ({ ...f, entity: en.name })));
    const keyOf = (s: string) => s.replace(/_/g, '').toLowerCase();
    api.endpoints.forEach((e, index) => {
      if (!e.body || typeof e.body !== 'object' || Array.isArray(e.body)) return;
      const owner = entities.find((en) => e.path.toLowerCase().includes(en.name.toLowerCase())) ?? entities[0];
      Object.entries(e.body as Record<string, unknown>).forEach(([k, v]) => {
        const got = inferType(v);
        const f = allFields.find((x) => keyOf(x.name) === keyOf(k));
        if (!f) {
          add('ENT-FLD-01', index, e, `Campo "${k}" no existe en el diccionario`, {
            patch: { type: 'addEntityField', entity: owner.name, field: k, to: got },
            fixLabel: `Agregar ${k} a ${owner.name}`,
            fixCode: `${owner.name}.${k}: ${got}`,
            detail: 'El contrato usa un campo que ninguna entidad registrada define.',
          });
          return;
        }
        if (f.name !== k) {
          add('ENT-NAM-01', index, e, `"${k}" no coincide con ${f.entity}.${f.name}`, {
            patch: { type: 'alignEntity', entity: f.entity, field: f.name, rename: k },
            fixLabel: `Renombrar ${f.entity}.${f.name} a ${k}`,
            fixCode: `${f.entity}.${f.name} → ${k}`,
            detail: 'La entidad y el contrato usan nombres distintos para el mismo campo.',
          });
        }
        if (typeFamily(got) !== typeFamily(f.type)) {
          add('ENT-TYP-01', index, e, `Tipo de "${k}": contrato ${got}, entidad ${f.type}`, {
            patch: { type: 'alignEntity', entity: f.entity, field: f.name, to: got },
            fixLabel: `Cambiar ${f.entity}.${f.name} a ${got}`,
            fixCode: `${f.entity}.${f.name}: ${got}`,
            detail: 'Los tipos no son compatibles entre el contrato y el modelo.',
          });
        }
      });
    });
  }

  // ADR line backing each rule
  const adrLineFor = (rule: string): number | null => {
    const re = ADR_KEYWORDS[rule];
    if (!re) return null;
    const idx = api.adr.findIndex((line) => re.test(line));
    return idx >= 0 ? idx + 1 : null;
  };
  findings.forEach((f) => {
    f.adrLine = f.adr ? adrLineFor(f.rule) : null;
    f.adrRef = f.adrLine ? `ADR · línea ${f.adrLine}` : 'Sin referencia en ADR';
  });

  // Each rule costs its weight once, scaled by the share of endpoints it breaks.
  // Charging every finding on its own would let one missing header on five endpoints zero the score.
  const total = Math.max(1, api.endpoints.length);
  const penalty = (list: AuditFinding[]) => {
    const byRule = new Map<string, { weight: number; endpoints: Set<number> }>();
    for (const f of list) {
      const entry = byRule.get(f.rule) ?? { weight: f.weight, endpoints: new Set<number>() };
      entry.endpoints.add(f.epIndex);
      byRule.set(f.rule, entry);
    }
    let sum = 0;
    for (const { weight, endpoints } of byRule.values()) sum += weight * (endpoints.size / total);
    return sum;
  };
  const standardsScore = Math.max(0, Math.round(100 - penalty(findings)));
  const adrScore = Math.max(0, Math.round(100 - penalty(findings.filter((f) => f.adr))));
  const score = Math.min(standardsScore, adrScore);
  const endpointStates = api.endpoints.map((_, i) => {
    const mine = findings.filter((f) => f.epIndex === i);
    if (mine.some((f) => f.severity === 'error')) return 'error' as const;
    if (mine.length) return 'warning' as const;
    return 'pass' as const;
  });
  const complianceOk = findings.every((f) => f.severity !== 'error');
  const badges = [
    { key: 'first' as const, label: 'Primer contrato', ok: api.endpoints.length > 0 },
    { key: 'clean' as const, label: 'Sin incumplimientos', ok: complianceOk },
    { key: 'adr' as const, label: 'ADR alineado', ok: adrScore >= 90 },
    {
      key: 'dict' as const,
      label: 'Diccionario limpio',
      ok: entities.length > 0 && !findings.some((f) => f.rule.startsWith('ENT-')),
    },
    { key: 'perfect' as const, label: 'Madurez 100', ok: score === 100 },
  ];

  return {
    findings,
    standardsScore,
    adrScore,
    score,
    level: scoreLevel(score),
    complianceOk,
    endpointStates,
    badges,
  };
}

