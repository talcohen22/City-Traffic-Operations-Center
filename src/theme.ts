import { createTheme, responsiveFontSizes } from '@mui/material/styles'

export const theme = responsiveFontSizes(
  createTheme({
    palette: {
      primary: { main: '#14425f' },
      secondary: { main: '#0f7c8c' },
      error: { main: '#c62828' },
      warning: { main: '#f2a900', contrastText: '#1d1d1d' },
      success: { main: '#2e7d32' },
      background: { default: '#eef2f5' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700, fontSize: '1.05rem' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiButton: { defaultProps: { disableElevation: true } },
    },
  }),
)
