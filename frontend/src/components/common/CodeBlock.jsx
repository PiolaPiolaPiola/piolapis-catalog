import { Box } from '@mui/material';

export function CodeBlock({ code, palette, label, maxHeight = 360 }) {
  return (
    <Box sx={{ borderRadius: '12px', bgcolor: palette.vault, color: palette.codeText, overflow: 'hidden', border: `1px solid ${palette.line}` }}>
      {label && <Box sx={{ px: 2, py: 0.75, fontSize: 12, fontWeight: 800, opacity: 0.8, borderBottom: `1px solid ${palette.line}33` }}>{label}</Box>}
      <Box component="pre" sx={{ m: 0, p: 2, overflow: 'auto', maxHeight, fontFamily: 'JetBrains Mono, ui-monospace, monospace', fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre' }}>{code}</Box>
    </Box>
  );
}
