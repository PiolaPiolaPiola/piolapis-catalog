import { Stack, Typography } from '@mui/material';
import { PixelChick } from './PixelChick.jsx';

// Estado vacío con el pollito pixel: sin resultados, sin datos o sin información.
export function EmptyState({ title, hint, size = 72, children }) {
  return (
    <Stack alignItems="center" spacing={1} sx={{ py: 4, px: 2, textAlign: 'center' }}>
      <PixelChick size={size} />
      <Typography variant="h6" sx={{ mt: 1 }}>{title}</Typography>
      {hint && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{hint}</Typography>}
      {children}
    </Stack>
  );
}
