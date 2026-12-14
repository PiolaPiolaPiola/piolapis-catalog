import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Chip, Paper, Stack, Typography, Divider } from '@mui/material';
import { Add, ArrowForward, CheckCircleOutline, CancelOutlined } from '@mui/icons-material';
import type { Api, AuditResult, EndpointDetail, EndpointSummary } from '../../../shared/contracts/index.js';
import { TA } from '../constants/texts-audit';
import { useColorMode } from '../theme/ColorMode';
import { useApis } from '../hooks/useApis';
import * as auditApi from '../services/audit-api';
import * as endpointsApi from '../services/endpoints-api';
import { ApiRequestError } from '../services/api-client';
import { rememberApi, rememberProject } from '../lib/active';
import { buildCurl, firstSuccessResponse } from '../lib/contract-examples';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import RegisterApiModal from '../components/RegisterApiModal';
import { CodeBlock, MethodBadge, Panel, PixelMeter, StateChip, scoreLevel, type EndpointState } from '../components/ui';

function stateFor(audit: AuditResult | undefined, endpoint: EndpointSummary): EndpointState {
  const related = audit?.findings.filter((f) => f.method === endpoint.method && f.path === endpoint.path) ?? [];
  if (related.some((f) => f.severity === 'error')) return 'error';
  if (related.length > 0) return 'warning';
  return 'pass';
}

