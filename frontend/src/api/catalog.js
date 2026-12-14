import { http } from './http.js';

// Projects
export const listProjects = () => http.get('/projects?page=1&pageSize=100');
export const createProject = (input) => http.post('/projects', input);
export const deleteProject = (projectId) => http.del(`/projects/${projectId}`);

// Standards (one rule set per project)
export const getStandards = (projectId) => http.get(`/projects/${projectId}/standards`);
export const saveStandards = (projectId, standards) => http.put(`/projects/${projectId}/standards`, standards);

// APIs and endpoints
export const listApis = (projectId) => http.get(`/projects/${projectId}/apis`);
export const getApi = (apiId) => http.get(`/apis/${apiId}`);
export const createApi = (projectId, input) => http.post(`/projects/${projectId}/apis`, input);
export const addEndpoint = (apiId, draft) => http.post(`/apis/${apiId}/endpoints`, draft);
export const previewEndpoint = (apiId, draft, format) => http.post(`/apis/${apiId}/endpoints/preview`, { draft, format });

// Audit
export const getAudit = (apiId) => http.get(`/apis/${apiId}/audit`);
export const applyFinding = (apiId, findingId) =>
  http.post(`/apis/${apiId}/audit/findings/${encodeURIComponent(findingId)}/apply`);

// Export
export const exportApi = (apiId, format, openapi = 'yaml') =>
  http.get(`/apis/${apiId}/export?format=${format}&openapi=${openapi}`);

// Entities (data dictionary)
export const listEntities = (projectId) => http.get(`/projects/${projectId}/entities`);
export const importEntities = (projectId, input) => http.post(`/projects/${projectId}/entities/import`, input);
export const createEntity = (projectId, name) => http.post(`/projects/${projectId}/entities`, { name });
export const deleteEntity = (entityId) => http.del(`/entities/${entityId}`);
export const addEntityField = (entityId, name, type) => http.post(`/entities/${entityId}/fields`, { name, type });
export const removeEntityField = (entityId, fieldName) =>
  http.del(`/entities/${entityId}/fields/${encodeURIComponent(fieldName)}`);

/* Loads everything one project screen needs, in the shape the views already render. */
export async function loadWorkspace(projectId) {
  const [standards, entities, summaries] = await Promise.all([
    getStandards(projectId),
    listEntities(projectId),
    listApis(projectId),
  ]);
  const apis = await Promise.all(summaries.map((s) => getApi(s.id)));
  const audits = Object.fromEntries(await Promise.all(apis.map(async (a) => [a.id, await getAudit(a.id)])));
  return { standards, entities, apis, audits };
}
