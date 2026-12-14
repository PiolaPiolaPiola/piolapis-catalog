import type { Standards } from '../../../shared/contracts/index.js';
import { apiClient } from './api-client';

export async function getStandards(): Promise<Standards> {
  const { data } = await apiClient.get<{ data: Standards }>('/standards');
  return data.data;
}

export async function saveStandards(input: Standards): Promise<Standards> {
  const { data } = await apiClient.put<{ data: Standards }>('/standards', input);
  return data.data;
}
