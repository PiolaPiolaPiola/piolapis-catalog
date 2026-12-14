import React from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline } from '@mui/material';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { ColorModeProvider } from './theme/ColorMode';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ColorModeProvider>
      <CssBaseline />
      <HashRouter>
        <App />
      </HashRouter>
    </ColorModeProvider>
  </React.StrictMode>
);
