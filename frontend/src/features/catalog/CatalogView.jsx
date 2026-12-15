import { Box, Stack, Typography, Paper, Button, Chip, Divider, IconButton, Tooltip } from '@mui/material';
import { Plus, ArrowRight, CircleCheck, CircleX, Pencil, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { T } from '../../theme/texts.js';
import { PixelMeter } from '../../components/common/PixelMeter.jsx';
import { MethodBadge } from '../../components/common/MethodBadge.jsx';
import { StateChip } from '../../components/common/StateChip.jsx';
import { Panel } from '../../components/common/Panel.jsx';
import { CodeBlock } from '../../components/common/CodeBlock.jsx';
import { pathParamsFor, requestUrl } from '../../lib/endpoints.js';

/* ------------------------------------------------------------------ *
 * Vista 1: Catálogo y explorador de endpoints
 * ------------------------------------------------------------------ */
export function CatalogView({ apis, audits, api, audit, setDemo, setView, palette, selectedEndpoint, setSelectedEndpoint, onNew, onNewEndpoint, onEditApi, onDeleteApi, onDeleteEndpoint }) {
  const endpoint = api.endpoints[selectedEndpoint] ?? api.endpoints[0];
  const endpointState = audit.endpointStates[selectedEndpoint] ?? 'pass';

  return (
    <Stack spacing={3}>
      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>{T.apisRegistered} · {apis.length}</Typography>
          <Stack direction="row" spacing={1}>
            <Tooltip title="Eliminar API">
              <IconButton size="small" color="error" aria-label="Eliminar API" onClick={onDeleteApi}><Trash2 size={17} /></IconButton>
            </Tooltip>
            <Button variant="contained" color="primary" startIcon={<Plus size={16} />} onClick={onNew} sx={{ fontWeight: 800 }}>{T.newApi}</Button>
          </Stack>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          {apis.map((a) => {
            const active = a.id === api.id;
            const au = audits[a.id];
            const cardTone = au.score >= 70 ? palette.pass : au.score >= 40 ? palette.warnBar : palette.errorBar;
            return (
              <Paper key={a.id} component="button" type="button" onClick={() => { setDemo(a.id); setSelectedEndpoint(0); }}
                aria-pressed={active} variant="outlined"
                sx={{
                  all: 'unset', boxSizing: 'border-box', cursor: 'pointer', p: 2.5, borderRadius: '16px',
                  bgcolor: 'background.paper', border: '2px solid', borderColor: active ? palette.lime : 'divider',
                  boxShadow: active ? `4px 4px 0 0 ${palette.lime}` : 'none',
                  transition: 'transform .15s ease, box-shadow .15s ease, border-color .15s ease',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: `4px 4px 0 0 ${palette.line}` },
                  '&:active': { transform: 'translateY(0)' },
                  '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 3 },
                }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontSize: 20 }}>{a.name}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                      <Chip size="small" label={a.version} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{T.owner}: {a.owner}</Typography>
                    </Stack>
                  </Box>
                  <Chip size="small" label={au.complianceOk ? T.complianceOk : T.complianceFail}
                    icon={au.complianceOk ? <CircleCheck size={14} color={palette.pass} /> : <CircleX size={14} color={palette.error} />}
                    sx={{ fontWeight: 800, flexShrink: 0, color: au.complianceOk ? palette.pass : palette.error, bgcolor: au.complianceOk ? palette.passSoft : palette.errorSoft }} />
                </Stack>
                <Box sx={{ mt: 2.25 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{T.maturity}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{au.score}/100</Typography>
                  </Stack>
                  <PixelMeter value={au.score} tone={cardTone} />
                </Box>
                <Typography variant="caption" sx={{ display: 'inline-block', mt: 1.5, px: 1, py: 0.25, borderRadius: '6px', bgcolor: palette.soft, fontWeight: 800 }}>
                  {T.levels[au.level]}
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
              <Typography variant="h6">{T.endpoints}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{api.name} · {api.endpoints.length}</Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: { xs: 'none', lg: 'block' } }}>{T.endpointsHint}</Typography>
              <Tooltip title="Editar datos de la API">
                <IconButton size="small" aria-label="Editar datos de la API" onClick={onEditApi}><Pencil size={16} /></IconButton>
              </Tooltip>
              <Tooltip title="Eliminar el endpoint seleccionado">
                <span>
                  <IconButton size="small" color="error" aria-label="Eliminar endpoint seleccionado" onClick={onDeleteEndpoint}
                    disabled={!endpoint}><Trash2 size={16} /></IconButton>
                </span>
              </Tooltip>
              <Button size="small" variant="outlined" startIcon={<Plus size={15} />} onClick={onNewEndpoint}
                sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', whiteSpace: 'nowrap' }}>Nuevo endpoint</Button>
            </Stack>
          </Stack>
          <Box role="list" sx={{ p: 1 }}>
            {api.endpoints.map((e, i) => {
              const selected = i === selectedEndpoint;
              return (
                <Box key={`${e.method}-${e.path}-${i}`} role="listitem">
                  <Box component="button" type="button" onClick={() => setSelectedEndpoint(i)} aria-pressed={selected}
                    sx={{
                      all: 'unset', boxSizing: 'border-box', width: '100%', cursor: 'pointer', display: 'grid',
                      gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', gap: 1.5,
                      px: 1.75, py: 1.35, borderRadius: '12px',
                      bgcolor: selected ? palette.soft : 'transparent',
                      transition: 'background-color .15s ease, transform .15s ease',
                      '&:hover': { bgcolor: selected ? palette.soft : 'action.hover', transform: 'translateX(3px)' },
                      '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 1 },
                    }}>
                    <MethodBadge method={e.method} palette={palette} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.path}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{e.summary}</Typography>
                    </Box>
                    <StateChip state={audit.endpointStates[i]} palette={palette} />
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Panel>

        {endpoint ? (
        <Panel sx={{ position: 'sticky', top: 96 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <MethodBadge method={endpoint.method} palette={palette} />
              <StateChip state={endpointState} palette={palette} />
            </Stack>
            <Typography sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, wordBreak: 'break-all' }}>{endpoint.path}</Typography>
            <Typography variant="body1">{endpoint.summary}</Typography>
            {(pathParamsFor(endpoint.path, endpoint.pathParams).length + (endpoint.queryParams?.length ?? 0)) > 0 && (
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75}>
                {pathParamsFor(endpoint.path, endpoint.pathParams).map((p) => (
                  <Chip key={`p-${p.name}`} size="small" label={`path · ${p.name}: ${p.type}`} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
                ))}
                {(endpoint.queryParams ?? []).map((q) => (
                  <Chip key={`q-${q.name}`} size="small" variant="outlined" label={`query · ${q.name}: ${q.type}${q.required ? ' *' : ''}`}
                    sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
                ))}
              </Stack>
            )}
            <Divider />
            <CodeBlock palette={palette} label={T.curl}
              code={`curl -X ${endpoint.method} "${requestUrl(endpoint)}" \\\n${endpoint.headers.map((h) => `  -H "${h}: ${h === 'Authorization' ? 'Bearer $TOKEN' : '$(uuidgen)'}"`).join(' \\\n')}${endpoint.body ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(endpoint.body)}'` : ''}`} />
            <CodeBlock palette={palette} label={T.response}
              code={JSON.stringify({ success: endpointState !== 'error', data: endpoint.response ?? endpoint.body ?? {}, meta: {}, errors: [] }, null, 2)} maxHeight={220} />
            {audit.findings.some((f) => f.epIndex === selectedEndpoint) && (
              <Button variant="outlined" endIcon={<ArrowRight size={16} />} onClick={() => setView('audit')}
                sx={{ alignSelf: 'flex-start', borderColor: 'divider', color: 'text.primary', fontWeight: 800 }}>
                {T.viewAudit} · {audit.findings.filter((f) => f.epIndex === selectedEndpoint).length}
              </Button>
            )}
          </Stack>
        </Panel>
        ) : (
        <Panel sx={{ textAlign: 'center', py: 5 }}>
          <EmptyState title="Esta API aún no tiene endpoints" hint='Agrega el primero con "Nuevo endpoint".' size={64} />
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>Agrega el primero con "Nuevo endpoint".</Typography>
        </Panel>
        )}
      </Box>
    </Stack>
  );
}
