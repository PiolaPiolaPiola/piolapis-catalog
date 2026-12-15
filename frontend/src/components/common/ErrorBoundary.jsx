import { Component } from 'react';
import { Box, Button, Typography } from '@mui/material';

/*
 * Límite de errores: si una vista falla al renderizar, muestra un mensaje
 * en vez de dejar la página en blanco. Se reinicia al cambiar `resetKey`.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Error al mostrar la vista', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Box role="alert" sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h6">Esta vista no se pudo mostrar</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2.5 }}>
          Intenta con otra API o recarga la página. Si sigue igual, avísanos.
        </Typography>
        <Button variant="outlined" onClick={() => this.setState({ error: null })} sx={{ fontWeight: 800 }}>Reintentar</Button>
      </Box>
    );
  }
}
