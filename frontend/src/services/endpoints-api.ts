import type { EndpointDetail, EndpointSummary, PaginationMeta } from '../../../shared/contracts/index.js';
import { apiClient } from './api-client';

export interface EndpointListParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export async function listEndpoints(apiId: string, params: EndpointListParams = {}): Promise<PagedResult<EndpointSummary>> {
  const { data } = await apiClient.get<PagedResult<EndpointSummary>>(`/apis/${apiId}/endpoints`, { params });
  return data;
}

export async function getEndpoint(id: string): Promise<EndpointDetail> {
  const { data } = await apiClient.get<{ data: EndpointDetail }>(`/endpoints/${id}`);
  return data.data;
}
