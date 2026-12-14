import { Link as RouterLink, Outlet } from 'react-router-dom';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import { T } from '../constants/texts';

export default function AppLayout() {
  return (
    <>
      <AppBar position="static" elevation={0} color="primary">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {T.app.name}
          </Typography>
          <Button color="inherit" component={RouterLink} to="/projects">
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
