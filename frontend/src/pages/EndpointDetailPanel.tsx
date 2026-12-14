import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { EndpointDetail } from '../../../shared/contracts/index.js';
import { T } from '../constants/texts';
import { useEndpoints } from '../hooks/useEndpoints';
import { ApiRequestError } from '../services/api-client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import MethodChip from '../components/MethodChip';
import SchemaViewer from '../components/SchemaViewer';

interface ParameterRow {
  name?: unknown;
  in?: unknown;
  required?: unknown;
  description?: unknown;
  schema?: { type?: unknown };
}

export default function EndpointDetailPanel() {
  const { endpointId } = useParams<{ endpointId: string }>();
  const { getEndpoint } = useEndpoints(undefined, '');
  const [detail, setDetail] = useState<EndpointDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiRequestError | null>(null);

  useEffect(() => {
    if (!endpointId) return;
    let active = true;
    setLoading(true);
    getEndpoint(endpointId)
      .then((result) => active && setDetail(result))
      .catch((err: unknown) => active && setError(err as ApiRequestError))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [endpointId, getEndpoint]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert error={error} />;
  if (!detail) return null;

  const parameters = detail.parameters as ParameterRow[];
  const responses = Object.entries(detail.responses);

  return (
    <Stack spacing={3}>
      <Link component={RouterLink} to={-1 as unknown as string} underline="hover" onClick={(e) => { e.preventDefault(); window.history.back(); }}>
        {T.common.back}
      </Link>

      <Stack direction="row" spacing={2} alignItems="center">
        <MethodChip method={detail.method} />
        <Typography variant="h5" sx={{ fontFamily: 'monospace' }}>
          {detail.path}
        </Typography>
      </Stack>

      {detail.summary && <Typography variant="h6">{detail.summary}</Typography>}
      {detail.description && <Typography color="text.secondary">{detail.description}</Typography>}

      <section>
        <Typography variant="subtitle1" gutterBottom>
          {T.endpoints.parameters}
        </Typography>
        {parameters.length === 0 ? (
          <Typography color="text.secondary">{T.endpoints.noParameters}</Typography>
        ) : (
          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{T.endpoints.paramName}</TableCell>
                  <TableCell>{T.endpoints.paramIn}</TableCell>
                  <TableCell>{T.endpoints.paramType}</TableCell>
                  <TableCell>{T.endpoints.paramRequired}</TableCell>
                  <TableCell>{T.endpoints.paramDescription}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {parameters.map((param, index) => (
                  <TableRow key={index}>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{String(param.name ?? '')}</TableCell>
                    <TableCell>{String(param.in ?? '')}</TableCell>
                    <TableCell>{String(param.schema?.type ?? '')}</TableCell>
                    <TableCell>{param.required ? T.endpoints.yes : T.endpoints.no}</TableCell>
                    <TableCell>{String(param.description ?? '')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </section>

      <section>
        <Typography variant="subtitle1" gutterBottom>
          {T.endpoints.requestBody}
        </Typography>
        {detail.requestBody ? (
          <SchemaViewer label={T.endpoints.schema} value={detail.requestBody} />
        ) : (
          <Typography color="text.secondary">{T.endpoints.noRequestBody}</Typography>
        )}
      </section>

      <section>
        <Typography variant="subtitle1" gutterBottom>
          {T.endpoints.responses}
        </Typography>
        <Stack spacing={2}>
          {responses.map(([status, response]) => (
            <SchemaViewer key={status} label={status} value={response} />
          ))}
        </Stack>
      </section>
    </Stack>
  );
}
