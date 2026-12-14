import { Link as RouterLink, Outlet } from 'react-router-dom';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import { T } from '../constants/texts';
import { TA } from '../constants/texts-audit';

export default function AppLayout() {
  return (
    <>
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#1a3204', color: '#ecf8da' }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <Box component="img" src="/logo.png" alt={T.app.name} sx={{ width: 36, height: 36, objectFit: 'contain' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontFamily: 'var(--font-heading)' }}>
            {T.app.name}
          </Typography>
          <Button color="inherit" component={RouterLink} to="/standards" sx={{ fontWeight: 800 }}>
            {TA.nav.standards}
          </Button>
          <Button color="inherit" component={RouterLink} to="/projects" sx={{ fontWeight: 800 }}>
            {T.app.nav.projects}
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box>
          <Outlet />
        </Box>
      </Container>
    </>
  );
}
