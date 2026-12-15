import { Box, Stack, Typography, Chip } from '@mui/material';
import { Star } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { Panel } from '../common/Panel.jsx';
import { PiolaInspector } from './PiolaInspector.jsx';

export function PiolaBadgesPanel({ audit, palette }) {
  const level = audit.level;
  const badges = audit.badges;
  const unlocked = badges.filter((b) => b.ok).length;
  return (
    <Panel>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ sm: 'center' }}>
        <Stack alignItems="center" spacing={0.75} sx={{ minWidth: 150 }}>
          <PiolaInspector level={level} size={96} />
          <Typography variant="caption" sx={{ fontWeight: 800, textAlign: 'center' }}>PiolaInspector · {T.levels[level]}</Typography>
        </Stack>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Insignias · {unlocked}/{badges.length}</Typography>
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mt: 1 }}>
            {badges.map((b) => (
              <Chip key={b.key} icon={<Star size={14} />} label={b.label}
                sx={{
                  fontWeight: 800, bgcolor: b.ok ? palette.soft : 'action.hover', color: b.ok ? 'text.primary' : 'text.secondary',
                  opacity: b.ok ? 1 : 0.55, '& .MuiChip-icon': { color: b.ok ? palette.brand : 'text.secondary' },
                }} />
            ))}
          </Stack>
        </Box>
      </Stack>
    </Panel>
  );
}
