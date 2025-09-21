
const { logger } = require('./logging');


const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};


// Validate shortcode format (alphanumeric, 4-10 characters)
 
const validateShortcode = (shortcode) => {
  const pattern = /^[a-zA-Z0-9]{4,10}$/;
  return pattern.test(shortcode);
};

/**
 * Middleware to validate URL shortening requests
 */
const validateShortenRequest = (req, res, next) => {
  const { url, validity, shortcode } = req.body;

  logger.debug('Validating shorten request', {
    requestId: req.requestId,
    hasUrl: !!url,
    hasValidity: validity !== undefined,
    hasShortcode: !!shortcode
  });

  // Validate required URL
  if (!url) {
    logger.warn('Validation failed: Missing URL', { requestId: req.requestId });
    return res.status(400).json({
      error: 'Bad Request',
      message: 'URL is required',
      code: 'MISSING_URL'
    });
  }

  // Validate URL format
  if (!validateUrl(url)) {
    logger.warn('Validation failed: Invalid URL format', {
      requestId: req.requestId,
      url
    });
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid URL format',
      code: 'INVALID_URL'
    });
  }

  // Validate validity if provided
  if (validity !== undefined) {
    if (typeof validity !== 'number' || validity <= 0) {
      logger.warn('Validation failed: Invalid validity', {
        requestId: req.requestId,
        validity
      });
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Validity must be a positive number representing minutes',
        code: 'INVALID_VALIDITY'
      });
    }
  }

  // Validate custom shortcode if provided
  if (shortcode !== undefined) {
    if (!validateShortcode(shortcode)) {
      logger.warn('Validation failed: Invalid shortcode format', {
        requestId: req.requestId,
        shortcode
      });
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Shortcode must be 4-10 alphanumeric characters',
        code: 'INVALID_SHORTCODE'
      });
    }
  }

  logger.debug('Request validation passed', { requestId: req.requestId });
  next();
};

/**
 * Middleware to validate shortcode parameters
 */
const validateShortcodeParam = (req, res, next) => {
  const { shortcode } = req.params;

  if (!shortcode) {
    logger.warn('Validation failed: Missing shortcode parameter', {
      requestId: req.requestId
    });
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Shortcode parameter is required',
      code: 'MISSING_SHORTCODE'
    });
  }

  if (!validateShortcode(shortcode)) {
    logger.warn('Validation failed: Invalid shortcode parameter', {
      requestId: req.requestId,
      shortcode
    });
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid shortcode format',
      code: 'INVALID_SHORTCODE_FORMAT'
    });
  }

  next();
};

module.exports = {
  validateShortenRequest,
  validateShortcodeParam,
  validateUrl,
  validateShortcode
};