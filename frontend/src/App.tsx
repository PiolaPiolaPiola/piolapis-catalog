import { Navigate, Route, Routes } from 'react-router-dom';
import { Typography } from '@mui/material';
import { T } from './constants/texts';
import AppLayout from './components/AppLayout';
import ProjectsPage from './pages/ProjectsPage';
import ApisPage from './pages/ApisPage';
import EndpointsPage from './pages/EndpointsPage';
import EndpointDetailPanel from './pages/EndpointDetailPanel';
import StandardsPage from './pages/StandardsPage';
import AuditPage from './pages/AuditPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId/apis" element={<ApisPage />} />
        <Route path="/projects/:projectId/apis/:apiId/endpoints" element={<EndpointsPage />} />
        <Route path="/standards" element={<StandardsPage />} />
        <Route path="/projects/:projectId/apis/:apiId/audit" element={<AuditPage />} />
        <Route path="/endpoints/:endpointId" element={<EndpointDetailPanel />} />
        <Route path="*" element={<Typography>{T.common.empty}</Typography>} />
      </Route>
    </Routes>
  );
}
