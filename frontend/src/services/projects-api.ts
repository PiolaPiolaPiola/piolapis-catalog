import type { CreateProjectInput, PaginationMeta, Project } from '../../../shared/contracts/index.js';
import { apiClient } from './api-client';

export interface PagedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const { data } = await apiClient.post<{ data: Project }>('/projects', input);
  return data.data;
}

export async function listProjects(page = 1, pageSize = 20): Promise<PagedResult<Project>> {
  const { data } = await apiClient.get<PagedResult<Project>>('/projects', { params: { page, pageSize } });
  return data;
}

export async function getProject(id: string): Promise<Project> {
  const { data } = await apiClient.get<{ data: Project }>(`/projects/${id}`);
  return data.data;
}

export async function deleteProject(id: string): Promise<void> {
  await apiClient.delete(`/projects/${id}`);
}
