import { useEffect, useState } from 'react';
import type { Standards } from '../../../shared/contracts/index.js';
import * as standardsApi from '../services/standards-api';
import { ApiRequestError } from '../services/api-client';

export function useStandards() {
  const [standards, setStandards] = useState<Standards | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  useEffect(() => {
    let active = true;
    standardsApi
      .getStandards()
      .then((value) => {
        if (active) setStandards(value);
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
  }, []);

  return { standards, setStandards, loading, error, setError };
}
