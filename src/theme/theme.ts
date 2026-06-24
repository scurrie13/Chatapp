import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#ff8f00',
    },
    background: {
      default: '#0d1117',
      paper: '#161b22',
    },
    error: {
      main: '#f44336',
    },
    warning: {
      main: '#ff8f00',
    },
    success: {
      main: '#2e7d32',
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

export default theme;
