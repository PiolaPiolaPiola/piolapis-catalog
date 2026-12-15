import { Box, Button, Chip, Stack, Typography, IconButton, Tooltip } from '@mui/material';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { Panel } from '../../components/common/Panel.jsx';

/* ------------------------------------------------------------------ *
 * Vista de entrada: lista de proyectos. Es lo primero que se ve al abrir la app.
 * ------------------------------------------------------------------ */
export function ProjectsView({ projects, activeProjectId, onOpen, onDelete, onNew, palette }) {
  if (projects.length === 0) {
    return (
      <Panel sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h6">Crea tu primer proyecto</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2.5 }}>
          Un proyecto agrupa sus APIs, entidades y reglas de estándares.
        </Typography>
        <Button variant="contained" color="primary" startIcon={<Plus size={16} />} onClick={onNew}
          sx={{ fontWeight: 800, boxShadow: `0 10px 22px -12px ${palette.lime}` }}>Crear mi primer proyecto</Button>
      </Panel>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>Proyectos · {projects.length}</Typography>
        <Button variant="contained" color="primary" startIcon={<Plus size={16} />} onClick={onNew} sx={{ fontWeight: 800 }}>Nuevo proyecto</Button>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 2.5 }}>
        {projects.map((p) => {
          const active = p.id === activeProjectId;
          return (
            <Panel key={p.id} aria-current={active ? 'true' : undefined} sx={{
              p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, transition: 'transform .2s ease, background-color .2s ease',
              // Borde verde con halo suave: se distingue de las tarjetas sin bordes negros.
              ...(active && {
                bgcolor: palette.soft, border: `2px solid ${palette.lime}`, transform: 'scale(1.02)',
                boxShadow: `0 0 0 5px ${palette.lime}33, 0 14px 30px -14px ${palette.lime}`,
                position: 'relative', overflow: 'hidden',
                // Franja pixel en el borde superior: bloques lima alternados con espacios.
                '&::before': {
                  content: '""', position: 'absolute', left: 0, right: 0, top: 0, height: 6,
                  background: `repeating-linear-gradient(90deg, ${palette.lime} 0 12px, transparent 12px 18px)`,
                },
              }),
            }}>
              <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                <Box sx={{ minWidth: 0 }}>
                  {active && (
                    <Chip size="small" label="Estás aquí" sx={{ mb: 1, fontWeight: 800, bgcolor: palette.lime, color: palette.onLime }} />
                  )}
                  <Typography variant="h6" sx={{ wordBreak: 'break-word' }}>{p.name}</Typography>
                  {p.description && (
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{p.description}</Typography>
                  )}
                </Box>
                <Tooltip title="Eliminar proyecto">
                  <IconButton size="small" aria-label={`Eliminar ${p.name}`} onClick={() => onDelete(p)}>
                    <Trash2 size={16} />
                  </IconButton>
                </Tooltip>
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                {p.apiCount} {p.apiCount === 1 ? 'API' : 'APIs'}
              </Typography>
              <Button variant="outlined" endIcon={<ArrowRight size={16} />} onClick={() => onOpen(p.id)}
                sx={{
                  fontWeight: 800, mt: 'auto', alignSelf: 'flex-start',
                  ...(active && { bgcolor: 'background.paper', color: palette.brand, borderColor: palette.brand, '&:hover': { bgcolor: 'background.paper', borderColor: palette.brand } }),
                }}>Abrir</Button>
            </Panel>
          );
        })}
      </Box>
    </Stack>
  );
}
