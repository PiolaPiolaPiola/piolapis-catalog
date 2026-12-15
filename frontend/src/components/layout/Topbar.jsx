import { Box, Stack, Typography, IconButton, Chip, TextField, MenuItem, Tooltip } from '@mui/material';
import { Moon, Sun, PanelLeftClose, PanelLeftOpen, Gauge } from 'lucide-react';
import { T } from '../../theme/texts.js';

export function Topbar({ view, api, score, mode, setMode, collapsed, setCollapsed, palette, projects, activeProjectId, onChangeProject }) {
  return (
    <Stack direction="row" alignItems="center" spacing={2} sx={{
      px: { xs: 2, md: 3.5 }, py: 2, minHeight: 72, borderBottom: '1px solid', borderColor: 'divider',
      position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.default',
    }}>
      <IconButton onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? T.expand : T.collapse}>
        {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
      </IconButton>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
        {/* Acento pixel: ancla visual del módulo activo. */}
        <Box aria-hidden="true" sx={{ width: 6, height: 36, flexShrink: 0, bgcolor: palette.lime }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ lineHeight: 1.15 }}>{T.nav[view]}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{T.navHint[view]}</Typography>
        </Box>
      </Stack>
      {api && (
        <Chip icon={<Gauge size={15} />} label={`${api.name} ${api.version} · ${score}/100`}
          sx={{ display: { xs: 'none', lg: 'inline-flex' }, maxWidth: 280, flexShrink: 0, fontWeight: 800, bgcolor: palette.soft, color: 'text.primary', '& .MuiChip-icon': { color: palette.brand } }} />
      )}
      {/* Grupo derecho con ancho propio: el selector tiene ancho fijo y el botón de tema nunca se encima. */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0, ml: 1 }}>
        <TextField select size="small" label="Proyecto" value={activeProjectId ?? ''} onChange={(e) => onChangeProject(e.target.value)}
          sx={{ width: 240, minWidth: 240, maxWidth: 240, flex: '0 0 240px', display: { xs: 'none', md: 'block' },
            '& .MuiSelect-select': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }}
          slotProps={{ select: { 'aria-label': 'Proyecto activo (cabecera)' } }}>
          {projects.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
        </TextField>
        <Tooltip title={mode === 'light' ? T.darkMode : T.lightMode} placement="bottom-end">
          <IconButton onClick={() => setMode(mode === 'light' ? 'dark' : 'light')} aria-label={mode === 'light' ? T.darkMode : T.lightMode}
            sx={{ flexShrink: 0, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            {mode === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );
}
