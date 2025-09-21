const express = require('express');
const { 
  loggingMiddleware, 
  logger, 
  securityHeaders, 
  cors, 
  sanitizeRequest, 
  rateLimit, 
  notFoundHandler, 
  globalErrorHandler 
} = require('../Logging Middleware');
const apiRoutes = require('./routes/api');

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

// Trust proxy for accurate IP addresses (important for analytics)
app.set('trust proxy', true);

// Apply security middleware first
app.use(securityHeaders);
app.use(cors);

// Request parsing middleware
app.use(express.json({ limit: '10mb' })); 
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Request sanitization
app.use(sanitizeRequest);

// Rate limiting
app.use(rateLimit(100, 15 * 60 * 1000)); // 100 requests per 15 minutes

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
app.use('*', notFoundHandler);

// Global error handler
app.use(globalErrorHandler);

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