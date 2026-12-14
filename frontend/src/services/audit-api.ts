import type { AiAuditResult, AuditResult } from '../../../shared/contracts/index.js';
import { apiClient } from './api-client';

export async function getAudit(apiId: string): Promise<AuditResult> {
  const { data } = await apiClient.get<{ data: AuditResult }>(`/apis/${apiId}/audit`);
  return data.data;
}

export async function requestAiSuggestions(apiId: string): Promise<AiAuditResult> {
  const { data } = await apiClient.post<{ data: AiAuditResult }>(`/apis/${apiId}/audit/ai`);
  return data.data;
}

// Export links are plain URLs: the backend sends Content-Disposition, so the browser downloads them.
export function exportUrl(apiId: string, format: 'openapi' | 'postman'): string {
  const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
  return `${base}/apis/${apiId}/export/${format}`;
}
