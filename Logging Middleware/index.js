
// Logging middleware
const { logger, loggingMiddleware } = require('./logging');

// Validation middleware
const { 
  validateShortenRequest, 
  validateShortcodeParam, 
  validateUrl, 
  validateShortcode 
} = require('./validation');

// Error handling middleware
const { 
  AppError, 
  asyncHandler, 
  globalErrorHandler, 
  notFoundHandler 
} = require('./errorHandler');

// Security middleware
const { 
  rateLimit, 
  securityHeaders, 
  cors, 
  sanitizeRequest 
} = require('./security');

module.exports = {
  // Logging
  logger,
  loggingMiddleware,
  
  // Validation
  validateShortenRequest,
  validateShortcodeParam,
  validateUrl,
  validateShortcode,
  
  // Error Handling
  AppError,
  asyncHandler,
  globalErrorHandler,
  notFoundHandler,
  
  // Security
  rateLimit,
  securityHeaders,
  cors,
  sanitizeRequest
};