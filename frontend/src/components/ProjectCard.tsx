import { Button, Card, CardActions, CardContent, IconButton, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import type { Project } from '../../../shared/contracts/index.js';
import { T } from '../constants/texts';

interface Props {
  project: Project;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ProjectCard({ project, onOpen, onDelete }: Props) {
  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6">{project.name}</Typography>
        {project.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {project.description}
          </Typography>
        )}
        <Typography variant="body2" sx={{ mt: 2 }}>
          {T.projects.apiCount}: {project.apiCount}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {T.common.createdAt}: {new Date(project.createdAt).toLocaleDateString('es-MX')}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'space-between' }}>
        <Button size="small" variant="contained" onClick={() => onOpen(project.id)}>
          {T.projects.select}
        </Button>
        <IconButton aria-label={T.common.delete} color="error" onClick={() => onDelete(project.id)}>
          <DeleteOutlineIcon />
        </IconButton>
      </CardActions>
    </Card>
  );
}
