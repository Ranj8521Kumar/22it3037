
const { logger } = require('./logging');

/**
 * Custom error class for application errors
 */
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Async error wrapper to catch promise rejections
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle different types of errors
 */
const handleError = (error, req) => {
  let err = { ...error };
  err.message = error.message;

  // Log error details
  logger.error('Error occurred', {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
    statusCode: err.statusCode,
    code: err.code,
    url: req.originalUrl,
    method: req.method,
    userAgent: req.get('User-Agent')
  });

  // Duplicate key error
  if (error.code === 'DUPLICATE_SHORTCODE') {
    err = new AppError('Shortcode already exists', 409, 'DUPLICATE_SHORTCODE');
  }

  // Not found error
  if (error.code === 'SHORTURL_NOT_FOUND') {
    err = new AppError('Shortened URL not found', 404, 'SHORTURL_NOT_FOUND');
  }

  // Expired URL error
  if (error.code === 'SHORTURL_EXPIRED') {
    err = new AppError('Shortened URL has expired', 410, 'SHORTURL_EXPIRED');
  }

  return err;
};

/**
 * Development error response with full details
 */
const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    error: err.message,
    code: err.code || 'UNKNOWN_ERROR',
    stack: err.stack,
    statusCode: err.statusCode || 500
  });
};

/**
 * Production error response with limited details
 */
const sendErrorProd = (err, res) => {
  // Operational errors: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      message: 'An error occurred while processing your request'
    });
  } else {
    // Programming or other unknown errors: don't leak details
    res.status(500).json({
      error: 'Internal Server Error',
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong'
    });
  }
};

/**
 * Global error handling middleware
 */
const globalErrorHandler = (error, req, res, next) => {
  const err = handleError(error, req);

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    sendErrorProd(err, res);
  }
};

/**
 * Handle 404 errors for undefined routes
 */
const notFoundHandler = (req, res, next) => {
  logger.warn('Route not found', {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
    userAgent: req.get('User-Agent')
  });

  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    code: 'ROUTE_NOT_FOUND',
    path: req.originalUrl,
    availableEndpoints: {
      'POST /shorturls': 'Create a new shortened URL',
      'GET /shorturls/:shortcode': 'Get analytics for a shortened URL',
      'GET /:shortcode': 'Redirect to original URL',
      'GET /health': 'Health check endpoint',
      'GET /admin/stats': 'Service statistics',
      'POST /admin/maintenance': 'Perform maintenance'
    }
  });
};

module.exports = {
  AppError,
  asyncHandler,
  globalErrorHandler,
  notFoundHandler
};