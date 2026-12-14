import { Paper } from '@mui/material';

export function Panel({ children, sx, ...rest }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '16px', borderColor: 'divider', bgcolor: 'background.paper', ...sx }} {...rest}>
      {children}
    </Paper>
  );
}
