import type { AuditPatch, Casing } from '../../../shared/contracts/index.js';
import { toCasing } from './text-utils.js';
import type { EndpointData, EntityData } from './types.js';

// Applies a contract patch to one endpoint. Returns a new array; the input is not mutated.
export function applyContractPatch(endpoints: EndpointData[], epIndex: number, patch: AuditPatch): EndpointData[] {
  return endpoints.map((e, i) => {
    if (i !== epIndex) return e;
    switch (patch.type) {
      case 'addHeader':
        return { ...e, headers: [...new Set([...e.headers, patch.key])] };
      case 'setEnvelope':
        return { ...e, envelope: patch.keys };
      case 'setStatus':
        return { ...e, status: patch.status };
      case 'setErrorCodes':
        return { ...e, errorCodes: patch.codes };
      case 'flatten':
        return { ...e, nestedCreate: false, path: patch.path };
      case 'setPrefix':
        return { ...e, path: patch.path };
      case 'addQueryParams': {
        // Adds only the parameters the endpoint does not declare yet.
        const known = new Set(e.queryParams.map((q) => q.name));
        const added = patch.params.filter((q) => !known.has(q.name));
        return { ...e, queryParams: [...e.queryParams, ...added] };
      }
      case 'setCasing':
        return { ...e, casing: patch.casing as Casing, body: toCasing(e.body, patch.casing as Casing) };
      default:
        return e;
    }
  });
}

export function isEntityPatch(patch: AuditPatch): boolean {
  return patch.type === 'addEntityField' || patch.type === 'alignEntity';
}

// Applies a dictionary patch. Returns the new entity list (the input is not mutated).
export function applyEntityPatch(entities: EntityData[], patch: AuditPatch): EntityData[] {
  if (patch.type === 'addEntityField') {
    return entities.map((en) => (en.name !== patch.entity ? en : {
      ...en,
      fields: [
        ...en.fields,
        {
          name: patch.field,
          type: patch.to,
          required: false,
          pk: false,
          fk: null,
          description: `Campo ${patch.field} de ${en.name}`,
          example: '',
        },
      ],
    }));
  }
  if (patch.type === 'alignEntity') {
    return entities.map((en) => (en.name !== patch.entity ? en : {
      ...en,
      fields: en.fields.map((f) => (f.name !== patch.field ? f : {
        ...f,
        name: patch.rename ?? f.name,
        type: patch.to ?? f.type,
      })),
    }));
  }
  return entities;
}
