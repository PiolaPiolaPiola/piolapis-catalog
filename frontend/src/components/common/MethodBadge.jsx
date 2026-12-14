import { Box } from '@mui/material';

export function MethodBadge({ method, palette }) {
  const m = palette.methods[method];
  return (
    <Box component="span" sx={{
      display: 'inline-block', minWidth: 62, textAlign: 'center', px: 1, py: 0.25,
      borderRadius: '6px', fontFamily: 'JetBrains Mono, ui-monospace, monospace', fontSize: 12, fontWeight: 700,
      color: m?.c ?? palette.text, bgcolor: m?.bg ?? palette.soft, letterSpacing: '0.03em',
    }}>{method}</Box>
  );
}
