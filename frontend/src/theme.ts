import { createTheme } from '@mui/material/styles';

// Values mirror the CSS variables in styles/variables.css.
export const theme = createTheme({
  palette: {
    primary: { main: '#2e5bff', dark: '#1d3fb3' },
    error: { main: '#d32f2f' },
    success: { main: '#2e7d32' },
    background: { default: '#f5f7fb', paper: '#ffffff' },
    text: { primary: '#1b1f2a', secondary: '#5b6272' },
  },
  shape: { borderRadius: 10 },
  typography: { fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" },
});
