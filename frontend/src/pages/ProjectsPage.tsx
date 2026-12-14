import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Grid, Pagination, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { T } from '../constants/texts';
import { useProjects } from '../hooks/useProjects';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import ProjectCard from '../components/ProjectCard';
import ProjectForm from '../components/ProjectForm';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { projects, meta, loading, error, create, remove } = useProjects(page);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove(pendingDelete);
      setNotice(T.projects.deleted);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">{T.projects.title}</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
          {T.projects.create}
        </Button>
      </Stack>

      {notice && (
        <Alert severity="success" onClose={() => setNotice(null)} sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}
      <ErrorAlert error={error} />

      {loading ? (
        <LoadingSpinner />
      ) : projects.length === 0 ? (
        <Typography color="text.secondary">{T.common.empty}</Typography>
      ) : (
        <Grid container spacing={2}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <ProjectCard
                project={project}
                onOpen={(id) => navigate(`/projects/${id}/apis`)}
                onDelete={setPendingDelete}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {meta && meta.totalPages > 1 && (
        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Pagination count={meta.totalPages} page={page} onChange={(_, value) => setPage(value)} />
        </Stack>
      )}

      <ProjectForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={async (input) => {
          await create(input);
          setNotice(T.projects.created);
        }}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={T.projects.deleteTitle}
        message={T.projects.deleteMessage}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
