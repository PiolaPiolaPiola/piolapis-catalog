import { Box, Chip, Paper, type PaperProps } from '@mui/material';
import { CheckCircleOutline, ErrorOutline, WarningAmberOutlined } from '@mui/icons-material';
import { useColorMode } from '../theme/ColorMode';
import type { Palette } from '../theme/palettes';
import { TA } from '../constants/texts-audit';

export type EndpointState = 'pass' | 'warning' | 'error';

export function scoreLevel(score: number): number {
  if (score >= 90) return 3;
  if (score >= 70) return 2;
  if (score >= 40) return 1;
  return 0;
}

export function PixelMeter({ value, tone, cells = 10 }: { value: number; tone: string; cells?: number }) {
  const { palette } = useColorMode();
  const filled = Math.round((value / 100) * cells);
  return (
    <Box
      role="meter"
      aria-label={TA.pixelLabel}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      sx={{ display: 'grid', gridTemplateColumns: `repeat(${cells}, 1fr)`, gap: '3px', width: '100%' }}
    >
      {Array.from({ length: cells }).map((_, i) => (
        <Box
          key={i}
          sx={{
            height: 12,
            borderRadius: '2px',
            bgcolor: i < filled ? tone : palette.soft,
            boxShadow: i < filled ? 'inset 0 -2px 0 rgba(0,0,0,.18)' : 'none',
            transition: 'background-color .3s ease',
          }}
        />
      ))}
    </Box>
  );
}

export function MethodBadge({ method }: { method: string }) {
  const { palette } = useColorMode();
  const m = palette.methods[method as keyof Palette['methods']];
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        minWidth: 62,
        textAlign: 'center',
        px: 1,
        py: 0.25,
        borderRadius: '6px',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        fontWeight: 700,
        color: m?.c ?? palette.text,
        bgcolor: m?.bg ?? palette.soft,
        letterSpacing: '0.03em',
      }}
    >
      {method}
    </Box>
  );
}

export function StateChip({ state }: { state: EndpointState }) {
  const { palette } = useColorMode();
  const map = {
    pass: { c: palette.pass, bg: palette.passSoft, Icon: CheckCircleOutline, label: TA.state.pass },
    warning: { c: palette.warn, bg: palette.warnSoft, Icon: WarningAmberOutlined, label: TA.state.warning },
    error: { c: palette.error, bg: palette.errorSoft, Icon: ErrorOutline, label: TA.state.error },
  } as const;
  const { c, bg, Icon, label } = map[state];
  return (
    <Chip
      size="small"
      icon={<Icon sx={{ fontSize: 16, color: c }} />}
      label={label}
      sx={{ color: c, bgcolor: bg, fontWeight: 800, '& .MuiChip-icon': { color: c, ml: '6px' } }}
    />
  );
}

export function Panel({ children, sx, ...rest }: PaperProps) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, borderRadius: '16px', borderColor: 'divider', bgcolor: 'background.paper', ...sx }}
      {...rest}
    >
      {children}
    </Paper>
  );
}

export function CodeBlock({ code, label, maxHeight = 360 }: { code: string; label?: string; maxHeight?: number }) {
  const { palette } = useColorMode();
  return (
    <Box sx={{ borderRadius: '12px', bgcolor: palette.vault, color: palette.codeText, overflow: 'hidden', border: `1px solid ${palette.line}` }}>
      {label && (
        <Box sx={{ px: 2, py: 0.75, fontSize: 12, fontWeight: 800, opacity: 0.8, borderBottom: `1px solid ${palette.line}33` }}>
          {label}
        </Box>
      )}
      <Box
        component="pre"
        sx={{ m: 0, p: 2, overflow: 'auto', maxHeight, fontFamily: 'var(--font-mono)', fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre' }}
      >
        {code}
      </Box>
    </Box>
  );
}

