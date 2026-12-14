import { Alert } from '@mui/material';
import { T } from '../constants/texts';

interface Props {
  error: { message?: string; code?: string } | null | undefined;
}

export default function ErrorAlert({ error }: Props) {
  if (!error) return null;
  return (
    <Alert severity="error" sx={{ mb: 2 }}>
      {error.message ?? T.common.unknownError}
    </Alert>
  );
}
