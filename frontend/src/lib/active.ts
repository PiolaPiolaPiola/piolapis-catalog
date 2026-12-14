// Remembers the project and API the user is working on, so the sidebar can link to them.
const PROJECT_KEY = 'piolapis.activeProject';
const API_KEY = 'piolapis.activeApi';

export const getActiveProject = (): string | null => localStorage.getItem(PROJECT_KEY);
export const getActiveApi = (): string | null => localStorage.getItem(API_KEY);

export function rememberProject(projectId: string): void {
  localStorage.setItem(PROJECT_KEY, projectId);
}

export function rememberApi(apiId: string): void {
  localStorage.setItem(API_KEY, apiId);
}
