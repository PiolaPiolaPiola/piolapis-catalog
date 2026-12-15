import { useEffect, useMemo, useState } from 'react';
import { ThemeProvider, CssBaseline, Box, Typography, Snackbar, Alert, Stack } from '@mui/material';
import { PixelSpinner } from './components/common/PixelSpinner.jsx';
import { palettes } from './theme/palettes.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { buildTheme } from './theme/buildTheme.js';
import { useCatalog } from './hooks/useCatalog.js';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { Topbar } from './components/layout/Topbar.jsx';
import { EmptyProject } from './features/projects/EmptyProject.jsx';
import { GuideView } from './features/guide/GuideView.jsx';
import { NewProjectDialog } from './features/projects/NewProjectDialog.jsx';
import { NewApiDialog } from './features/apis/NewApiDialog.jsx';
import { CatalogView } from './features/catalog/CatalogView.jsx';
import { EntitiesView } from './features/entities/EntitiesView.jsx';
import { NewEndpointDialog } from './features/endpoints/NewEndpointDialog.jsx';
import { StandardsView } from './features/standards/StandardsView.jsx';
import { AuditView } from './features/audit/AuditView.jsx';
import { ExportView } from './features/export/ExportView.jsx';
import { ProjectsView } from './features/projects/ProjectsView.jsx';
import { EditApiDialog } from './features/apis/EditApiDialog.jsx';
import { ConfirmDialog } from './components/common/ConfirmDialog.jsx';

// Rutas por hash: #/catalogo, #/auditoria... Amplify sirve un SPA sin rewrites, así que el hash
// es la forma que sobrevive a recargar sin configurar el servidor.
const ROUTES = ['projects', 'catalog', 'entities', 'standards', 'audit', 'export', 'guide'];
const viewFromHash = () => {
  const name = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES.includes(name) ? name : 'projects';
};

