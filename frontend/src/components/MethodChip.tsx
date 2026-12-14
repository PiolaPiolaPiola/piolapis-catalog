import { Chip } from '@mui/material';

const METHOD_COLORS: Record<string, string> = {
  GET: 'var(--method-get)',
  POST: 'var(--method-post)',
  PUT: 'var(--method-put)',
  PATCH: 'var(--method-patch)',
  DELETE: 'var(--method-delete)',
};

interface Props {
  method: string;
}

export default function MethodChip({ method }: Props) {
  return (
    <Chip
      label={method}
      size="small"
      sx={{
        fontWeight: 700,
        color: '#fff',
        backgroundColor: METHOD_COLORS[method.toUpperCase()] ?? 'var(--color-text-muted)',
      }}
    />
  );
}
