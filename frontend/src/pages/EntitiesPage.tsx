import { Typography } from '@mui/material';
import { TA } from '../constants/texts-audit';
import { Panel } from '../components/ui';

export default function EntitiesPage() {
  return (
    <Panel sx={{ textAlign: 'center', py: 6 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>{TA.entitiesTitle}</Typography>
      <Typography sx={{ color: 'text.secondary' }}>{TA.entitiesSoon}</Typography>
    </Panel>
  );
}