export default function App() {
  // Interfaz: tema, vista, menú, diálogos, selección de hallazgo y avisos.
  const [mode, setMode] = useState('light');
  const [view, setView] = useState(viewFromHash);
  useEffect(() => {
    const next = `#/${view}`;
    if (window.location.hash !== next) window.history.replaceState(null, '', next);
  }, [view]);
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const [collapsed, setCollapsed] = useState(false);
  const [focusFinding, setFocusFinding] = useState(null);
  // Ignored findings survive a reload. Their IDs are deterministic (audit.ts), so they stay valid.
  const IGNORED_KEY = 'piolapis.ignored';
  const [ignored, setIgnored] = useState(() => {
    try { return JSON.parse(localStorage.getItem(IGNORED_KEY)) ?? {}; } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem(IGNORED_KEY, JSON.stringify(ignored)); }, [ignored]);
  const [newApiOpen, setNewApiOpen] = useState(false);
  const [newEndpointOpen, setNewEndpointOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [editApiOpen, setEditApiOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // { title, message, action } de la confirmación pendiente

  const palette = palettes[mode];
  const theme = useMemo(() => buildTheme(mode), [mode]);

  // Datos y acciones del backend.
  const catalog = useCatalog(setToast);
  const { project, api, audit, apis, audits, entities, applied, draft, dirty, workspace, loadError, ready, projects } = catalog;

  const needsApi = ['catalog', 'audit', 'export'].includes(view);
  const endpoint = api?.endpoints[catalog.selectedEndpoint] ?? api?.endpoints[0];
  const ignoreFinding = (id) => setIgnored({ ...ignored, [api.id]: [...(ignored[api.id] ?? []), id] });

  const handleApply = async (finding) => {
    if (await catalog.applyFix(finding)) setFocusFinding(null);
  };

  const handleAddProject = async (input) => {
    if (await catalog.addProject(input)) setNewProjectOpen(false);
  };

  const handleChangeProject = (id) => {
    setFocusFinding(null);
    catalog.changeProject(id);
  };

  // Abre un proyecto desde la lista y pasa al catálogo.
  const handleOpenProject = (id) => {
    handleChangeProject(id);
    setView('catalog');
  };

  // Ejecuta el borrado confirmado. Si falla, el aviso explica por qué y el diálogo se cierra.
  const runConfirmed = async () => {
    const pending = confirm;
    setConfirm(null);
    try {
      await pending.action();
    } catch (e) {
      setToast(e.message ?? 'No pudimos completar la acción.');
    }
  };

  // Nada se borra si otro elemento depende de él: primero se eliminan sus hijos.
  const askDeleteProject = (p) => {
    if (p.apiCount > 0) return setToast(`Primero elimina sus ${p.apiCount} APIs. El proyecto no se puede borrar mientras tenga alguna.`);
    setConfirm({
      title: `Eliminar ${p.name}`,
      message: 'Se borran el proyecto y sus estándares. No se puede deshacer.',
      action: () => catalog.deleteProject(p.id),
    });
  };

  const askDeleteApi = () => {
    if (api.endpoints.length > 0) return setToast(`Primero elimina sus ${api.endpoints.length} endpoints. La API no se puede borrar mientras tenga alguno.`);
    setConfirm({
      title: `Eliminar ${api.name}`,
      message: 'Se borra la API. No se puede deshacer.',
      action: () => catalog.deleteApi(api.id),
    });
  };

  const askDeleteEndpoint = () => endpoint && setConfirm({
    title: 'Eliminar endpoint',
    message: `Se borra ${endpoint.method} ${endpoint.path}. No se puede deshacer.`,
    action: () => catalog.deleteEndpoint(api.id, endpoint.id),
  });

  const handleChangeDemo = (id) => {
    catalog.setDemo(id);
    setFocusFinding(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default', color: 'text.primary' }}>
        <Sidebar view={view} setView={setView} collapsed={collapsed}
          projects={catalog.projects} activeProjectId={catalog.activeProjectId} onChangeProject={handleChangeProject}
          onNewProject={() => setNewProjectOpen(true)} palette={palette} />
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Topbar view={view} api={api} score={audit?.score ?? 0} mode={mode} setMode={setMode}
            collapsed={collapsed} setCollapsed={setCollapsed} palette={palette}
            projects={catalog.projects} activeProjectId={catalog.activeProjectId} onChangeProject={handleChangeProject} />
          <ErrorBoundary resetKey={`${view}-${catalog.activeProjectId}-${api?.id}`}>
          <Box component="main" sx={{ flex: 1, width: '100%', p: { xs: 2, md: 3.5 }, maxWidth: 1400, mx: 'auto' }}>
            {loadError && <Alert severity="error" sx={{ borderRadius: '12px', mb: 2 }}>{loadError}</Alert>}
            {!ready && !loadError && (
              <Stack direction="row" alignItems="center" spacing={1.5} role="status" aria-live="polite" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                <PixelSpinner size={26} color={palette.brand} />
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Cargando…</Typography>
              </Stack>
            )}
            {ready && view === 'projects' && (
              <ProjectsView projects={projects} activeProjectId={catalog.activeProjectId} onOpen={handleOpenProject}
                onDelete={askDeleteProject} onNew={() => setNewProjectOpen(true)} palette={palette} />
            )}
            {ready && view !== 'projects' && !project && (
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Primero crea o elige un proyecto.{' '}
                <Box component="span" onClick={() => setView('projects')} sx={{ color: 'primary.main', cursor: 'pointer', textDecoration: 'underline' }}>Ir a Proyectos</Box>
              </Typography>
            )}
            {workspace && view === 'entities' && (
              <EntitiesView entities={entities} palette={palette} onToast={setToast} actions={catalog.entityActions} />
            )}
            {workspace && view === 'standards' && (
              <StandardsView draft={draft} setDraft={catalog.setDraft} dirty={dirty} onSave={catalog.saveStandards} palette={palette} />
            )}
            {workspace && needsApi && project && !api && (
              <EmptyProject project={project} onNew={() => setNewApiOpen(true)} palette={palette} />
            )}
            {api && view === 'catalog' && (
              <CatalogView apis={apis} audits={audits} api={api} audit={audit} setDemo={handleChangeDemo} setView={setView} palette={palette}
                selectedEndpoint={catalog.selectedEndpoint} setSelectedEndpoint={catalog.setSelectedEndpoint}
                onNew={() => setNewApiOpen(true)} onNewEndpoint={() => setNewEndpointOpen(true)}
                onEditApi={() => setEditApiOpen(true)} onDeleteApi={askDeleteApi} onDeleteEndpoint={askDeleteEndpoint} />
            )}
            {api && view === 'audit' && audit && (
              <AuditView api={api} audit={audit} palette={palette} focusFinding={focusFinding} setFocusFinding={setFocusFinding}
                onApply={handleApply} onIgnore={ignoreFinding} ignored={ignored[api.id] ?? []} />
            )}
            {api && view === 'export' && <ExportView api={api} palette={palette} onToast={setToast} />}
            {view === 'guide' && <GuideView />}
          </Box>
          </ErrorBoundary>
          <Box component="footer" sx={{ mt: 'auto', flexShrink: 0, height: 56, px: { xs: 2, md: 3.5 }, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box component="img" src="logo.svg" alt="" aria-hidden="true" sx={{ width: 24, height: 24, objectFit: 'contain' }} />
            <Box sx={{ textAlign: 'right', minWidth: 0 }}>
              <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontWeight: 700 }}>PiolAPIs Catalog</Typography>
              {/* Firma discreta de la autora, con enlace a su portafolio. */}
              <Typography component="p" sx={{ fontSize: 10, lineHeight: 1.2, color: 'text.secondary', opacity: 0.8 }}>
                por Alejandra · <Box component="a" href="https://pioliverse.vercel.app/" target="_blank" rel="noopener noreferrer"
                  sx={{ color: 'inherit', fontWeight: 800, textDecorationColor: 'currentColor', '&:hover': { color: 'text.primary' } }}>pioliverse.vercel.app</Box>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      {newApiOpen && (
        <NewApiDialog open onClose={() => setNewApiOpen(false)} onCreate={catalog.createApi} palette={palette}
          entities={entities} std={applied} />
      )}
      {newEndpointOpen && api && (
        <NewEndpointDialog onClose={() => setNewEndpointOpen(false)} api={api} entities={entities} std={applied}
          onCreate={catalog.addEndpoint} palette={palette} />
      )}
      {newProjectOpen && <NewProjectDialog onClose={() => setNewProjectOpen(false)} onCreate={handleAddProject} />}
      {editApiOpen && api && (
        <EditApiDialog api={api} onClose={() => setEditApiOpen(false)} onSave={(input) => catalog.updateApi(api.id, input)} />
      )}
      <ConfirmDialog open={!!confirm} title={confirm?.title ?? ''} message={confirm?.message ?? ''}
        onConfirm={runConfirmed} onClose={() => setConfirm(null)} />
      {/* Aviso estilo pixel: marco de 4 px con esquinas escalonadas, sombra dura y un cuadrito verde. */}
      <Snackbar open={!!toast} autoHideDuration={3500} onClose={() => setToast('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Box role="status" sx={{
          display: 'flex', alignItems: 'center', gap: 1.25, m: '4px', px: 2, py: 1.25, minWidth: 240, maxWidth: 380,
          bgcolor: palette.surface, color: palette.text, fontWeight: 800, fontSize: 14, borderRadius: 0,
          boxShadow: [
            `0 -4px 0 0 ${palette.lime}`, `0 4px 0 0 ${palette.lime}`,
            `-4px 0 0 0 ${palette.lime}`, `4px 0 0 0 ${palette.lime}`,
            `8px 8px 0 0 ${palette.vault}`,
          ].join(', '),
        }}>
          <Box aria-hidden="true" sx={{ width: 8, height: 8, flexShrink: 0, bgcolor: palette.lime }} />
          <span>{toast}</span>
        </Box>
      </Snackbar>
    </ThemeProvider>
  );
}
