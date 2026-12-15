import { Box, Stack, Typography, IconButton, Chip, Select, MenuItem, Tooltip } from '@mui/material';
import { Moon, Sun, PanelLeftClose, PanelLeftOpen, ChevronDown } from 'lucide-react';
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
        <Chip variant="outlined" icon={<Box aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: palette.lime, ml: '12px !important' }} />}
          label={`${api.name} ${api.version} · ${score}/100`}
          sx={{ display: { xs: 'none', lg: 'inline-flex' }, maxWidth: 300, height: 36, flexShrink: 0, fontWeight: 800, borderRadius: '999px',
            bgcolor: 'background.paper', borderColor: palette.lime, color: 'text.primary' }} />
      )}
      {/* Grupo derecho con ancho propio: el selector tiene ancho fijo y el botón de tema nunca se encima. */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0, ml: 1 }}>
        {/* Selector en píldora: la etiqueta va dentro, como en la referencia. Ancho fijo. */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{
          width: 260, minWidth: 260, height: 40, px: 2, flex: '0 0 260px', display: { xs: 'none', md: 'flex' },
          border: '1px solid', borderColor: 'divider', borderRadius: '999px', bgcolor: 'background.paper', boxSizing: 'border-box',
        }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }}>Proyecto:</Typography>
          <Select variant="standard" disableUnderline value={activeProjectId ?? ''} onChange={(e) => onChangeProject(e.target.value)}
            IconComponent={ChevronDown} aria-label="Proyecto activo (cabecera)"
            sx={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 14, '& .MuiSelect-select': { py: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }}>
            {projects.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
          </Select>
        </Stack>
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
