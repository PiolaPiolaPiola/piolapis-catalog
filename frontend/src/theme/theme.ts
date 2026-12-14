import { createTheme } from '@mui/material/styles';
import { palettes, type Mode } from './palettes';

export function buildTheme(mode: Mode) {
  const p = palettes[mode];
  return createTheme({
    palette: {
      mode,
      primary: { main: p.lime, contrastText: p.onLime },
      secondary: { main: p.ai },
      success: { main: p.pass },
      warning: { main: p.warnBar },
      error: { main: p.errorBar },
      background: { default: p.bg, paper: p.surface },
      text: { primary: p.text, secondary: p.muted },
      divider: p.line,
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: 'Nunito, system-ui, sans-serif',
      h1: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h2: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h3: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h4: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h5: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h6: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 800, letterSpacing: '0.01em' },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            transition: 'transform .15s ease, box-shadow .15s ease, background-color .15s ease',
            '&:hover': { transform: 'translateY(-1px)' },
            '&:active': { transform: 'translateY(0)' },
            '&:focus-visible': { outline: `3px solid ${p.lime}`, outlineOffset: 3 },
          },
          containedPrimary: {
            boxShadow: `0 10px 22px -12px ${p.lime}`,
            '&:hover': { backgroundColor: p.limeHover },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 800, borderRadius: 8 } } },
      MuiTab: { styleOverrides: { root: { fontWeight: 800, minHeight: 44 } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, backgroundColor: p.bg2 } } },
      MuiPaper: { styleOverrides: { outlined: { borderColor: p.line } } },
    },
  });
}
