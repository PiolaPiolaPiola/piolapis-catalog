import { useMemo, useState } from 'react';
import { Box, Stack, Typography, Paper, Button, IconButton, Chip, Tabs, Tab, Switch, TextField, MenuItem, ToggleButton, ToggleButtonGroup, Table, TableBody, TableCell, TableHead, TableRow, FormControlLabel } from '@mui/material';
import { Check, Plus, Trash } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { MethodBadge } from '../../components/common/MethodBadge.jsx';
import { Panel } from '../../components/common/Panel.jsx';
import { CodeBlock } from '../../components/common/CodeBlock.jsx';

/* ------------------------------------------------------------------ *
 * Vista 2: Configurador de estándares (borrador + guardar y re-auditar)
 * ------------------------------------------------------------------ */
export function StandardsView({ draft, setDraft, dirty, onSave, palette }) {
  const [tab, setTab] = useState(0);
  // Catálogo de códigos de error: al elegir uno se precargan HTTP y mensaje.
  const ERROR_CATALOG = [
    { code: 'VALIDATION_ERROR', status: 400, message: 'Revisa los campos marcados.' },
    { code: 'UNAUTHORIZED', status: 401, message: 'Tu sesión no es válida o expiró.' },
    { code: 'PAYMENT_DECLINED', status: 402, message: 'El pago fue rechazado por el emisor.' },
    { code: 'FORBIDDEN', status: 403, message: 'No tienes permiso para esta operación.' },
    { code: 'NOT_FOUND', status: 404, message: 'El recurso solicitado no existe.' },
    { code: 'CONFLICT', status: 409, message: 'El recurso ya existe o cambió.' },
    { code: 'RATE_LIMITED', status: 429, message: 'Demasiadas solicitudes. Intenta más tarde.' },
    { code: 'INTERNAL_ERROR', status: 500, message: 'Ocurrió un error inesperado. Intenta de nuevo.' },
  ];
  const pickCode = (i, code) => {
    const entry = ERROR_CATALOG.find((c) => c.code === code);
    if (!entry) return;
    update({ errors: draft.errors.map((x, j) => (j === i ? { ...entry } : x)) });
  };
  const update = (patch) => setDraft({ ...draft, ...patch });

  const envelopePreview = useMemo(() => {
    const obj = {};
    if (draft.envelope.success) obj.success = true;
    if (draft.envelope.data) obj.data = { id: '0b7c1e2a-7f3d-4b8e-9a51-2c6d8e1f4a90' };
    if (draft.envelope.meta) obj.meta = { page: 1, pageSize: draft.defaultSize, total: 0 };
    if (draft.envelope.errors) obj.errors = [];
    return JSON.stringify(obj, null, 2);
  }, [draft]);

  const errorPreview = JSON.stringify({
    success: false, data: null, meta: {},
    errors: [{ code: draft.errors[0]?.code ?? 'VALIDATION_ERROR', message: draft.errors[0]?.message ?? '', field: 'amount' }],
  }, null, 2);

  const fieldSample = draft.casing === 'camelCase'
    ? { createdAt: draft.dateFormat === 'ISO-8601' ? '2026-11-10T20:00:00Z' : 1762804800000, paymentId: '0b7c1e2a-…' }
    : { created_at: draft.dateFormat === 'ISO-8601' ? '2026-11-10T20:00:00Z' : 1762804800000, payment_id: '0b7c1e2a-…' };

  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} justifyContent="space-between" spacing={2}>
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 620 }}>{T.standardsHint}</Typography>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {dirty && <Chip size="small" label={T.unsaved} sx={{ fontWeight: 800, bgcolor: palette.warnSoft, color: palette.warn }} />}
          <Button variant="contained" color="primary" disabled={!dirty} startIcon={<Check size={16} />} onClick={onSave} sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
            {T.saveAudit}
          </Button>
        </Stack>
      </Stack>

      <Panel sx={{ p: 0, overflow: 'hidden' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile
          sx={{ px: 1.5, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTabs-indicator': { height: 4, borderRadius: 2, bgcolor: palette.lime } }}>
          <Tab label={T.tabRequests} />
          <Tab label={T.tabResponses} />
          <Tab label={T.tabFields} />
          <Tab label={T.tabErrors} />
        </Tabs>

        <Box role="tabpanel" sx={{ p: { xs: 2, md: 3 } }}>
          {tab === 0 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 3 }}>
              <Stack spacing={2}>
                <Typography variant="h6">{T.routePrefix}</Typography>
                <TextField label={T.routePrefix} value={draft.prefix} onChange={(e) => update({ prefix: e.target.value })} fullWidth
                  helperText="Ejemplo: /api/v1 (la versión se reemplaza por la de cada API)" />
                <Typography variant="h6" sx={{ mt: 1 }}>{T.pagination}</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <TextField label={T.pageParam} value={draft.pageParam} placeholder="page" helperText="Nombre del query param de página." onChange={(e) => update({ pageParam: e.target.value })} />
                  <TextField label={T.sizeParam} value={draft.sizeParam} placeholder="pageSize" helperText="Nombre del query param de tamaño." onChange={(e) => update({ sizeParam: e.target.value })} />
                  <TextField type="number" label={T.defaultSize} value={draft.defaultSize} onChange={(e) => update({ defaultSize: Number(e.target.value) })} />
                  <TextField type="number" label={T.maxSize} value={draft.maxSize} onChange={(e) => update({ maxSize: Number(e.target.value) })} />
                </Box>
              </Stack>
              <Stack spacing={1.25}>
                <Typography variant="h6">{T.requiredHeaders}</Typography>
                {draft.headers.map((h, i) => (
                  <Paper key={h.key} variant="outlined" sx={{ p: 1.5, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: h.required ? palette.soft : 'background.paper', borderColor: h.required ? palette.lime : 'divider' }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 14 }}>{h.key}</Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{h.desc}</Typography>
                    </Box>
                    <FormControlLabel labelPlacement="start" control={
                      <Switch checked={h.required} onChange={(e) => update({ headers: draft.headers.map((x, j) => (j === i ? { ...x, required: e.target.checked } : x)) })}
                        inputProps={{ 'aria-label': `${T.headerRequired}: ${h.key}` }} />
                    } label={<Typography variant="caption" sx={{ fontWeight: 800 }}>{h.required ? T.headerRequired : T.headerOptional}</Typography>} sx={{ m: 0 }} />
                  </Paper>
                ))}
              </Stack>
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 3 }}>
              <Stack spacing={2}>
                <Typography variant="h6">{T.envelope}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>{T.envelopeHint}</Typography>
                {['success', 'data', 'meta', 'errors'].map((k) => (
                  <Paper key={k} variant="outlined" sx={{ p: 1.5, px: 2, borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{k}</Typography>
                    <Switch checked={draft.envelope[k]} onChange={(e) => update({ envelope: { ...draft.envelope, [k]: e.target.checked } })} inputProps={{ 'aria-label': k }} />
                  </Paper>
                ))}
                <Typography variant="h6" sx={{ mt: 1 }}>{T.statusCodes}</Typography>
                {['GET', 'POST', 'PUT', 'DELETE'].map((m) => (
                  <Stack key={m} direction="row" alignItems="center" spacing={2}>
                    <MethodBadge method={m} palette={palette} />
                    <TextField select value={draft.codes[m]} onChange={(e) => update({ codes: { ...draft.codes, [m]: Number(e.target.value) } })} sx={{ width: 180 }}
                      slotProps={{ select: { 'aria-label': `HTTP ${m}` } }}>
                      {[200, 201, 202, 204].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </TextField>
                  </Stack>
                ))}
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="h6">{T.preview}</Typography>
                <CodeBlock palette={palette} label="200 · application/json" code={envelopePreview} maxHeight={420} />
              </Stack>
            </Box>
          )}

          {tab === 2 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 3 }}>
              <Stack spacing={2.25}>
                <Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>{T.casing}</Typography>
                  <ToggleButtonGroup exclusive value={draft.casing} onChange={(_, v) => v && update({ casing: v })} aria-label={T.casing} fullWidth>
                    <ToggleButton value="camelCase" sx={{ fontWeight: 800, textTransform: 'none' }}>camelCase</ToggleButton>
                    <ToggleButton value="snake_case" sx={{ fontWeight: 800, textTransform: 'none' }}>snake_case</ToggleButton>
                  </ToggleButtonGroup>
                </Box>
                <Stack direction="row" spacing={1.5}>
                  <TextField select fullWidth label={T.dateFormat} value={draft.dateFormat} onChange={(e) => update({ dateFormat: e.target.value })}>
                    <MenuItem value="ISO-8601">ISO-8601</MenuItem>
                    <MenuItem value="Unix ms">Unix (ms)</MenuItem>
                  </TextField>
                  <TextField select fullWidth label={T.idFormat} value={draft.idFormat} onChange={(e) => update({ idFormat: e.target.value })}>
                    <MenuItem value="UUID">UUID</MenuItem>
                    <MenuItem value="Entero">Entero</MenuItem>
                  </TextField>
                </Stack>
                <Paper variant="outlined" sx={{ p: 1.5, px: 2, borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{T.requireDescriptions}</Typography>
                  <Switch checked={draft.requireDescriptions} onChange={(e) => update({ requireDescriptions: e.target.checked })} inputProps={{ 'aria-label': T.requireDescriptions }} />
                </Paper>
                <Paper variant="outlined" sx={{ p: 1.5, px: 2, borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{T.requireExamples}</Typography>
                  <Switch checked={draft.requireExamples} onChange={(e) => update({ requireExamples: e.target.checked })} inputProps={{ 'aria-label': T.requireExamples }} />
                </Paper>
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="h6">{T.preview}</Typography>
                <CodeBlock palette={palette} label="{ campo: valor }"
                  code={JSON.stringify({ ...fieldSample, ...(draft.idFormat === 'Entero' ? { paymentId: 1042 } : {}) }, null, 2)} maxHeight={260} />
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {draft.requireDescriptions ? 'Cada campo debe tener descripción en OpenAPI.' : 'La descripción de campo es opcional.'}
                  {draft.requireExamples ? ' Cada campo necesita un ejemplo.' : ''}
                </Typography>
              </Stack>
            </Box>
          )}

          {tab === 3 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.2fr) minmax(0, 1fr)' }, gap: 3 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6">{T.businessErrors}</Typography>
                  <Button size="small" startIcon={<Plus size={16} />} variant="outlined"
                    onClick={() => {
                      const unused = ERROR_CATALOG.find((c) => !draft.errors.some((e) => e.code === c.code));
                      update({ errors: [...draft.errors, unused ?? { code: 'NUEVO_CODIGO', status: 400, message: 'Describe el problema.' }] });
                    }}
                    sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>{T.addError}</Button>
                </Stack>
                <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px', maxHeight: 380, overflow: 'auto' }}>
                  <Table size="small" stickyHeader aria-label={T.businessErrors}>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800, width: 90, bgcolor: 'background.default' }}>{T.colStatus}</TableCell>
                        <TableCell sx={{ fontWeight: 800, bgcolor: 'background.default' }}>{T.colCode}</TableCell>
                        <TableCell sx={{ fontWeight: 800, bgcolor: 'background.default' }}>{T.colMessage}</TableCell>
                        <TableCell width={48} sx={{ bgcolor: 'background.default' }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {draft.errors.map((er, i) => {
                        const options = ERROR_CATALOG.some((c) => c.code === er.code)
                          ? ERROR_CATALOG
                          : [...ERROR_CATALOG, { code: er.code, status: er.status, message: er.message }];
                        return (
                          <TableRow key={i} hover>
                            <TableCell>
                              <TextField variant="standard" type="number" value={er.status} fullWidth slotProps={{ input: { disableUnderline: true } }}
                                onChange={(e) => update({ errors: draft.errors.map((x, j) => (j === i ? { ...x, status: Number(e.target.value) } : x)) })} />
                            </TableCell>
                            <TableCell>
                              <TextField select variant="standard" value={er.code} fullWidth
                                slotProps={{ input: { disableUnderline: true, sx: { fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 700 } }, select: { 'aria-label': `Código ${i + 1}` } }}
                                onChange={(e) => pickCode(i, e.target.value)}>
                                {options.map((c) => <MenuItem key={c.code} value={c.code}>{c.code}</MenuItem>)}
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <TextField variant="standard" value={er.message} fullWidth slotProps={{ input: { disableUnderline: true } }}
                                onChange={(e) => update({ errors: draft.errors.map((x, j) => (j === i ? { ...x, message: e.target.value } : x)) })} />
                            </TableCell>
                            <TableCell>
                              <IconButton size="small" aria-label={`Eliminar ${er.code}`} onClick={() => update({ errors: draft.errors.filter((_, j) => j !== i) })}>
                                <Trash size={16} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </Box>
              </Stack>
              <Stack spacing={1.5}>
                <Typography variant="h6">{T.errorEnvelope}</Typography>
                <CodeBlock palette={palette} label="4xx / 5xx · application/json" code={errorPreview} maxHeight={320} />
              </Stack>
            </Box>
          )}
        </Box>
      </Panel>
    </Stack>
  );
}
