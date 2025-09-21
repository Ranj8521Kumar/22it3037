import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Card,
  CardContent,
  InputAdornment,
  Divider,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Link as LinkIcon,
  Schedule as ScheduleIcon,
  Code as CodeIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

const UrlShortener = () => {
  const [formData, setFormData] = useState({
    url: '',
    validity: 30,
    shortcode: ''
  });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Validation functions
  const validateUrl = (url) => {
    if (!url) return 'URL is required';
    
    const urlPattern = /^(https?:\/\/)([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    if (!urlPattern.test(url)) {
      return 'Please enter a valid URL (must start with http:// or https://)';
    }
    
    return null;
  };

  const validateShortcode = (shortcode) => {
    if (!shortcode) return null; // Optional field
    
    if (shortcode.length < 3 || shortcode.length > 20) {
      return 'Shortcode must be between 3-20 characters';
    }
    
    if (!/^[a-zA-Z0-9]+$/.test(shortcode)) {
      return 'Shortcode must contain only alphanumeric characters';
    }
    
    return null;
  };

  const validateValidity = (validity) => {
    if (!validity || validity <= 0) {
      return 'Validity must be greater than 0 minutes';
    }
    
    if (validity > 10080) { // 7 days in minutes
      return 'Validity cannot exceed 7 days (10080 minutes)';
    }
    
    return null;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    
    // Clear result when form changes
    if (result) {
      setResult(null);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    const urlError = validateUrl(formData.url);
    if (urlError) newErrors.url = urlError;
    
    const shortcodeError = validateShortcode(formData.shortcode);
    if (shortcodeError) newErrors.shortcode = shortcodeError;
    
    const validityError = validateValidity(formData.validity);
    if (validityError) newErrors.validity = validityError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const payload = {
        url: formData.url,
        validity: parseInt(formData.validity)
      };

      if (formData.shortcode.trim()) {
        payload.shortcode = formData.shortcode.trim();
      }

      const response = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.shortenUrl}`, payload);
      
      setResult({
        success: true,
        shortLink: response.data.shortLink,
        expiry: response.data.expiry,
        originalUrl: formData.url
      });
      
      // Reset form
      setFormData({
        url: '',
        validity: 30,
        shortcode: ''
      });
      
    } catch (error) {
      let errorMessage = 'An error occurred while creating the short URL';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setResult({
        success: false,
        error: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.shortLink) {
      try {
        await navigator.clipboard.writeText(result.shortLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy: ', err);
      }
    }
  };

  const formatExpiryDate = (isoString) => {
    return new Date(isoString).toLocaleString();
  };

  return (
    <Box sx={{ 
      maxWidth: { xs: '100%', sm: 600, md: 800 }, 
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
        URL Shortener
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
        Create shortened URLs with optional custom shortcodes and validity periods
      </Typography>

      <Paper elevation={3} sx={{ p: 4, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {/* URL Input */}
            <TextField
              fullWidth
              label="Original URL"
              placeholder="https://example.com/very-long-url"
              value={formData.url}
              onChange={(e) => handleInputChange('url', e.target.value)}
              error={!!errors.url}
              helperText={errors.url || 'Enter the URL you want to shorten'}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon color="action" />
                  </InputAdornment>
                ),
              }}
              required
            />

            <Box sx={{ 
              display: 'flex', 
              gap: 2, 
              flexDirection: { xs: 'column', sm: 'row' },
              flexWrap: 'wrap' 
            }}>
              {/* Validity Period */}
              <TextField
                label="Validity (minutes)"
                type="number"
                value={formData.validity}
                onChange={(e) => handleInputChange('validity', e.target.value)}
                error={!!errors.validity}
                helperText={errors.validity || 'URL expiry time in minutes'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ScheduleIcon color="action" />
                    </InputAdornment>
                  ),
                  inputProps: { min: 1, max: 10080 }
                }}
                sx={{ 
                  minWidth: { xs: '100%', sm: 200 },
                  flex: { xs: '1 1 100%', sm: '1 1 auto' }
                }}
                required
              />

              {/* Custom Shortcode */}
              <TextField
                label="Preferred Shortcode (Optional)"
                placeholder="mylink"
                value={formData.shortcode}
                onChange={(e) => handleInputChange('shortcode', e.target.value)}
                error={!!errors.shortcode}
                helperText={errors.shortcode || '3-20 alphanumeric characters'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CodeIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ 
                  minWidth: { xs: '100%', sm: 250 },
                  flexGrow: 1 
                }}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2, py: 1.5 }}
            >
              {loading ? (
                <>
                  <CircularProgress size={20} sx={{ mr: 1 }} />
                  Creating Short URL...
                </>
              ) : (
                'Shorten URL'
              )}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* Result Display */}
      {result && (
        <Card elevation={2} sx={{ mb: 3 }}>
          <CardContent>
            {result.success ? (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CheckIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" color="success.main">
                    Short URL Created Successfully!
                  </Typography>
                </Box>
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Original URL:
                  </Typography>
                  <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                    {result.originalUrl}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Short URL:
                  </Typography>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 1,
                    flexDirection: { xs: 'column', sm: 'row' }
                  }}>
                    <Typography 
                      variant="h6" 
                      color="primary" 
                      sx={{ 
                        flexGrow: 1, 
                        wordBreak: 'break-all',
                        fontSize: { xs: '1rem', sm: '1.25rem' },
                        mb: { xs: 1, sm: 0 }
                      }}
                    >
                      {result.shortLink}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleCopy}
                      startIcon={copied ? <CheckIcon /> : <CopyIcon />}
                      color={copied ? 'success' : 'primary'}
                      sx={{ 
                        minWidth: { xs: '100%', sm: 'auto' },
                        alignSelf: { xs: 'stretch', sm: 'auto' }
                      }}
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </Box>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Expires:
                  </Typography>
                  <Chip 
                    label={formatExpiryDate(result.expiry)} 
                    color="warning" 
                    variant="outlined" 
                    icon={<ScheduleIcon />}
                  />
                </Box>
              </Box>
            ) : (
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Error Creating Short URL
                </Typography>
                <Typography variant="body2">
                  {result.error}
                </Typography>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Usage Instructions */}
      <Paper elevation={1} sx={{ p: 3, bgcolor: 'background.paper' }}>
        <Typography variant="h6" gutterBottom>
          Usage Guidelines
        </Typography>
        <Box component="ul" sx={{ mt: 2, pl: 2 }}>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Enter a valid URL starting with http:// or https://
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Validity period can be set from 1 minute to 7 days (10080 minutes)
          </Typography>
          <Typography component="li" variant="body2" sx={{ mb: 1 }}>
            Custom shortcodes must be 3-20 alphanumeric characters (optional)
          </Typography>
          <Typography component="li" variant="body2">
            URLs will automatically expire after the specified validity period
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default UrlShortener;