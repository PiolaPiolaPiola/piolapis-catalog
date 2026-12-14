import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Button, Link, Pagination, Stack, TextField, Typography } from '@mui/material';
import { TA } from '../constants/texts-audit';
import { T } from '../constants/texts';
import { useEndpoints } from '../hooks/useEndpoints';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import EndpointTable from '../components/EndpointTable';

export default function EndpointsPage() {
  const { projectId, apiId } = useParams<{ projectId: string; apiId: string }>();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { endpoints, meta, loading, error } = useEndpoints(apiId, search, page);

  // Debounce the search so each keystroke does not call the API.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <>
      <Link component={RouterLink} to={`/projects/${projectId}/apis`} underline="hover">
        {T.common.back}
      </Link>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ my: 2 }}>
        <Typography variant="h4">{T.endpoints.title}</Typography>
        <Button variant="outlined" component={RouterLink} to={`/projects/${projectId}/apis/${apiId}/audit`}>
          {TA.nav.audit}
        </Button>
      </Stack>

      <TextField
        fullWidth
        placeholder={T.endpoints.searchPlaceholder}
        aria-label={T.common.search}
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        sx={{ mb: 2 }}
      />

      <ErrorAlert error={error} />

      {loading ? (
        <LoadingSpinner />
      ) : endpoints.length === 0 ? (
        <Typography color="text.secondary">{T.common.empty}</Typography>
      ) : (
        <EndpointTable endpoints={endpoints} onSelect={(id) => navigate(`/endpoints/${id}`)} />
      )}

      {meta && meta.totalPages > 1 && (
        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Pagination count={meta.totalPages} page={page} onChange={(_, value) => setPage(value)} />
        </Stack>
      )}
    </>
  );
}
