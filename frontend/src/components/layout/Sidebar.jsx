import { Box, Stack, Typography, Button, IconButton, TextField, MenuItem, Tooltip } from '@mui/material';
import { Boxes, SlidersHorizontal, ShieldCheck, Download, Plus, Database, FolderKanban } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { Panel } from '../common/Panel.jsx';

/* ------------------------------------------------------------------ *
 * Barra lateral y cabecera
 * ------------------------------------------------------------------ */
export const NAV_ITEMS = [
  { key: 'projects', Icon: FolderKanban },
  { key: 'catalog', Icon: Boxes },
  { key: 'entities', Icon: Database },
  { key: 'standards', Icon: SlidersHorizontal },
  { key: 'audit', Icon: ShieldCheck },
  { key: 'export', Icon: Download },
];

export function Sidebar({ view, setView, collapsed, projects, activeProjectId, onChangeProject, onNewProject, palette }) {
  const width = collapsed ? 76 : 264;
  const active = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  return (
    <Box component="aside" aria-label="Navegación principal" sx={{
      width, flexShrink: 0, position: 'sticky', top: 0, height: '100vh',
      bgcolor: 'background.default', borderRight: '1px solid', borderColor: 'divider',
      display: 'flex', flexDirection: 'column', transition: 'width .2s ease', overflow: 'hidden',
    }}>
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2, py: 2.25, minHeight: 72 }}>
        <Box component="img" src="logo.png" alt="Logo de PiolAPIs" sx={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }} />
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ lineHeight: 1.1, fontSize: 19 }}>{T.brand}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: '0.08em' }}>{T.brandSub.toUpperCase()}</Typography>
          </Box>
        )}
      </Stack>

      <Stack spacing={0.5} sx={{ px: 1.25, py: 1 }} component="nav">
        {NAV_ITEMS.map(({ key, Icon }) => {
          const isActive = view === key;
          return (
            <Tooltip key={key} title={collapsed ? T.nav[key] : ''} placement="right">
              <Box component="button" type="button" onClick={() => setView(key)}
                aria-current={isActive ? 'page' : undefined}
                sx={{
                  all: 'unset', boxSizing: 'border-box', cursor: 'pointer', display: 'flex', alignItems: 'center',
                  gap: 1.5, px: 1.5, py: 1.1, borderRadius: '12px', position: 'relative',
                  color: isActive ? 'text.primary' : 'text.secondary', bgcolor: isActive ? palette.soft : 'transparent',
                  fontWeight: 800, fontSize: 15,
                  transition: 'background-color .15s ease, transform .15s ease',
                  '&:hover': { bgcolor: isActive ? palette.soft : 'action.hover', transform: 'translateX(2px)' },
                  '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 2 },
                  ...(isActive && { '&::before': { content: '""', position: 'absolute', left: -10, top: 8, bottom: 8, width: 4, bgcolor: palette.lime, borderRadius: 2 } }),
                }}>
                <Icon size={20} aria-hidden="true" />
                {!collapsed && <span>{T.nav[key]}</span>}
              </Box>
            </Tooltip>
          );
        })}
      </Stack>

      <Box sx={{ mt: 'auto', p: 1.5 }}>
        {!collapsed ? (
          <Panel sx={{ p: 1.75, bgcolor: palette.soft, borderColor: palette.lime, borderWidth: 2, boxShadow: `0 0 0 4px ${palette.lime}22` }}>
            {/* Solo muestra dónde estás; el cambio de proyecto está en la barra superior. */}
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box aria-hidden="true" sx={{ width: 8, height: 8, bgcolor: palette.lime, flexShrink: 0 }} />
              <Typography variant="caption" sx={{ fontWeight: 800, color: palette.brand, letterSpacing: '0.08em' }}>ESTÁS EN</Typography>
            </Stack>
            <Typography variant="body1" title={active?.name} sx={{ mt: 0.75, fontWeight: 800, color: palette.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {active?.name ?? 'Sin proyecto'}
            </Typography>
            <Button fullWidth variant="outlined" startIcon={<Plus size={15} />} onClick={onNewProject}
              sx={{ mt: 1.25, fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>Nuevo Proyecto</Button>
          </Panel>
        ) : (
          <Tooltip title={`${active?.name ?? ''} · Nuevo proyecto`} placement="right">
            <IconButton onClick={onNewProject} aria-label="Nuevo proyecto"
              sx={{ mx: 'auto', display: 'flex', width: 44, height: 44, borderRadius: '12px', bgcolor: palette.soft, fontWeight: 800 }}>
              <Plus size={18} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}
