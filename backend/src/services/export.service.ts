import { loadApi } from './audit.service.js';

const POSTMAN_SCHEMA = 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json';

// Converts OpenAPI path params ({id}) to Postman syntax (:id).
const toPostmanPath = (path: string): string => path.replace(/\{([^}]+)\}/g, ':$1');

export async function getOpenApiDocument(apiId: string): Promise<{ content: string; json: boolean; name: string; version: string }> {
  const { api } = await loadApi(apiId);
  return {
    content: api.openApiDocument,
    json: api.openApiDocument.trimStart().startsWith('{'),
    name: api.name,
    version: api.version,
  };
}

export async function buildPostmanCollection(apiId: string) {
  const { api, endpoints } = await loadApi(apiId);
  const base = api.basePath === '/' ? '' : api.basePath;
  return {
    info: { name: `${api.name} ${api.version}`, schema: POSTMAN_SCHEMA },
    variable: [{ key: 'baseUrl', value: `https://api.example.com${base}` }],
    item: endpoints
      .sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))
      .map((endpoint) => {
        const params = (endpoint.parameters ?? []) as Array<{ name?: string; in?: string }>;
        const headers = params
          .filter((p) => p.in === 'header' && p.name)
          .map((p) => ({ key: p.name as string, value: '' }));
        const path = toPostmanPath(endpoint.path);
        return {
          name: endpoint.summary ?? `${endpoint.method} ${endpoint.path}`,
          request: {
            method: endpoint.method,
            header: headers,
            url: {
              raw: `{{baseUrl}}${path}`,
              host: ['{{baseUrl}}'],
              path: path.split('/').filter(Boolean),
            },
          },
        };
      }),
  };
}
