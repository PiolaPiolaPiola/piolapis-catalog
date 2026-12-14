import { useCallback, useEffect, useState } from 'react';
import type { CreateProjectInput, PaginationMeta, Project } from '../../../shared/contracts/index.js';
import * as projectsApi from '../services/projects-api';
import { ApiRequestError } from '../services/api-client';

export function useProjects(page = 1, pageSize = 20) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await projectsApi.listProjects(page, pageSize);
      setProjects(result.data);
      setMeta(result.meta);
    } catch (err) {
      setError(err as ApiRequestError);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const create = useCallback(
    async (input: CreateProjectInput) => {
      const project = await projectsApi.createProject(input);
      await reload();
      return project;
    },
    [reload]
  );

  const remove = useCallback(
    async (id: string) => {
      await projectsApi.deleteProject(id);
      await reload();
    },
    [reload]
  );

  return { projects, meta, loading, error, reload, create, remove };
}
