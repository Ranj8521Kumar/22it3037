const express = require('express');
const { loggingMiddleware, logger } = require('./middleware/logging');
const apiRoutes = require('./routes/api');

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

app.use(express.json({ limit: '10mb' })); 
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Trust proxy for accurate IP addresses (important for analytics)
app.set('trust proxy', true);

// Apply mandatory logging middleware
app.use(loggingMiddleware);

// Health check endpoint
app.get('/health', (req, res) => {
  logger.info('Health check requested', { requestId: req.requestId });
  
  res.status(200).json({
    status: 'healthy',
    service: 'URL Shortener Microservice',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.use('/', apiRoutes);

// 404 handler for undefined routes
app.use('*', (req, res) => {
  logger.warn('Route not found', {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl
  });

  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    code: 'ROUTE_NOT_FOUND',
    availableEndpoints: {
      'POST /shorturls': 'Create a new shortened URL',
      'GET /shorturls/:shortcode': 'Get analytics for a shortened URL',
      'GET /:shortcode': 'Redirect to original URL',
      'GET /health': 'Health check endpoint',
      'GET /admin/stats': 'Service statistics',
      'POST /admin/maintenance': 'Perform maintenance'
    }
  });
});

// Global error handler
app.use((error, req, res, next) => {
  logger.error('Unhandled application error', {
    requestId: req.requestId,
    error: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method
  });

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
    code: 'UNHANDLED_ERROR'
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

// Start the server
const server = app.listen(PORT, HOST, () => {
  logger.info('URL Shortener Microservice started', {
    port: PORT,
    host: HOST,
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version
  });

  console.log(`
URL Shortener Microservice running at http://${HOST}:${PORT}/
  `);
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    logger.error(`Port ${PORT} is already in use`);
    console.error(`Error: Port ${PORT} is already in use. Please try a different port.`);
  } else {
    logger.error('Server error', { error: error.message });
    console.error('Server error:', error);
  }
  process.exit(1);
});

module.exports = app;