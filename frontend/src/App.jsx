import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container } from '@mui/material';
import Navigation from './components/Navigation';
import UrlShortener from './components/UrlShortener';
import Statistics from './components/Statistics';
import './App.css';

// Create Material UI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Navigation />
          <Container 
            maxWidth="xl" 
            sx={{ 
              mt: 4, 
              mb: 4, 
              px: { xs: 2, sm: 3, md: 4 },
              width: '100%'
            }}
          >
            <Routes>
              <Route path="/" element={<Navigate to="/shortener" replace />} />
              <Route path="/shortener" element={<UrlShortener />} />
              <Route path="/statistics" element={<Statistics />} />
            </Routes>
          </Container>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
