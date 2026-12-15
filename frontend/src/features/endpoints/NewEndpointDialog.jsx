import { useEffect, useState } from 'react';
import { ApiError } from '../../api/http.js';
import { Box, Stack, Button, ToggleButton, ToggleButtonGroup, Alert, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { CodeBlock } from '../../components/common/CodeBlock.jsx';
import { apiPrefix, emptyEndpointDraft } from '../../lib/endpoints.js';
import { EndpointFields } from './EndpointFields.jsx';
import * as catalog from '../../api/catalog.js';

export function NewEndpointDialog({ onClose, api, entities, std, onCreate, palette }) {
  const prefix = apiPrefix(api.version, api.basePath, std?.prefix);
  const [d, setD] = useState(emptyEndpointDraft('POST'));
  const [format, setFormat] = useState('openapi');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [preview, setPreview] = useState({ content: '', label: '' });

  // Debounced preview: the backend builds the document for the candidate endpoint.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      catalog.previewEndpoint(api.id, d, format)
        .then((doc) => { if (!cancelled) setPreview({ content: doc.content, label: doc.label }); })
        .catch((e) => { if (!cancelled) setPreview({ content: e.message, label: 'error' }); });
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [api.id, d, format]);

  const submit = async () => {
    setError('');
    setFieldErrors({});
    try {
      await onCreate(d);
      onClose();
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fields).length) setFieldErrors(e.fields);
      else setError(e instanceof ApiError ? e.message : 'No pudimos agregar el endpoint.');
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="new-endpoint-title"
      slotProps={{ paper: { sx: { borderRadius: '18px', backgroundImage: 'none' } } }}>
      <DialogTitle id="new-endpoint-title" sx={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 }}>
        Nuevo endpoint · {api.name}
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 3 }}>
          <Stack spacing={2}>
            {error && <Alert severity="error" sx={{ borderRadius: '12px' }}>{error}</Alert>}
            <EndpointFields d={d} setD={setD} entities={entities} std={std} prefix={prefix} palette={palette} errors={fieldErrors} />
          </Stack>
          <Stack spacing={1.5}>
            <ToggleButtonGroup exclusive size="small" value={format} onChange={(_, v) => v && setFormat(v)} aria-label="Formato de vista previa">
              <ToggleButton value="openapi" sx={{ fontWeight: 800, textTransform: 'none' }}>OpenAPI 3.1</ToggleButton>
              <ToggleButton value="postman" sx={{ fontWeight: 800, textTransform: 'none' }}>Postman</ToggleButton>
              <ToggleButton value="guide" sx={{ fontWeight: 800, textTransform: 'none' }}>Guía cURL</ToggleButton>
            </ToggleButtonGroup>
            <CodeBlock palette={palette} label={preview.label} code={preview.content} maxHeight={560} />
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800, color: 'text.primary' }}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={submit} sx={{ fontWeight: 800 }}>Agregar al contrato</Button>
      </DialogActions>
    </Dialog>
  );
}
