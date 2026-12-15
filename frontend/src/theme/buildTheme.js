import { createTheme } from '@mui/material';
import { palettes } from './palettes.js';

export const buildTheme = (mode) => {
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
      h1: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600, letterSpacing: '-0.01em' },
      h2: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h3: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h4: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 600 },
      h5: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 700 },
      h6: { fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 700 },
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
          containedPrimary: { boxShadow: `0 10px 22px -12px ${p.lime}`, '&:hover': { backgroundColor: p.limeHover } },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 800, borderRadius: 8 } } },
      MuiTab: { styleOverrides: { root: { fontWeight: 800, minHeight: 44, '&.Mui-focusVisible': { outline: `2px solid ${p.lime}` } } } },
      MuiIconButton: { styleOverrides: { root: { '&:focus-visible': { outline: `3px solid ${p.lime}`, outlineOffset: 2 } } } },
      MuiTextField: { defaultProps: { size: 'small' } },
      // Tooltips estilo pixel: bordes rectos, borde marcado y sombra dura, con la tipografía monoespaciada de código.
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: p.vault, color: p.codeText, border: `2px solid ${p.lime}`, borderRadius: 0,
            boxShadow: `4px 4px 0 0 ${p.lime}`, padding: '8px 12px', fontSize: 12.5, fontWeight: 700,
            fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.02em',
          },
          arrow: { color: p.vault, '&::before': { border: `2px solid ${p.lime}` } },
        },
      },
      // Inputs "hundidos" en oscuro; en claro estos tokens son los mismos de siempre.
      MuiOutlinedInput: { styleOverrides: { root: {
        borderRadius: 12, backgroundColor: p.inputBg,
        '& .MuiOutlinedInput-notchedOutline': { borderColor: p.inputLine },
        ...(p.focus && {
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: p.focus },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: p.focus, borderWidth: 1 },
          '&.Mui-focused': { boxShadow: `0 0 0 3px ${p.focus}4D` },
        }),
      } } },
      ...(p.placeholder && { MuiInputBase: { styleOverrides: { input: { '&::placeholder': { color: p.placeholder, opacity: 1 } } } } }),
      MuiSwitch: { styleOverrides: { switchBase: { '&.Mui-checked': { color: p.onLime }, '&.Mui-checked + .MuiSwitch-track': { backgroundColor: p.lime, opacity: 1 } } } },
    },
  });
};
