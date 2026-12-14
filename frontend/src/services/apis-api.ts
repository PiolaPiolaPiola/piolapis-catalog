import type { Api, PaginationMeta } from '../../../shared/contracts/index.js';
import { apiClient } from './api-client';

export interface PagedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export async function registerApi(projectId: string, content: string): Promise<Api> {
  const { data } = await apiClient.post<{ data: Api }>(`/projects/${projectId}/apis`, { content });
  return data.data;
}

export async function listApis(projectId: string, page = 1, pageSize = 20): Promise<PagedResult<Api>> {
  const { data } = await apiClient.get<PagedResult<Api>>(`/projects/${projectId}/apis`, {
    params: { page, pageSize },
  });
  return data;
}

export async function getApi(id: string): Promise<Api> {
  const { data } = await apiClient.get<{ data: Api }>(`/apis/${id}`);
  return data.data;
}

export async function deleteApi(id: string): Promise<void> {
  await apiClient.delete(`/apis/${id}`);
}
