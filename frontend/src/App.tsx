import { Navigate, Route, Routes } from 'react-router-dom';
import { Typography } from '@mui/material';
import { T } from './constants/texts';
import AppLayout from './components/AppLayout';
import ProjectsPage from './pages/ProjectsPage';
import CatalogPage from './pages/CatalogPage';
import AuditPage from './pages/AuditPage';
import ExportPage from './pages/ExportPage';
import StandardsPage from './pages/StandardsPage';
import EntitiesPage from './pages/EntitiesPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId/apis" element={<CatalogPage />} />
        <Route path="/projects/:projectId/apis/:apiId/endpoints" element={<CatalogPage />} />
        <Route path="/projects/:projectId/apis/:apiId/audit" element={<AuditPage />} />
        <Route path="/projects/:projectId/apis/:apiId/export" element={<ExportPage />} />
        <Route path="/standards" element={<StandardsPage />} />
        <Route path="/entidades" element={<EntitiesPage />} />
        <Route path="*" element={<Typography>{T.common.empty}</Typography>} />
      </Route>
    </Routes>
  );
}
