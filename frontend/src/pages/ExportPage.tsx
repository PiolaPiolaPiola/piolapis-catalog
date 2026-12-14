import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, Stack, Typography } from '@mui/material';
import { ContentCopy, Download } from '@mui/icons-material';
import { TA } from '../constants/texts-audit';
import { useApis } from '../hooks/useApis';
import * as auditApi from '../services/audit-api';
import { Panel, CodeBlock } from '../components/ui';
import LoadingSpinner from '../components/LoadingSpinner';

type Format = 'openapi' | 'postman';

export default function ExportPage() {
  const { projectId, apiId } = useParams<{ projectId: string; apiId: string }>();
  const { apis, loading } = useApis(projectId, 1, 100);
  const [format, setFormat] = useState<Format>('openapi');
  const [preview, setPreview] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!apiId) return;
    let active = true;
    setPreviewError(false);
    fetch(auditApi.exportUrl(apiId, format))
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.text();
      })
      .then((text) => {
        if (active) setPreview(text);
      })
      .catch(() => {
        if (active) setPreviewError(true);
      });
    return () => {
      active = false;
    };
  }, [apiId, format]);

  if (loading) return <LoadingSpinner />;
  const api = apis.find((a) => a.id === apiId);

  const copy = async () => {
    await navigator.clipboard.writeText(preview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Stack spacing={2.5}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
        {(['openapi', 'postman'] as Format[]).map((key) => {
          const selected = key === format;
          const info = TA.exportPage.formats[key];
          return (
            <Panel
              key={key}
              component="button"
              onClick={() => setFormat(key)}
              aria-pressed={selected}
              sx={{
                all: 'unset', boxSizing: 'border-box', cursor: 'pointer', p: 2.5, borderRadius: '16px',
                border: '2px solid', borderColor: selected ? 'primary.main' : 'divider',
                boxShadow: selected ? '4px 4px 0 0 #ABFE18' : 'none',
              }}
            >
              <Typography variant="h6">{info.title}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{info.desc}</Typography>
            </Panel>
          );
        })}
      </Box>

      <Panel>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1.5} sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h6">{TA.exportPage.preview}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{api?.name ?? ''}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ContentCopy />} onClick={copy} disabled={!preview}
              sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>
              {copied ? TA.exportPage.copied : TA.exportPage.copy}
            </Button>
            <Button variant="contained" startIcon={<Download />} href={auditApi.exportUrl(apiId ?? '', format)} sx={{ fontWeight: 800 }}>
              {TA.exportPage.download}
            </Button>
          </Stack>
        </Stack>
        {previewError ? (
          <Typography color="error">{TA.exportPage.loadError}</Typography>
        ) : (
          <CodeBlock code={preview || '…'} maxHeight={560} />
        )}
      </Panel>
    </Stack>
  );
}
