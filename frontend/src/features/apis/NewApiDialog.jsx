import { useState } from 'react';
import { ApiError } from '../../api/http.js';
import { Box, Stack, Typography, Button, IconButton, TextField, MenuItem, ToggleButton, ToggleButtonGroup, Alert, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Plus, Trash, Upload } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { Panel } from '../../components/common/Panel.jsx';
import { normBase, apiPrefix, emptyEndpointDraft } from '../../lib/endpoints.js';
import { EndpointFields } from '../endpoints/EndpointFields.jsx';

/* ------------------------------------------------------------------ *
 * Modal: Nueva API (general del servicio + endpoints opcionales)
 * ------------------------------------------------------------------ */
export function NewApiDialog({ open, onClose, onCreate, palette, entities = [], std }) {
  const empty = { name: '', version: '', owner: '', protocol: 'REST', basePath: '', contract: '', adr: '' };
  const [mode, setMode] = useState('contract');
  const [form, setForm] = useState(empty);
  const [endpoints, setEndpoints] = useState([emptyEndpointDraft('POST')]);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const version = form.version.trim() || 'v1';
  const basePath = normBase(form.basePath);
  const prefix = apiPrefix(version, basePath, std?.prefix);

  const readFile = async (file, field) => {
    const text = await file.text();
    setForm((f) => ({ ...f, [field]: text }));
  };

  const submit = async () => {
    setError('');
    const errors = {};
    if (!form.name.trim()) errors.name = 'Escribe el nombre de la API.';
    if (!form.owner.trim()) errors.owner = 'Escribe quién responde por la API.';
    if (mode === 'contract' && !form.contract.trim()) errors.contract = 'Pega o sube el contrato OpenAPI.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    const common = {
      name: form.name.trim(),
      version: form.version.trim(),
      owner: form.owner.trim(),
      protocol: form.protocol,
      adr: form.adr,
    };
    const input = mode === 'contract'
      ? { mode: 'contract', ...common, contract: form.contract }
      : { mode: 'data', ...common, basePath, endpoints };
    try {
      await onCreate(input);
      setForm(empty);
      setEndpoints([emptyEndpointDraft('POST')]);
      onClose();
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fields).length) setFieldErrors(e.fields);
      else setError(e instanceof ApiError ? e.message : 'No pudimos crear la API.');
    }
  };

  const uploadButton = (label, accept, field) => (
    <Button component="label" variant="outlined" startIcon={<Upload size={16} />}
      sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', alignSelf: 'flex-start' }}>
      {label}
      <input hidden type="file" accept={accept} onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0], field)} />
    </Button>
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="new-api-title"
      slotProps={{ paper: { sx: { borderRadius: '18px', bgcolor: 'background.paper', backgroundImage: 'none' } } }}>
      <DialogTitle id="new-api-title" sx={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 }}>{T.newApi}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.25}>
          {error && <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>}

          <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800, mb: -1 }}>Servicio (contenedor)</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5 }}>
            <TextField label="Nombre de la API" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={!!fieldErrors.name} placeholder="Ej. Citas"
              helperText={fieldErrors.name ?? 'Cómo se llamará en el catálogo.'} />
            <TextField label="Versión" value={form.version} placeholder="v1" error={!!fieldErrors.version}
              helperText={fieldErrors.version ?? 'Va en la ruta, por ejemplo /api/v1.'} onChange={(e) => setForm({ ...form, version: e.target.value })} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField label="Dueño" required value={form.owner} placeholder="Ej. Equipo de ventas de Tienda Luna" error={!!fieldErrors.owner}
              helperText={fieldErrors.owner ?? 'Quién responde por la API.'} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
            <TextField select label="Protocolo" value={form.protocol} onChange={(e) => setForm({ ...form, protocol: e.target.value })}>
              <MenuItem value="REST">REST OpenAPI 3.x · activo</MenuItem>
              <MenuItem value="GraphQL" disabled>GraphQL · Próximamente</MenuItem>
              <MenuItem value="SOAP" disabled>SOAP · Próximamente</MenuItem>
            </TextField>
          </Box>
          <TextField label="Ruta base" value={form.basePath} placeholder="/payments" error={!!fieldErrors.basePath}
            helperText={fieldErrors.basePath ?? `Opcional. Prefijo de todos los endpoints creados aquí: ${prefix}. Puedes omitir la barra inicial.`}
            onChange={(e) => setForm({ ...form, basePath: e.target.value })}
            slotProps={{ input: { sx: { fontFamily: 'JetBrains Mono, monospace' } } }} />

          <ToggleButtonGroup exclusive value={mode} onChange={(_, v) => v && setMode(v)} aria-label="Flujo de creación" fullWidth>
            <ToggleButton value="contract" sx={{ fontWeight: 800, textTransform: 'none' }}>Contract-First · OpenAPI</ToggleButton>
            <ToggleButton value="data" sx={{ fontWeight: 800, textTransform: 'none' }}>Data-First · Endpoints</ToggleButton>
          </ToggleButtonGroup>

          {mode === 'contract' ? (
            <Box>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Contrato OpenAPI (JSON o YAML)</Typography>
                {uploadButton('Subir archivo', '.json,.yaml,.yml', 'contract')}
              </Stack>
              <TextField multiline rows={6} fullWidth placeholder={'openapi: "3.1.0"\ninfo:\n  title: ...'} value={form.contract}
                error={!!fieldErrors.contract} helperText={fieldErrors.contract}
                onChange={(e) => setForm({ ...form, contract: e.target.value })}
                slotProps={{ input: { sx: { fontFamily: 'JetBrains Mono, monospace', fontSize: 13 } } }} />
            </Box>
          ) : (
            <Stack spacing={2}>
              {endpoints.map((d, i) => (
                <Panel key={i} sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Endpoint {i + 1}</Typography>
                    {endpoints.length > 1 && (
                      <IconButton size="small" aria-label={`Quitar endpoint ${i + 1}`}
                        onClick={() => setEndpoints(endpoints.filter((_, j) => j !== i))}>
                        <Trash size={16} />
                      </IconButton>
                    )}
                  </Stack>
                  <EndpointFields d={d} setD={(nd) => setEndpoints(endpoints.map((x, j) => (j === i ? nd : x)))}
                    entities={entities} std={std} prefix={prefix} palette={palette} />
                </Panel>
              ))}
              <Button variant="outlined" startIcon={<Plus size={16} />} onClick={() => setEndpoints([...endpoints, emptyEndpointDraft('GET')])}
                sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', alignSelf: 'flex-start' }}>
                Agregar otro endpoint
              </Button>
            </Stack>
          )}

          <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Documento ADR.md</Typography>
              {uploadButton('Subir archivo', '.md,.txt', 'adr')}
            </Stack>
            <TextField multiline rows={4} fullWidth placeholder="# ADR-001: ..." value={form.adr}
              error={!!fieldErrors.adr} helperText={fieldErrors.adr}
              onChange={(e) => setForm({ ...form, adr: e.target.value })}
              slotProps={{ htmlInput: { maxLength: 5000 }, input: { sx: { fontFamily: 'JetBrains Mono, monospace', fontSize: 13 } } }} />
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800, color: 'text.primary' }}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={submit} sx={{ fontWeight: 800 }}>Crear y auditar</Button>
      </DialogActions>
    </Dialog>
  );
}
