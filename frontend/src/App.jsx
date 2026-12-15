import { useMemo, useState } from 'react';
import { ThemeProvider, CssBaseline, Box, Typography, Snackbar, Alert } from '@mui/material';
import { palettes } from './theme/palettes.js';
import { buildTheme } from './theme/buildTheme.js';
import { useCatalog } from './hooks/useCatalog.js';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { Topbar } from './components/layout/Topbar.jsx';
import { EmptyProject } from './features/projects/EmptyProject.jsx';
import { NewProjectDialog } from './features/projects/NewProjectDialog.jsx';
import { NewApiDialog } from './features/apis/NewApiDialog.jsx';
import { CatalogView } from './features/catalog/CatalogView.jsx';
import { EntitiesView } from './features/entities/EntitiesView.jsx';
import { NewEndpointDialog } from './features/endpoints/NewEndpointDialog.jsx';
import { StandardsView } from './features/standards/StandardsView.jsx';
import { AuditView } from './features/audit/AuditView.jsx';
import { ExportView } from './features/export/ExportView.jsx';

export default function App() {
  // Interfaz: tema, vista, menú, diálogos, selección de hallazgo y avisos.
  const [mode, setMode] = useState('light');
  const [view, setView] = useState('catalog');
  const [collapsed, setCollapsed] = useState(false);
  const [focusFinding, setFocusFinding] = useState(null);
  const [ignored, setIgnored] = useState({});
  const [newApiOpen, setNewApiOpen] = useState(false);
  const [newEndpointOpen, setNewEndpointOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [toast, setToast] = useState('');

  const palette = palettes[mode];
  const theme = useMemo(() => buildTheme(mode), [mode]);

  // Datos y acciones del backend.
  const catalog = useCatalog(setToast);
  const { project, api, audit, apis, audits, entities, applied, draft, dirty, workspace, loadError } = catalog;

  const needsApi = view !== 'entities' && view !== 'standards';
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
          <Box component="main" sx={{ flex: 1, width: '100%', p: { xs: 2, md: 3.5 }, maxWidth: 1400, mx: 'auto' }}>
            {loadError && <Alert severity="error" sx={{ borderRadius: '12px', mb: 2 }}>{loadError}</Alert>}
            {!workspace && !loadError && (
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>Cargando…</Typography>
            )}
            {workspace && !project && <EmptyProject project={{ name: '' }} onNew={() => setNewProjectOpen(true)} palette={palette} />}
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
                onNew={() => setNewApiOpen(true)} onNewEndpoint={() => setNewEndpointOpen(true)} />
            )}
            {api && view === 'audit' && audit && (
              <AuditView api={api} audit={audit} palette={palette} focusFinding={focusFinding} setFocusFinding={setFocusFinding}
                onApply={handleApply} onIgnore={ignoreFinding} ignored={ignored[api.id] ?? []} />
            )}
            {api && view === 'export' && <ExportView api={api} palette={palette} onToast={setToast} />}
          </Box>
          <Box component="footer" sx={{ mt: 'auto', flexShrink: 0, height: 56, px: { xs: 2, md: 3.5 }, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>PiolAPIs Catalog</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Datos guardados en el servidor</Typography>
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
      <Snackbar open={!!toast} autoHideDuration={3500} onClose={() => setToast('')} message={toast} />
    </ThemeProvider>
  );
}
