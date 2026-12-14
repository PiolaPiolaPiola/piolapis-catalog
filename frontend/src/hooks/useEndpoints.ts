import { useCallback, useEffect, useState } from 'react';
import type { EndpointDetail, EndpointSummary, PaginationMeta } from '../../../shared/contracts/index.js';
import * as endpointsApi from '../services/endpoints-api';
import { ApiRequestError } from '../services/api-client';

export function useEndpoints(apiId: string | undefined, search: string, page = 1, pageSize = 20) {
  const [endpoints, setEndpoints] = useState<EndpointSummary[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  useEffect(() => {
    if (!apiId) return;
    let active = true;
    setLoading(true);
    setError(null);
    endpointsApi
      .listEndpoints(apiId, { search: search || undefined, page, pageSize })
      .then((result) => {
        if (!active) return;
        setEndpoints(result.data);
        setMeta(result.meta);
      })
      .catch((err: unknown) => {
        if (active) setError(err as ApiRequestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiId, search, page, pageSize]);

  const getEndpoint = useCallback((id: string): Promise<EndpointDetail> => endpointsApi.getEndpoint(id), []);

  return { endpoints, meta, loading, error, getEndpoint };
}