export default function CatalogPage() {
  const { projectId, apiId } = useParams<{ projectId: string; apiId: string }>();
  const navigate = useNavigate();
  const { palette } = useColorMode();
  const { apis, loading, error, register } = useApis(projectId, 1, 100);
  const [audits, setAudits] = useState<Record<string, AuditResult>>({});
  const [endpoints, setEndpoints] = useState<EndpointSummary[]>([]);
  const [endpointsLoading, setEndpointsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [detail, setDetail] = useState<EndpointDetail | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [endpointError, setEndpointError] = useState<ApiRequestError | null>(null);

  const selectedApi: Api | undefined = apis.find((a) => a.id === apiId) ?? apis[0];

  useEffect(() => {
    if (projectId) rememberProject(projectId);
  }, [projectId]);

  useEffect(() => {
    if (selectedApi) rememberApi(selectedApi.id);
  }, [selectedApi]);

  // Audit score for every API card (small lists, one request each).
  useEffect(() => {
    let active = true;
    Promise.all(
      apis.map((a) =>
        auditApi
          .getAudit(a.id)
          .then((result) => [a.id, result] as const)
          .catch(() => null)
      )
    ).then((results) => {
      if (!active) return;
      const next: Record<string, AuditResult> = {};
      results.forEach((entry) => {
        if (entry) next[entry[0]] = entry[1];
      });
      setAudits(next);
    });
    return () => {
      active = false;
    };
  }, [apis]);

  useEffect(() => {
    if (!selectedApi) return;
    let active = true;
    setEndpointsLoading(true);
    setEndpointError(null);
    endpointsApi
      .listEndpoints(selectedApi.id, { pageSize: 100 })
      .then((result) => {
        if (!active) return;
        setEndpoints(result.data);
        setSelectedIndex(0);
      })
      .catch((err: unknown) => {
        if (active) setEndpointError(err as ApiRequestError);
      })
      .finally(() => {
        if (active) setEndpointsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedApi?.id]);

  const selectedEndpoint = endpoints[selectedIndex];

  useEffect(() => {
    if (!selectedEndpoint) {
      setDetail(null);
      return;
    }
    let active = true;
    endpointsApi
      .getEndpoint(selectedEndpoint.id)
      .then((value) => {
        if (active) setDetail(value);
      })
      .catch((err: unknown) => {
        if (active) setEndpointError(err as ApiRequestError);
      });
    return () => {
      active = false;
    };
  }, [selectedEndpoint?.id]);

  const selectedAudit = selectedApi ? audits[selectedApi.id] : undefined;
  const endpointStates = useMemo(() => endpoints.map((e) => stateFor(selectedAudit, e)), [endpoints, selectedAudit]);

  const example = useMemo(() => {
    if (!detail || !selectedApi) return null;
    const response = firstSuccessResponse(detail.responses);
    return {
      curl: buildCurl(detail.method, selectedApi.basePath, detail.path, detail.parameters, detail.requestBody !== null),
      response: response ? JSON.stringify({ data: response.body }, null, 2) : '{}',
    };
  }, [detail, selectedApi]);

  if (loading && apis.length === 0) return <LoadingSpinner />;

  if (apis.length === 0) {
    return (
      <>
        <ErrorAlert error={error} />
        <Panel sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>{TA.noApis}</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setRegisterOpen(true)} sx={{ mt: 2, fontWeight: 800 }}>
            {TA.newApi}
          </Button>
        </Panel>
        <RegisterApiModal
          open={registerOpen}
          onClose={() => setRegisterOpen(false)}
          onRegister={async (content) => {
            const created = await register(content);
            setRegisterOpen(false);
            navigate(`/projects/${projectId}/apis/${created.id}/endpoints`);
          }}
        />
      </>
    );
  }

  return (
    <Stack spacing={3}>
      <ErrorAlert error={error} />

      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>
            {TA.apisRegistered} · {apis.length}
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setRegisterOpen(true)} sx={{ fontWeight: 800 }}>
            {TA.newApi}
          </Button>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {apis.map((a) => {
            const active = a.id === selectedApi?.id;
            const au = audits[a.id];
            const score = au?.score ?? 0;
            const ok = au ? au.findings.length === 0 : false;
            const tone = score >= 70 ? palette.pass : score >= 40 ? palette.warnBar : palette.errorBar;
            return (
              <Paper
                key={a.id}
                component="button"
                type="button"
                onClick={() => navigate(`/projects/${projectId}/apis/${a.id}/endpoints`)}
                aria-pressed={active}
                variant="outlined"
                sx={{
                  all: 'unset', boxSizing: 'border-box', cursor: 'pointer', p: 2.5, borderRadius: '16px',
                  bgcolor: 'background.paper', border: '2px solid', borderColor: active ? palette.lime : 'divider',
                  boxShadow: active ? `4px 4px 0 0 ${palette.lime}` : 'none',
                  transition: 'transform .15s ease, box-shadow .15s ease, border-color .15s ease',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: `4px 4px 0 0 ${palette.line}` },
                  '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 3 },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontSize: 20 }}>{a.name}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                      <Chip size="small" label={a.version} sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {TA.owner}: {a.owner ?? '—'}
                      </Typography>
                    </Stack>
                  </Box>
                  <Chip
                    size="small"
                    label={ok ? TA.complianceOk : TA.complianceFail}
                    icon={ok ? <CheckCircleOutline sx={{ fontSize: 14, color: palette.pass }} /> : <CancelOutlined sx={{ fontSize: 14, color: palette.error }} />}
                    sx={{ fontWeight: 800, flexShrink: 0, color: ok ? palette.pass : palette.error, bgcolor: ok ? palette.passSoft : palette.errorSoft }}
                  />
                </Stack>
                <Box sx={{ mt: 2.25 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{TA.maturity}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{au ? `${score}/100` : '—'}</Typography>
                  </Stack>
                  <PixelMeter value={score} tone={tone} />
                </Box>
                <Typography variant="caption" sx={{ display: 'inline-block', mt: 1.5, px: 1, py: 0.25, borderRadius: '6px', bgcolor: palette.soft, fontWeight: 800 }}>
                  {TA.levels[au ? scoreLevel(score) : 0]}
                </Typography>
              </Paper>
            );
          })}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.25fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
        <Panel sx={{ p: 0, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box>
              <Typography variant="h6">{TA.endpoints}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {selectedApi?.name} · {endpoints.length}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: { xs: 'none', lg: 'block' } }}>
              {TA.endpointsHint}
            </Typography>
          </Stack>
          <ErrorAlert error={endpointError} />
          {endpointsLoading ? (
            <LoadingSpinner />
          ) : endpoints.length === 0 ? (
            <Typography sx={{ p: 2.5, color: 'text.secondary' }}>{TA.noEndpoints}</Typography>
          ) : (
            <Box role="list" sx={{ p: 1 }}>
              {endpoints.map((e, i) => {
                const selected = i === selectedIndex;
                return (
                  <Box key={e.id} role="listitem">
                    <Box
                      component="button"
                      type="button"
                      onClick={() => setSelectedIndex(i)}
                      aria-pressed={selected}
                      sx={{
                        all: 'unset', boxSizing: 'border-box', width: '100%', cursor: 'pointer', display: 'grid',
                        gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', gap: 1.5,
                        px: 1.75, py: 1.35, borderRadius: '12px',
                        bgcolor: selected ? palette.soft : 'transparent',
                        transition: 'background-color .15s ease, transform .15s ease',
                        '&:hover': { bgcolor: selected ? palette.soft : 'action.hover', transform: 'translateX(3px)' },
                        '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 1 },
                      }}
                    >
                      <MethodBadge method={e.method} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontFamily: 'var(--font-mono)', fontSize: 13.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {e.path}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{e.summary ?? ''}</Typography>
                      </Box>
                      <StateChip state={endpointStates[i]} />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </Panel>

        {detail && selectedEndpoint && example && (
          <Panel sx={{ position: { xl: 'sticky' }, top: 96 }}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                <MethodBadge method={detail.method} />
                <StateChip state={endpointStates[selectedIndex]} />
              </Stack>
              <Typography sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700, wordBreak: 'break-all' }}>{detail.path}</Typography>
              {detail.summary && <Typography>{detail.summary}</Typography>}
              <Divider />
              <CodeBlock label={TA.curl} code={example.curl} />
              <CodeBlock label={TA.response} code={example.response} maxHeight={220} />
              {selectedAudit?.findings.some((f) => f.method === detail.method && f.path === detail.path) && selectedApi && (
                <Button
                  variant="outlined"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate(`/projects/${projectId}/apis/${selectedApi.id}/audit`)}
                  sx={{ alignSelf: 'flex-start', borderColor: 'divider', color: 'text.primary', fontWeight: 800 }}
                >
                  {TA.viewAudit}
                </Button>
              )}
            </Stack>
          </Panel>
        )}
      </Box>

      <RegisterApiModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegister={async (content) => {
          const created = await register(content);
          setRegisterOpen(false);
          navigate(`/projects/${projectId}/apis/${created.id}/endpoints`);
        }}
      />
    </Stack>
  );
}
