import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

// Asks before anything is deleted. Deletions cannot be undone, so the default action is "Cancelar".
export function ConfirmDialog({ open, title, message, confirmLabel = 'Eliminar', onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800 }}>Cancelar</Button>
        <Button color="error" variant="contained" onClick={onConfirm} sx={{ fontWeight: 800 }}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
