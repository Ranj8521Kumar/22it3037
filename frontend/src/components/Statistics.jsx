import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
  Alert,
  CircularProgress,
  TextField,
  InputAdornment,
  Divider
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Link as LinkIcon,
  Schedule as ScheduleIcon,
  TravelExplore as LocationIcon,
  Source as ReferrerIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

const Statistics = () => {
  const [shortcodeInput, setShortcodeInput] = useState('');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [selectedClick, setSelectedClick] = useState(null);

  const fetchAnalytics = async (shortcode) => {
    if (!shortcode.trim()) {
      setError('Please enter a shortcode');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalyticsData(null);

    try {
      const response = await axios.get(`${API_BASE_URL}${API_ENDPOINTS.getAnalytics(shortcode.trim())}`);
      setAnalyticsData(response.data);
    } catch (err) {
      let errorMessage = 'Failed to fetch analytics data';
      
      if (err.response?.status === 404) {
        errorMessage = 'Shortcode not found';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchAnalytics(shortcodeInput);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleViewDetails = (click) => {
    setSelectedClick(click);
    setDetailsDialog(true);
  };

  const closeDetailsDialog = () => {
    setDetailsDialog(false);
    setSelectedClick(null);
  };

  const getStatusChip = (isExpired, expiryDate) => {
    if (isExpired) {
      return <Chip label="Expired" color="error" size="small" />;
    } else {
      const now = new Date();
      const expiry = new Date(expiryDate);
      const hoursLeft = Math.ceil((expiry - now) / (1000 * 60 * 60));
      
      if (hoursLeft < 1) {
        return <Chip label="Expiring Soon" color="warning" size="small" />;
      } else {
        return <Chip label="Active" color="success" size="small" />;
      }
    }
  };

  return (
    <Box sx={{ 
      maxWidth: { xs: '100%', sm: 800, md: 1000, lg: 1200 }, 
      mx: 'auto', 
      p: { xs: 2, sm: 3 },
      width: '100%'
    }}>
      <Typography 
        variant="h4" 
        gutterBottom 
        align="center" 
        color="primary"
        sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' } }}
      >
        URL Statistics
      </Typography>
      
      <Typography 
        variant="body1" 
        align="center" 
        color="text.secondary" 
        sx={{ 
          mb: 4,
          fontSize: { xs: '0.875rem', sm: '1rem' }
        }}
      >
        View detailed analytics for your shortened URLs
      </Typography>

      {/* Search Section */}
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box sx={{ 
          display: 'flex', 
          gap: 2, 
          alignItems: 'flex-end',
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          <TextField
            fullWidth
            label="Enter Shortcode"
            placeholder="e.g., abc123"
            value={shortcodeInput}
            onChange={(e) => setShortcodeInput(e.target.value)}
            onKeyPress={handleKeyPress}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            helperText="Enter the shortcode (e.g., from http://localhost:3001/abc123)"
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={loading || !shortcodeInput.trim()}
            sx={{ 
              minWidth: { xs: '100%', sm: 120 }, 
              height: 56,
              width: { xs: '100%', sm: 'auto' }
            }}
          >
            {loading ? <CircularProgress size={20} /> : 'Get Analytics'}
          </Button>
        </Box>
      </Paper>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Analytics Data Display */}
      {analyticsData && (
        <Box>
          {/* Overview Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <ViewIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="primary">
                    {analyticsData.totalClicks || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Clicks
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <LinkIcon color="secondary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" color="secondary">
                    {analyticsData.uniqueClicks || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Unique Clicks
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <ScheduleIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="body1" color="info">
                    {formatDate(analyticsData.createdAt)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Created At
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  {getStatusChip(analyticsData.isExpired, analyticsData.expiryDate)}
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Status
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* URL Information */}
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              URL Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Shortcode:
              </Typography>
              <Typography variant="body1" fontFamily="monospace">
                {analyticsData.shortcode}
              </Typography>
            </Box>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Original URL:
              </Typography>
              <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                {analyticsData.originalUrl}
              </Typography>
            </Box>
            
            {analyticsData.lastAccessed && (
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Last Accessed:
                </Typography>
                <Typography variant="body1">
                  {formatDate(analyticsData.lastAccessed)}
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Click Details Table */}
          {analyticsData.clicks && analyticsData.clicks.length > 0 && (
            <Paper elevation={2} sx={{ mb: 3 }}>
              <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6">
                  Click History ({analyticsData.clicks.length} clicks)
                </Typography>
              </Box>
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Referrer</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>IP Address</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analyticsData.clicks.map((click, index) => (
                      <TableRow key={index} hover>
                        <TableCell>
                          {formatTimestamp(click.timestamp)}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={click.referrer || 'Direct'} 
                            size="small" 
                            variant="outlined"
                            icon={<ReferrerIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={`${click.country || 'Unknown'}, ${click.city || 'Unknown'}`}
                            size="small" 
                            variant="outlined"
                            icon={<LocationIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            {click.ip || 'Unknown'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleViewDetails(click)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {/* Referrer Statistics */}
          {analyticsData.referrers && Object.keys(analyticsData.referrers).length > 0 && (
            <Paper elevation={2} sx={{ mb: 3 }}>
              <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h6">
                  Top Referrers
                </Typography>
              </Box>
              
              <Box sx={{ p: 3 }}>
                <Grid container spacing={2}>
                  {Object.entries(analyticsData.referrers).map(([referrer, count]) => (
                    <Grid item xs={12} sm={6} md={4} key={referrer}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {referrer || 'Direct'}
                          </Typography>
                          <Typography variant="h6">
                            {count} clicks
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Paper>
          )}

          {/* No clicks message */}
          {analyticsData.totalClicks === 0 && (
            <Alert severity="info" sx={{ mb: 3 }}>
              No clicks recorded for this short URL yet.
            </Alert>
          )}
        </Box>
      )}

      {/* Click Details Dialog */}
      <Dialog 
        open={detailsDialog} 
        onClose={closeDetailsDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Click Details
        </DialogTitle>
        <DialogContent>
          {selectedClick && (
            <Box sx={{ mt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Timestamp:
                  </Typography>
                  <Typography variant="body1">
                    {formatTimestamp(selectedClick.timestamp)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    IP Address:
                  </Typography>
                  <Typography variant="body1" fontFamily="monospace">
                    {selectedClick.ip || 'Unknown'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Referrer:
                  </Typography>
                  <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                    {selectedClick.referrer || 'Direct access'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Country:
                  </Typography>
                  <Typography variant="body1">
                    {selectedClick.country || 'Unknown'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    City:
                  </Typography>
                  <Typography variant="body1">
                    {selectedClick.city || 'Unknown'}
                  </Typography>
                </Grid>
                
                {selectedClick.userAgent && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      User Agent:
                    </Typography>
                    <Typography variant="body2" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                      {selectedClick.userAgent}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDetailsDialog} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Instructions */}
      {!analyticsData && !loading && !error && (
        <Paper elevation={1} sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Typography variant="h6" gutterBottom>
            How to Use Statistics
          </Typography>
          <Box component="ul" sx={{ mt: 2, pl: 2 }}>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              Enter the shortcode (the part after the last slash in your short URL)
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              View total clicks, unique visitors, and creation date
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              Analyze click history with timestamps and referrer information
            </Typography>
            <Typography component="li" variant="body2">
              See geographical distribution of your clicks
            </Typography>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default Statistics;