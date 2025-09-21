// API configuration
export const API_BASE_URL = 'http://localhost:3001';

export const API_ENDPOINTS = {
  shortenUrl: '/shorturls',
  getAnalytics: (shortcode) => `/shorturls/${shortcode}`,
  redirect: (shortcode) => `/${shortcode}`,
  stats: '/admin/stats'
};