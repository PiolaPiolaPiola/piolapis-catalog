import { useState } from 'react';
import { FIELD_TYPES, HTTP_METHODS } from '../../constants.js';
import { Box, Stack, Typography, Button, IconButton, Chip, Switch, TextField, MenuItem, Alert, Divider, FormControlLabel } from '@mui/material';
import { Plus, Trash } from 'lucide-react';
import { METHOD_BODY, DEFAULT_STATUS, pathParamsFor, sampleValue } from '../../lib/endpoints.js';
import { FieldPicker } from './FieldPicker.jsx';

/* Campos de un endpoint: método, ruta, request/response según el método, y parámetros. */
export function EndpointFields({ d, setD, entities, std, prefix, palette, errors = {} }) {
  const [qDraft, setQDraft] = useState({ name: '', type: 'string' });
  const set = (patch) => setD({ ...d, ...patch });
  const bodyOn = METHOD_BODY[d.method];
  const respOn = Number(d.status) !== 204;
  const pathParams = pathParamsFor(`${prefix}${d.path}`, d.pathParams);
  const isList = !/\{\w+\}\s*$/.test(d.path);

  const changeMethod = (m) => {
    let queryParams = d.queryParams;
    if (m === 'GET' && isList && queryParams.length === 0) {
      queryParams = [
        { name: std.pageParam, type: 'integer', required: false, example: 1 },
        { name: std.sizeParam, type: 'integer', required: false, example: std.defaultSize },
      ];
    }
    set({
      method: m,
      status: DEFAULT_STATUS[m],
      queryParams,
      ...(METHOD_BODY[m] ? {} : { reqEntity: '', reqFields: [] }),
    });
  };

  const setPathType = (name, type) => set({
    pathParams: [...d.pathParams.filter((p) => p.name !== name), { name, type, required: true }],
  });
  const addQuery = (q) => {
    const name = q.name.trim();
    if (!name) return;
    set({
      queryParams: [
        ...d.queryParams.filter((x) => x.name !== name),
        { name, type: q.type, required: !!q.required, example: q.example ?? sampleValue(q.type) },
      ],
    });
  };
  const updateQuery = (name, patch) => set({ queryParams: d.queryParams.map((x) => (x.name === name ? { ...x, ...patch } : x)) });
  const removeQuery = (name) => set({ queryParams: d.queryParams.filter((x) => x.name !== name) });

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '130px minmax(0, 1fr)', gap: 1.5 }}>
        <TextField select label="Método" value={d.method} onChange={(e) => changeMethod(e.target.value)}>
          {HTTP_METHODS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
        </TextField>
        <TextField label="Ruta relativa" required value={d.path} placeholder="/{paymentId}" error={!!errors.path}
          helperText={errors.path ?? `Usa {nombre} para parámetros de ruta. Ruta completa: ${prefix}${d.path}`}
          onChange={(e) => set({ path: e.target.value })}
          slotProps={{ input: { sx: { fontFamily: 'JetBrains Mono, monospace' } } }} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5 }}>
        <TextField label="Resumen" required value={d.summary} placeholder="Ej. Crear una cita" error={!!errors.summary}
          helperText={errors.summary ?? 'Una frase que explique qué hace.'} onChange={(e) => set({ summary: e.target.value })} />
        <TextField select label="Código HTTP" value={d.status} helperText="Código de éxito que devuelve." onChange={(e) => set({ status: Number(e.target.value) })}>
          {[200, 201, 202, 204].map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
      </Box>

      <Divider />
      {bodyOn ? (
        <FieldPicker label="Request body" entities={entities} entityName={d.reqEntity}
          onEntity={(n) => set({ reqEntity: n, reqFields: entities.find((en) => en.name === n)?.fields.map((f) => f.name) ?? [] })}
          names={d.reqFields} onNames={(v) => set({ reqFields: v })} />
      ) : (
        <Alert severity="info" sx={{ borderRadius: '12px' }}>GET y DELETE no envían cuerpo de petición.</Alert>
      )}
      {respOn ? (
        <FieldPicker label="Response body (data)" entities={entities} entityName={d.resEntity}
          onEntity={(n) => set({ resEntity: n, resFields: entities.find((en) => en.name === n)?.fields.map((f) => f.name) ?? [] })}
          names={d.resFields} onNames={(v) => set({ resFields: v })} />
      ) : (
        <Alert severity="info" sx={{ borderRadius: '12px' }}>Código 204: la respuesta no lleva contenido.</Alert>
      )}

      <Divider />
      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Parámetros</Typography>
      <Stack spacing={1.25}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Path params</Typography>
        {pathParams.length === 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Sin parámetros de ruta. Escribe un nombre entre llaves en la ruta para crearlo.</Typography>
        )}
        {pathParams.map((p) => (
          <Stack key={p.name} direction="row" spacing={1} alignItems="center">
            <Chip size="small" label={`{${p.name}}`} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
            <TextField select value={p.type} sx={{ width: 150 }} onChange={(e) => setPathType(p.name, e.target.value)}
              slotProps={{ select: { 'aria-label': `Tipo de ${p.name}` } }}>
              {FIELD_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <Chip size="small" label="Obligatorio" sx={{ fontWeight: 800, bgcolor: palette.soft }} />
          </Stack>
        ))}
      </Stack>

      <Stack spacing={1.25}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Query params</Typography>
        {d.queryParams.map((q) => (
          <Stack key={q.name} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
            <Chip size="small" label={q.name} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
            <TextField select value={q.type} sx={{ width: 150 }} onChange={(e) => updateQuery(q.name, { type: e.target.value })}
              slotProps={{ select: { 'aria-label': `Tipo de ${q.name}` } }}>
              {FIELD_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <TextField value={q.example ?? ''} placeholder="ejemplo" sx={{ flex: 1 }}
              onChange={(e) => updateQuery(q.name, { example: e.target.value })} />
            <FormControlLabel sx={{ m: 0 }}
              control={<Switch size="small" checked={!!q.required} onChange={(e) => updateQuery(q.name, { required: e.target.checked })} />}
              label={<Typography variant="caption" sx={{ fontWeight: 800 }}>Obligatorio</Typography>} />
            <IconButton size="small" aria-label={`Quitar ${q.name}`} onClick={() => removeQuery(q.name)}>
              <Trash size={15} />
            </IconButton>
          </Stack>
        ))}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
          <TextField placeholder="nombre_del_parametro" value={qDraft.name} sx={{ flex: 1 }}
            onChange={(e) => setQDraft({ ...qDraft, name: e.target.value })}
            slotProps={{ htmlInput: { 'aria-label': 'Nombre del query param nuevo' } }} />
          <TextField select value={qDraft.type} sx={{ width: 150 }} onChange={(e) => setQDraft({ ...qDraft, type: e.target.value })}
            slotProps={{ select: { 'aria-label': 'Tipo del query param nuevo' } }}>
            {FIELD_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
          <Button size="small" variant="outlined" startIcon={<Plus size={15} />}
            onClick={() => { addQuery({ ...qDraft, required: false }); setQDraft({ name: '', type: 'string' }); }}
            sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', whiteSpace: 'nowrap' }}>Agregar</Button>
        </Stack>
        <TextField select label="Importar campo de una entidad" value=""
          onChange={(e) => {
            const [entityName, fieldName] = e.target.value.split('.');
            const f = entities.find((en) => en.name === entityName)?.fields.find((x) => x.name === fieldName);
            if (f) addQuery({ name: f.name, type: f.type, required: false });
          }}>
          {entities.flatMap((en) => en.fields.map((f) => (
            <MenuItem key={`${en.name}.${f.name}`} value={`${en.name}.${f.name}`}>{en.name} · {f.name} ({f.type})</MenuItem>
          )))}
        </TextField>
      </Stack>
    </Stack>
  );
}
