import { useState } from 'react';
import { Stack, Typography, Button, TextField, Alert, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';

export function NewProjectDialog({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!name.trim()) {
      setError('Escribe un nombre para el proyecto.');
      return;
    }
    onCreate({ name: name.trim(), description: description.trim() });
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="new-project-title"
      slotProps={{ paper: { sx: { borderRadius: '18px', bgcolor: 'background.paper', backgroundImage: 'none' } } }}>
      <DialogTitle id="new-project-title" sx={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 }}>Nuevo proyecto</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>}
          <TextField label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} autoFocus
            placeholder="Ej. Clínica Sonrisa Azul" helperText="Así se verá en la barra superior y en el menú." />
          <TextField label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} multiline rows={3}
            placeholder="¿Qué sistema documentas y quién lo usa?" helperText="Opcional. Ayuda a quien llegue después a entender el proyecto."
            slotProps={{ htmlInput: { maxLength: 500 } }} sx={{ '& textarea': { overflowY: 'auto' } }} />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Cada proyecto tiene sus propias APIs, entidades y estándares.
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800, color: 'text.primary' }}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={submit} sx={{ fontWeight: 800 }}>Crear proyecto</Button>
      </DialogActions>
    </Dialog>
  );
}
