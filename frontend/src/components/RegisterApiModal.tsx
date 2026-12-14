import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { T } from '../constants/texts';
import ErrorAlert from './ErrorAlert';
import OpenApiUploadField from './OpenApiUploadField';

interface Props {
  open: boolean;
  onClose: () => void;
  onRegister: (content: string) => Promise<void>;
}

export default function RegisterApiModal({ open, onClose, onRegister }: Props) {
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const reset = () => {
    setContent('');
    setError(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const save = async () => {
    if (!content.trim()) {
      setError({ message: T.apis.emptyContent });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onRegister(content);
      close();
    } catch (err) {
      const apiError = err as { message: string; code?: string };
      setError(apiError.code === 'DUPLICATE_API' ? { message: T.apis.duplicate, code: apiError.code } : apiError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="md">
      <DialogTitle>{T.apis.registerTitle}</DialogTitle>
      <DialogContent>
        <ErrorAlert error={error} />
        <Stack spacing={2} sx={{ mt: 1 }}>
          <OpenApiUploadField onFileLoaded={setContent} />
          <TextField
            label={T.apis.contentLabel}
            helperText={T.apis.pasteContent}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            multiline
            minRows={12}
            fullWidth
            slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: 13 } } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={busy}>
          {T.common.cancel}
        </Button>
        <Button variant="contained" onClick={save} disabled={busy}>
          {T.common.save}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
