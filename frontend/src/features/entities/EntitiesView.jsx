import { useState } from 'react';
import { FIELD_TYPES } from '../../constants.js';
import { Box, Stack, Typography, Button, IconButton, Chip, TextField, MenuItem, ToggleButton, ToggleButtonGroup, Table, TableBody, TableCell, TableHead, TableRow, Alert } from '@mui/material';
import { Sparkles, Plus, Trash } from 'lucide-react';
import { Panel } from '../../components/common/Panel.jsx';
import { KIND_LABELS, KIND_EXAMPLES } from './entityKinds.js';

export function EntitiesView({ entities, palette, onToast, actions }) {
  const [kind, setKind] = useState('ddl');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [changes, setChanges] = useState([]);
  const [newName, setNewName] = useState('');
  const [drafts, setDrafts] = useState({});

  const extract = async () => {
    setError('');
    try {
      const result = await actions.importEntities(kind, text);
      setChanges(result.log);
      onToast(`${result.extracted} entidades extraídas y normalizadas`);
    } catch (e) {
      setError(e.message);
    }
  };

  const addEntity = async () => {
    const name = newName.trim();
    if (!name) return;
    try {
      await actions.createEntity(name);
      setNewName('');
    } catch (e) {
      onToast(e.message);
    }
  };

  const removeEntity = (id) => actions.deleteEntity(id).catch((e) => onToast(e.message));
  const removeField = (en, fieldName) => actions.removeField(en.id, fieldName).catch((e) => onToast(e.message));

  const addField = async (en) => {
    const d = drafts[en.id] ?? { name: '', type: 'string' };
    if (!d.name.trim()) return;
    try {
      await actions.addField(en.id, d.name.trim(), d.type);
      setDrafts({ ...drafts, [en.id]: { name: '', type: 'string' } });
    } catch (e) {
      onToast(e.message);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Chip size="small" label="Extracción: backend (analizador DDL, Mermaid y DBML)" sx={{ fontWeight: 800, bgcolor: palette.aiSoft, color: palette.ai }} />
        <Chip size="small" label="Persistencia: PostgreSQL (Amazon RDS)" sx={{ fontWeight: 800, bgcolor: palette.soft, color: 'text.primary' }} />
      </Stack>

      <Panel>
        <Typography variant="h6">Importar modelo</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
          Pega un modelo entidad-relación. Los campos se normalizan según las reglas activas de Estándares.
        </Typography>
        <Stack spacing={2}>
          <ToggleButtonGroup exclusive size="small" value={kind} onChange={(_, v) => v && setKind(v)} aria-label="Formato del modelo">
            {Object.entries(KIND_LABELS).map(([k, label]) => (
              <ToggleButton key={k} value={k} sx={{ fontWeight: 800, textTransform: 'none', px: 2 }}>{label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
          <TextField multiline rows={8} fullWidth value={text} onChange={(e) => setText(e.target.value)}
            placeholder={KIND_EXAMPLES[kind]} aria-label="Modelo entidad-relación"
            slotProps={{ input: { sx: { fontFamily: 'JetBrains Mono, monospace', fontSize: 13 } } }} />
          {error && <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>}
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={() => setText(KIND_EXAMPLES[kind])}
              sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>Cargar ejemplo</Button>
            <Button variant="contained" color="primary" disabled={!text.trim()} startIcon={<Sparkles size={16} />} onClick={extract}
              sx={{ fontWeight: 800 }}>Extraer y normalizar</Button>
          </Stack>
          {changes.length > 0 && (
            <Box sx={{ p: 2, borderRadius: '12px', bgcolor: palette.bg2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>Normalizaciones aplicadas · {changes.length}</Typography>
              {changes.map((c, i) => (
                <Typography key={i} variant="body2" sx={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12.5 }}>{c}</Typography>
              ))}
            </Box>
          )}
        </Stack>
      </Panel>

      <Panel>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between">
          <Box>
            <Typography variant="h6">Diccionario · {entities.length} entidades</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Campos reutilizables para request y response bodies.</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <TextField placeholder="Ej. Paciente" value={newName} onChange={(e) => setNewName(e.target.value)} sx={{ width: 200 }}
              slotProps={{ htmlInput: { 'aria-label': 'Nombre de la nueva entidad' } }} />
            <Button variant="outlined" startIcon={<Plus size={16} />} onClick={addEntity}
              sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', whiteSpace: 'nowrap' }}>Crear entidad</Button>
          </Stack>
        </Stack>
      </Panel>

      {entities.map((en) => {
        const d = drafts[en.id] ?? { name: '', type: 'string' };
        return (
          <Panel key={en.id} sx={{ p: 0, overflow: 'hidden' }}>
            <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap" useFlexGap
              sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" sx={{ fontSize: 18 }}>{en.name}</Typography>
              <Chip size="small" label={en.table} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
              <Chip size="small" label={en.source === 'manual' ? 'Manual' : en.source.toUpperCase()} sx={{ fontWeight: 800, bgcolor: palette.soft }} />
              <Box sx={{ flex: 1 }} />
              <IconButton size="small" aria-label={`Eliminar entidad ${en.name}`} onClick={() => removeEntity(en.id)}>
                <Trash size={16} />
              </IconButton>
            </Stack>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small" aria-label={`Campos de ${en.name}`}>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'background.default' }}>
                    {['Campo', 'Tipo', 'Requerido', 'PK / FK', 'Descripción', ''].map((h, i) => (
                      <TableCell key={i} sx={{ fontWeight: 800 }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {en.fields.map((f) => (
                    <TableRow key={f.name} hover>
                      <TableCell sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{f.name}</TableCell>
                      <TableCell><Chip size="small" label={f.type} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} /></TableCell>
                      <TableCell>{f.required ? 'Sí' : 'No'}</TableCell>
                      <TableCell>{[f.pk && 'PK', f.fk && 'FK'].filter(Boolean).join(' · ') || '—'}</TableCell>
                      <TableCell sx={{ color: 'text.secondary', maxWidth: 260 }}>{f.description || '—'}</TableCell>
                      <TableCell>
                        <IconButton size="small" aria-label={`Quitar ${f.name}`} onClick={() => removeField(en, f.name)}>
                          <Trash size={15} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
                        <TextField placeholder="ej. fecha_nacimiento" value={d.name} sx={{ flex: 1 }} title="Solo letras, números y guion bajo. No empieza con número."
                          onChange={(e) => setDrafts({ ...drafts, [en.id]: { ...d, name: e.target.value } })}
                          slotProps={{ htmlInput: { 'aria-label': `Nombre del campo nuevo en ${en.name}` } }} />
                        <TextField select value={d.type} sx={{ width: 160 }}
                          onChange={(e) => setDrafts({ ...drafts, [en.id]: { ...d, type: e.target.value } })}
                          slotProps={{ select: { 'aria-label': 'Tipo del campo nuevo' } }}>
                          {FIELD_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                        </TextField>
                        <Button size="small" variant="outlined" startIcon={<Plus size={15} />} onClick={() => addField(en)}
                          sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary', whiteSpace: 'nowrap' }}>Agregar campo</Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Panel>
        );
      })}
    </Stack>
  );
}
