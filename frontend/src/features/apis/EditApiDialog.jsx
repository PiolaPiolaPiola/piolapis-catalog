import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';

// Edits the API's own data. Version and base path are part of every endpoint's path, so they stay fixed.
export function EditApiDialog({ api, onClose, onSave }) {
  const [name, setName] = useState(api.name);
  const [owner, setOwner] = useState(api.owner ?? '');
  const [adr, setAdr] = useState(Array.isArray(api.adr) ? api.adr.join('\n') : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave({ name: name.trim(), owner: owner.trim(), adr: adr.trim() === '(sin ADR.md cargado)' ? '' : adr });
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Editar API</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="Nombre" value={name} onChange={(e) => setName(e.target.value)} required fullWidth />
          <TextField label="Responsable" value={owner} onChange={(e) => setOwner(e.target.value)} fullWidth
            placeholder="Ej. Equipo de almacén de Ferretería El Clavo" helperText="Quién responde por esta API." />
          <TextField label="Decisiones de arquitectura (ADR)" value={adr} onChange={(e) => setAdr(e.target.value)}
            multiline rows={4} fullWidth slotProps={{ htmlInput: { maxLength: 5000 } }} placeholder={"# ADR-001: Usar UUID como identificador\n\nDecidimos..."} helperText="Decisiones de arquitectura en Markdown. Una por línea o en bloque." />
          <TextField label="Versión y ruta base" value={`${api.version} ${api.basePath === '/' ? '' : api.basePath}`.trim()}
            disabled fullWidth helperText="No se pueden cambiar: forman parte de la ruta de cada endpoint." />
          {error && <TextField value={error} error fullWidth disabled />}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800 }}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={submit} disabled={saving || !name.trim()} sx={{ fontWeight: 800 }}>
          {saving ? 'Guardando…' : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
