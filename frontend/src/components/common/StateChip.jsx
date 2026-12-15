import { Chip } from '@mui/material';
import { CircleCheck, CircleX, TriangleExclamationPoint } from 'lucide-react';
import { T } from '../../theme/texts.js';

export function StateChip({ state, palette }) {
  const map = {
    pass: { c: palette.pass, bg: palette.passSoft, Icon: CircleCheck },
    warning: { c: palette.warn, bg: palette.warnSoft, Icon: TriangleExclamationPoint },
    error: { c: palette.error, bg: palette.errorSoft, Icon: CircleX },
  };
  const { c, bg, Icon } = map[state];
  return (
    <Chip size="small" icon={<Icon size={14} color={c} />} label={T.endpointState[state]}
      sx={{ color: c, bgcolor: bg, '& .MuiChip-icon': { color: c, ml: '6px' } }} />
  );
}
