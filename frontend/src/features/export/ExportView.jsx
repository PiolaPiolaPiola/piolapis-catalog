import { useEffect, useState } from 'react';
import { Box, Stack, Typography, Paper, Button, Chip, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Boxes, Download, Sparkles, Copy, Braces } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { Panel } from '../../components/common/Panel.jsx';
import { CodeBlock } from '../../components/common/CodeBlock.jsx';
import * as catalog from '../../api/catalog.js';

/* ------------------------------------------------------------------ *
 * Vista 4: Exportador
 * ------------------------------------------------------------------ */
export function ExportView({ api, palette, onToast }) {
  const [format, setFormat] = useState('postman');
  const [yamlOut, setYamlOut] = useState(true);
  const [doc, setDoc] = useState({ content: '', filename: '', mime: 'text/plain', label: '' });

  useEffect(() => {
    let cancelled = false;
    catalog.exportApi(api.id, format, yamlOut ? 'yaml' : 'json')
      .then((result) => { if (!cancelled) setDoc(result); })
      .catch((e) => { if (!cancelled) onToast(e.message); });
    return () => { cancelled = true; };
  }, [api.id, format, yamlOut]); // eslint-disable-line react-hooks/exhaustive-deps

  const { content, filename, mime, label } = doc;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      /* sin portapapeles disponible: el aviso se muestra igual */
    }
    onToast(T.copied);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack spacing={2.5}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{T.exportHint}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
        {Object.entries(T.formats).map(([key, f]) => {
          const active = format === key;
          const Icon = key === 'postman' ? Braces : key === 'openapi' ? Boxes : Sparkles;
          return (
            <Paper key={key} component="button" type="button" aria-pressed={active} onClick={() => setFormat(key)} variant="outlined"
              sx={{
                all: 'unset', boxSizing: 'border-box', cursor: 'pointer', p: 2.25, borderRadius: '16px', bgcolor: 'background.paper',
                border: '2px solid', borderColor: active ? palette.lime : 'divider',
                boxShadow: active ? `4px 4px 0 0 ${palette.lime}` : 'none',
                transition: 'transform .15s ease, box-shadow .15s ease',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: `4px 4px 0 0 ${palette.line}` },
                '&:active': { transform: 'translateY(0)' },
                '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 3 },
              }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: palette.soft, display: 'grid', placeItems: 'center' }}>
                  <Icon size={20} color={palette.brand} aria-hidden="true" />
                </Box>
                <Typography variant="caption" sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'text.secondary' }}>{f.ext}</Typography>
              </Stack>
              <Typography variant="h6" sx={{ mt: 1.5, fontSize: 18 }}>{f.title}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{f.desc}</Typography>
            </Paper>
          );
        })}
      </Box>

      <Panel sx={{ p: 0, overflow: 'hidden' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1.5}
          sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Typography variant="h6" sx={{ fontSize: 17 }}>{T.preview}</Typography>
            <Chip size="small" label={label} sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }} />
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            {format === 'openapi' && (
              <ToggleButtonGroup exclusive size="small" value={yamlOut ? 'yaml' : 'json'} onChange={(_, v) => v && setYamlOut(v === 'yaml')} aria-label={T.openApiFormat}>
                <ToggleButton value="yaml" sx={{ fontWeight: 800, textTransform: 'none' }}>YAML</ToggleButton>
                <ToggleButton value="json" sx={{ fontWeight: 800, textTransform: 'none' }}>JSON</ToggleButton>
              </ToggleButtonGroup>
            )}
            <Button size="small" variant="outlined" startIcon={<Copy size={15} />} onClick={copy}
              sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>{T.copy}</Button>
            <Button size="small" variant="contained" color="primary" startIcon={<Download size={15} />} onClick={download} sx={{ fontWeight: 800 }}>{T.download}</Button>
          </Stack>
        </Stack>
        <Box sx={{ p: 2 }}>
          <CodeBlock palette={palette} code={content} maxHeight={480} />
        </Box>
      </Panel>
    </Stack>
  );
}
