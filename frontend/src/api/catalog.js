import { http } from './http.js';

// Projects
export const listProjects = () => http.get('/projects?page=1&pageSize=100');
export const createProject = (input) => http.post('/projects', input);
export const deleteProject = (projectId) => http.del(`/projects/${projectId}`);

// Standards (one rule set per project)
export const saveStandards = (projectId, standards) => http.put(`/projects/${projectId}/standards`, standards);

// APIs and endpoints
export const createApi = (projectId, input) => http.post(`/projects/${projectId}/apis`, input);
export const updateApi = (apiId, input) => http.patch(`/apis/${apiId}`, input);
export const deleteApi = (apiId) => http.del(`/apis/${apiId}`);
export const addEndpoint = (apiId, draft) => http.post(`/apis/${apiId}/endpoints`, draft);
export const deleteEndpoint = (apiId, endpointId) => http.del(`/apis/${apiId}/endpoints/${endpointId}`);
export const previewEndpoint = (apiId, draft, format) => http.post(`/apis/${apiId}/endpoints/preview`, { draft, format });

// Audit
export const applyFinding = (apiId, findingId) =>
  http.post(`/apis/${apiId}/audit/findings/${encodeURIComponent(findingId)}/apply`);

// Export
export const exportApi = (apiId, format, openapi = 'yaml') =>
  http.get(`/apis/${apiId}/export?format=${format}&openapi=${openapi}`);

// Entities (data dictionary)
export const importEntities = (projectId, input) => http.post(`/projects/${projectId}/entities/import`, input);
export const createEntity = (projectId, name) => http.post(`/projects/${projectId}/entities`, { name });
export const deleteEntity = (entityId) => http.del(`/entities/${entityId}`);
export const addEntityField = (entityId, name, type) => http.post(`/entities/${entityId}/fields`, { name, type });
export const removeEntityField = (entityId, fieldName) =>
  http.del(`/entities/${entityId}/fields/${encodeURIComponent(fieldName)}`);

/* Loads everything one project screen needs in a single request (one backend round-trip). */
export const loadWorkspace = (projectId) => http.get(`/projects/${projectId}/workspace`);
