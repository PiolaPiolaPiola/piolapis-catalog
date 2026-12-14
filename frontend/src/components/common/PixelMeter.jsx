import { Box } from '@mui/material';
import { T } from '../../theme/texts.js';

/* ------------------------------------------------------------------ *
 * Componentes compartidos
 * ------------------------------------------------------------------ */
export function PixelMeter({ value, tone, cells = 10 }) {
  const filled = Math.round((value / 100) * cells);
  return (
    <Box role="meter" aria-label={T.pixelLabel} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
      sx={{ display: 'grid', gridTemplateColumns: `repeat(${cells}, 1fr)`, gap: '3px', width: '100%' }}>
      {Array.from({ length: cells }).map((_, i) => (
        <Box key={i} sx={{
          height: 12, borderRadius: '2px',
          bgcolor: i < filled ? tone : 'action.hover',
          boxShadow: i < filled ? 'inset 0 -2px 0 rgba(0,0,0,.18)' : 'none',
          transition: 'background-color .3s ease',
        }} />
      ))}
    </Box>
  );
}
