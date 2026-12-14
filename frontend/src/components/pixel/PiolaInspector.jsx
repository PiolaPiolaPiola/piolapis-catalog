import { Box } from '@mui/material';
import { T } from '../../theme/texts.js';

/* ------------------------------------------------------------------ *
 * PiolaInspector: pollito pixel art placeholder (el arte final no está en el repo).
 * ------------------------------------------------------------------ */
export const CHICK_ROWS = [
  '....KKKK....',
  '...KBBBBK...',
  '..KBBBBBBK..',
  '..KBBEBBBKOO',
  '.KBBBBBBBBK.',
  '.KBBBBBBBBK.',
  '..KBBBBBBK..',
  '...KBBBBK...',
  '...OO..OO...',
];

export const CHICK_BODY = ['#D9DDCB', '#FFE27A', '#ABFE18', '#FED715'];

export function PiolaInspector({ level, size = 96 }) {
  const colorOf = { K: '#182806', B: CHICK_BODY[level] ?? CHICK_BODY[0], E: '#182806', O: '#FE6F0A' };
  return (
    <Box component="svg" role="img" aria-label={`PiolaInspector, ${T.levels[level]}`}
      viewBox={`0 0 12 ${CHICK_ROWS.length}`}
      sx={{ width: size, height: (size * CHICK_ROWS.length) / 12, shapeRendering: 'crispEdges', flexShrink: 0 }}>
      {CHICK_ROWS.flatMap((row, y) => [...row].map((ch, x) => (ch === '.'
        ? null
        : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colorOf[ch]} />)))}
    </Box>
  );
}
