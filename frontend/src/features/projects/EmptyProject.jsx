import { Typography, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { T } from '../../theme/texts.js';
import { Panel } from '../../components/common/Panel.jsx';
import { PixelChick } from '../../components/common/PixelChick.jsx';

export function EmptyProject({ project, onNew, palette }) {
  return (
    <Panel sx={{ textAlign: 'center', py: 6 }}>
      <PixelChick size={72} />
      <Typography variant="h6" sx={{ mt: 1 }}>{project.name} aún no tiene APIs</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2.5 }}>
        Crea la primera desde un contrato OpenAPI (Contract-First) o desde tus entidades (Data-First).
      </Typography>
      <Button variant="contained" color="primary" startIcon={<Plus size={16} />} onClick={onNew}
        sx={{ fontWeight: 800, boxShadow: `0 10px 22px -12px ${palette.lime}` }}>{T.newApi}</Button>
    </Panel>
  );
}
