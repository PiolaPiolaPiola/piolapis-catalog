import { Box, CircularProgress } from '@mui/material';
import { T } from '../constants/texts';

export default function LoadingSpinner() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
      <CircularProgress aria-label={T.common.loading} />
    </Box>
  );
}
