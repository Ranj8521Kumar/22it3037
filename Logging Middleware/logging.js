
class Logger {
  constructor() {
    this.logs = [];
  }

  log(level, message, metadata = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      message,
      metadata,
      requestId: metadata.requestId || null
    };

    this.logs.push(logEntry);
    
    // Output to console with formatting
    const formattedMessage = `[${logEntry.timestamp}] ${logEntry.level}: ${message}`;
    console.log(formattedMessage, metadata);
    
    return logEntry;
  }

  info(message, metadata = {}) {
    return this.log('info', message, metadata);
  }

  warn(message, metadata = {}) {
    return this.log('warn', message, metadata);
  }

  error(message, metadata = {}) {
    return this.log('error', message, metadata);
  }

  debug(message, metadata = {}) {
    return this.log('debug', message, metadata);
  }

  // Get all logs for debugging/monitoring
  getLogs() {
    return this.logs;
  }

  // Clear logs (useful for testing)
  clearLogs() {
    this.logs = [];
  }
}

// Singleton logger instance
const logger = new Logger();

// Express middleware function
const loggingMiddleware = (req, res, next) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Add requestId to request object
  req.requestId = requestId;
  
  // Log incoming request
  logger.info(`Incoming ${req.method} request`, {
    requestId,
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress,
    body: req.method === 'POST' ? req.body : undefined
  });

  // Override res.json to log responses
  const originalJson = res.json;
  res.json = function(body) {
    logger.info(`Response sent`, {
      requestId,
      statusCode: res.statusCode,
      responseBody: body
    });
    return originalJson.call(this, body);
  };

  // Log response completion
  res.on('finish', () => {
    logger.info(`Request completed`, {
      requestId,
      statusCode: res.statusCode,
      responseTime: Date.now() - parseInt(requestId.split('_')[1])
    });
  });

  next();
};

module.exports = {
  logger,
  loggingMiddleware
};