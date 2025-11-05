import * as React from 'react';

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { NotificationProvider } from './contexts/NotificationContext';

import './index.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider
        theme={createTheme({
          typography: {
            fontFamily: '"Inter", sans-serif',
          },
          palette: {
            background: {
              default: '#F5F1F0', // Sätt global bakgrundsfärg via temat
            },
          },
        })}
      >
        <NotificationProvider>
          <ErrorBoundary>
            <CssBaseline />
            <App />
          </ErrorBoundary>
        </NotificationProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
