import { createTheme } from '@mui/material/styles';

// Values mirror the CSS variables in styles/variables.css and the light palette of docs/mockup.
export const theme = createTheme({
  palette: {
    primary: { main: '#ABFE18', contrastText: '#10261F' },
    secondary: { main: '#8A1140' },
    error: { main: '#FA4060' },
    success: { main: '#2F6B00' },
    warning: { main: '#FED715' },
    background: { default: '#F6FCEC', paper: '#FFFFFF' },
    text: { primary: '#182806', secondary: '#4B5E36' },
    divider: '#C5E79A',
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
        root: { borderRadius: 999 },
        containedPrimary: {
          boxShadow: '0 10px 22px -12px #ABFE18',
          '&:hover': { backgroundColor: '#D2FFB4' },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 800, borderRadius: 8 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, backgroundColor: '#ECF8D9' } } },
  },
});
