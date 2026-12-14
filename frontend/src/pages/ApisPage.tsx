import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, CardActionArea, CardContent, Grid, IconButton, Link, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { T } from '../constants/texts';
import { useApis } from '../hooks/useApis';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import RegisterApiModal from '../components/RegisterApiModal';

export default function ApisPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { apis, loading, error, register, remove } = useApis(projectId);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove(pendingDelete);
      setNotice(T.apis.deleted);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <>
      <Link component={RouterLink} to="/projects" underline="hover">
        {T.common.back}
      </Link>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ my: 2 }}>
        <Typography variant="h4">{T.apis.title}</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setRegisterOpen(true)}>
          {T.apis.register}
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
      ) : apis.length === 0 ? (
        <Typography color="text.secondary">{T.common.empty}</Typography>
      ) : (
        <Grid container spacing={2}>
          {apis.map((api) => (
            <Grid item xs={12} sm={6} md={4} key={api.id}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardActionArea onClick={() => navigate(`/projects/${projectId}/apis/${api.id}/endpoints`)}>
                  <CardContent>
                    <Typography variant="h6">{api.name}</Typography>
                    <Typography variant="body2">
                      {T.apis.version}: {api.version}
                    </Typography>
                    {api.owner && (
                      <Typography variant="body2" color="text.secondary">
                        {T.apis.owner}: {api.owner}
                      </Typography>
                    )}
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {T.apis.endpointCount}: {api.endpointCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {T.common.createdAt}: {new Date(api.createdAt).toLocaleDateString('es-MX')}
                    </Typography>
                  </CardContent>
                </CardActionArea>
                <Stack direction="row" justifyContent="flex-end" sx={{ pr: 1, pb: 1 }}>
                  <IconButton aria-label={T.common.delete} color="error" onClick={() => setPendingDelete(api.id)}>
                    <DeleteOutlineIcon />
                  </IconButton>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <RegisterApiModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegister={async (content) => {
          await register(content);
          setNotice(T.apis.registered);
        }}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={T.apis.deleteTitle}
        message={T.apis.deleteMessage}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
