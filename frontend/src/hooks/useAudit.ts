import { useEffect, useState } from 'react';
import type { AuditResult } from '../../../shared/contracts/index.js';
import * as auditApi from '../services/audit-api';
import { ApiRequestError } from '../services/api-client';

export function useAudit(apiId: string | undefined) {
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  useEffect(() => {
    if (!apiId) return;
    let active = true;
    setLoading(true);
    setError(null);
    auditApi
      .getAudit(apiId)
      .then((value) => {
        if (active) setAudit(value);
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
  }, [apiId]);

  return { audit, loading, error };
}
