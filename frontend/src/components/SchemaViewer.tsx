import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { T } from '../constants/texts';

interface Props {
  label: string;
  value: unknown;
}

// Renders any JSON value as a collapsible tree, with a button that copies the JSON.
export default function SchemaViewer({ label, value }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(value, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Box sx={{ border: '1px solid var(--color-border)', borderRadius: 1, p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle2">{label}</Typography>
        <Button size="small" onClick={copy}>
          {copied ? T.endpoints.copied : T.endpoints.copySchema}
        </Button>
      </Stack>
      <Box sx={{ fontFamily: 'monospace', fontSize: 13, mt: 1 }}>
        <Node name={null} value={value} />
      </Box>
    </Box>
  );
}

function Node({ name, value }: { name: string | null; value: unknown }) {
  const label = name !== null ? <strong>{name}: </strong> : null;

  if (value === null || typeof value !== 'object') {
    return (
      <Box sx={{ pl: name !== null ? 2 : 0 }}>
        {label}
        <span>{JSON.stringify(value)}</span>
      </Box>
    );
  }

  const entries = Object.entries(value as Record<string, unknown>);
  const kind = Array.isArray(value) ? `array[${entries.length}]` : 'object';
  return (
    <details open={name === null} style={{ paddingLeft: name !== null ? 16 : 0 }}>
      <summary>
        {label}
        <span style={{ color: 'var(--color-text-muted)' }}>{kind}</span>
      </summary>
      {entries.map(([key, child]) => (
        <Node key={key} name={key} value={child} />
      ))}
    </details>
  );
}
