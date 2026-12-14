import type { EndpointData } from './types.js';

// Defaults for a normalized endpoint; each factory call overrides only what differs.
export function ep(
  method: EndpointData['method'],
  path: string,
  summary: string,
  extra: Partial<EndpointData> = {}
): EndpointData {
  return {
    method,
    path,
    summary,
    headers: ['Authorization', 'X-Correlation-ID'],
    status: 200,
    envelope: ['success', 'data', 'meta', 'errors'],
    errorCodes: [],
    nestedCreate: false,
    casing: 'camelCase',
    body: null,
    response: null,
    pathParams: [],
    queryParams: [],
    ...extra,
  };
}
