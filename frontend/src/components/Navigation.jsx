import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import LinkIcon from '@mui/icons-material/Link';
import AnalyticsIcon from '@mui/icons-material/Analytics';

const Navigation = () => {
  const location = useLocation();

  return (
    <AppBar position="static" elevation={2}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <LinkIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div">
            URL Shortener
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            color="inherit"
            component={RouterLink}
            to="/shortener"
            startIcon={<LinkIcon />}
            variant={location.pathname === '/shortener' ? 'outlined' : 'text'}
            sx={{
              borderColor: location.pathname === '/shortener' ? 'white' : 'transparent',
              color: 'white'
            }}
          >
            URL Shortener
          </Button>
          
          <Button
            color="inherit"
            component={RouterLink}
            to="/statistics"
            startIcon={<AnalyticsIcon />}
            variant={location.pathname === '/statistics' ? 'outlined' : 'text'}
            sx={{
              borderColor: location.pathname === '/statistics' ? 'white' : 'transparent',
              color: 'white'
            }}
          >
            Statistics
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;