import { useCallback, useEffect, useState } from 'react';
import type { Api, PaginationMeta } from '../../../shared/contracts/index.js';
import * as apisApi from '../services/apis-api';
import { ApiRequestError } from '../services/api-client';

export function useApis(projectId: string | undefined, page = 1, pageSize = 20) {
  const [apis, setApis] = useState<Api[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  const reload = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await apisApi.listApis(projectId, page, pageSize);
      setApis(result.data);
      setMeta(result.meta);
    } catch (err) {
      setError(err as ApiRequestError);
    } finally {
      setLoading(false);
    }
  }, [projectId, page, pageSize]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const register = useCallback(
    async (content: string) => {
      if (!projectId) throw new Error('Missing project id');
      const api = await apisApi.registerApi(projectId, content);
      await reload();
      return api;
    },
    [projectId, reload]
  );

  const remove = useCallback(
    async (id: string) => {
      await apisApi.deleteApi(id);
      await reload();
    },
    [reload]
  );

  return { apis, meta, loading, error, reload, register, remove };
}
