import { useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Button, IconButton, MenuItem, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  Add, Apps, DarkModeOutlined, Download, LightModeOutlined, MenuOpen, Menu, ShieldOutlined, StorageOutlined, TuneOutlined,
} from '@mui/icons-material';
import type { Project } from '../../../shared/contracts/index.js';
import { TA } from '../constants/texts-audit';
import { useColorMode } from '../theme/ColorMode';
import { useProjects } from '../hooks/useProjects';
import { getActiveApi, getActiveProject, rememberProject } from '../lib/active';

type ViewKey = 'catalog' | 'entities' | 'standards' | 'audit' | 'export';

const NAV: Array<{ key: ViewKey; Icon: typeof Apps }> = [
  { key: 'catalog', Icon: Apps },
  { key: 'entities', Icon: StorageOutlined },
  { key: 'standards', Icon: TuneOutlined },
  { key: 'audit', Icon: ShieldOutlined },
  { key: 'export', Icon: Download },
];

function viewFromPath(pathname: string): ViewKey {
  if (pathname.startsWith('/standards')) return 'standards';
  if (pathname.startsWith('/entidades')) return 'entities';
  if (pathname.endsWith('/audit')) return 'audit';
  if (pathname.endsWith('/export')) return 'export';
  return 'catalog';
}

export default function AppLayout() {
  const { palette, mode, toggle } = useColorMode();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const { projects, loading } = useProjects(1, 100);

  const pathProject = /^\/projects\/([^/]+)/.exec(location.pathname)?.[1];
  const activeProjectId = pathProject ?? getActiveProject() ?? projects[0]?.id ?? '';
  const activeProject: Project | undefined = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const view = viewFromPath(location.pathname);
  const width = collapsed ? 76 : 264;

  useEffect(() => {
    if (activeProject) rememberProject(activeProject.id);
  }, [activeProject]);

  const targetFor = (key: ViewKey): string => {
    const projectId = activeProject?.id;
    const apiId = /\/apis\/([^/]+)/.exec(location.pathname)?.[1] ?? getActiveApi();
    if (key === 'catalog') return projectId ? `/projects/${projectId}/apis` : '/projects';
    if (key === 'entities') return '/entidades';
    if (key === 'standards') return '/standards';
    if (!projectId || !apiId) return projectId ? `/projects/${projectId}/apis` : '/projects';
    return `/projects/${projectId}/apis/${apiId}/${key}`;
  };

  const changeProject = (projectId: string) => {
    rememberProject(projectId);
    navigate(`/projects/${projectId}/apis`);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="aside"
        aria-label="Navegación principal"
        sx={{
          width, flexShrink: 0, position: 'sticky', top: 0, height: '100vh',
          bgcolor: 'background.default', borderRight: '1px solid', borderColor: 'divider',
          display: 'flex', flexDirection: 'column', transition: 'width .2s ease', overflow: 'hidden',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2, py: 2.25, minHeight: 72 }}>
          <Box component="img" src="/logo.png" alt="Logo de PiolAPIs" sx={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }} />
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ lineHeight: 1.1, fontSize: 19 }}>{TA.brand}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: '0.08em' }}>
                {TA.brandSub.toUpperCase()}
              </Typography>
            </Box>
          )}
        </Stack>

        <Stack component="nav" spacing={0.5} sx={{ px: 1.25, py: 1 }}>
          {NAV.map(({ key, Icon }) => {
            const isActive = view === key;
            return (
              <Tooltip key={key} title={collapsed ? TA.nav[key] : ''} placement="right">
                <Box
                  component={RouterLink}
                  to={targetFor(key)}
                  aria-current={isActive ? 'page' : undefined}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1.1, borderRadius: '12px', position: 'relative',
                    color: isActive ? 'text.primary' : 'text.secondary', bgcolor: isActive ? palette.soft : 'transparent',
                    fontWeight: 800, fontSize: 15, textDecoration: 'none',
                    transition: 'background-color .15s ease, transform .15s ease',
                    '&:hover': { bgcolor: isActive ? palette.soft : 'action.hover', transform: 'translateX(2px)' },
                    '&:focus-visible': { outline: `3px solid ${palette.lime}`, outlineOffset: 2 },
                    ...(isActive && {
                      '&::before': { content: '""', position: 'absolute', left: -10, top: 8, bottom: 8, width: 4, bgcolor: palette.lime, borderRadius: 2 },
                    }),
                  }}
                >
                  <Icon fontSize="small" aria-hidden="true" />
                  {!collapsed && <span>{TA.nav[key]}</span>}
                </Box>
              </Tooltip>
            );
          })}
        </Stack>

        <Box sx={{ mt: 'auto', p: 1.5 }}>
          {!collapsed ? (
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: '16px', bgcolor: 'background.default' }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: '0.06em' }}>
                {TA.activeProject.toUpperCase()}
              </Typography>
              <TextField
                select fullWidth size="small" value={activeProject?.id ?? ''} disabled={loading || projects.length === 0}
                onChange={(e) => changeProject(e.target.value)} sx={{ mt: 1 }}
                inputProps={{ 'aria-label': TA.activeProject }}
              >
                {projects.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
              </TextField>
              <Button
                fullWidth variant="outlined" startIcon={<Add />} onClick={() => navigate('/projects')}
                sx={{ mt: 1.25, fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}
              >
                {TA.newProject}
              </Button>
            </Paper>
          ) : (
            <Tooltip title={TA.newProject} placement="right">
              <IconButton
                onClick={() => navigate('/projects')} aria-label={TA.newProject}
                sx={{ mx: 'auto', display: 'flex', width: 44, height: 44, borderRadius: '12px', bgcolor: palette.soft }}
              >
                <Add />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack
          direction="row" alignItems="center" spacing={2}
          sx={{
            px: { xs: 2, md: 3.5 }, py: 2, minHeight: 72, borderBottom: '1px solid', borderColor: 'divider',
            position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.default',
          }}
        >
          <IconButton onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}>
            {collapsed ? <Menu /> : <MenuOpen />}
          </IconButton>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h5" sx={{ lineHeight: 1.15 }}>{TA.nav[view]}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {TA.navHint[view]}
            </Typography>
          </Box>
          <TextField
            select size="small" label={TA.projectLabel} value={activeProject?.id ?? ''} disabled={projects.length === 0}
            onChange={(e) => changeProject(e.target.value)} sx={{ minWidth: 210, display: { xs: 'none', md: 'block' } }}
            inputProps={{ 'aria-label': TA.activeProject }}
          >
            {projects.map((p) => (
              <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
            ))}
          </TextField>
          <Tooltip title={mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}>
            <IconButton
              onClick={toggle}
              aria-label={mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
            >
              {mode === 'light' ? <DarkModeOutlined /> : <LightModeOutlined />}
            </IconButton>
          </Tooltip>
        </Stack>

        <Box sx={{ px: { xs: 2, md: 3.5 }, py: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
