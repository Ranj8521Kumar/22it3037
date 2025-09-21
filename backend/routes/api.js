
const express = require('express');
const { urlShortenerService } = require('../services/urlShortenerService');
const { 
  logger, 
  validateShortenRequest, 
  validateShortcodeParam, 
  asyncHandler 
} = require('../../Logging Middleware');

const router = express.Router();

/**
 * POST /shorturls - Create a shortened URL
 */
router.post('/shorturls', validateShortenRequest, asyncHandler(async (req, res) => {
  const { url, validity, shortcode } = req.body;

  logger.info('Received URL shortening request', {
    requestId: req.requestId,
    url,
    validity,
    shortcode
  });

  // Create short URL
  const result = urlShortenerService.createShortUrl({
    url,
    validity,
    shortcode
  });

  if (result.error) {
    logger.warn('Short URL creation failed', {
      requestId: req.requestId,
      error: result.error,
      code: result.code
    });

    return res.status(result.statusCode || 400).json({
      error: result.error,
      message: result.message,
      code: result.code
    });
  }

  logger.info('Short URL created successfully', {
    requestId: req.requestId,
    originalUrl: url,
    shortLink: result.shortLink
  });

  // Return 201 Created with the shortened URL
  return res.status(201).json(result);
}));

/**
 * GET /shorturls/:shortcode - Get analytics for a shortened URL
 */
router.get('/shorturls/:shortcode', validateShortcodeParam, asyncHandler(async (req, res) => {
  const { shortcode } = req.params;

  logger.info('Received analytics request', {
    requestId: req.requestId,
    shortcode
  });

  // Get analytics
  const analytics = urlShortenerService.getAnalytics(shortcode);

  if (analytics.error) {
    logger.warn('Analytics retrieval failed', {
      requestId: req.requestId,
      shortcode,
      error: analytics.error
    });

    return res.status(analytics.statusCode || 404).json({
      error: analytics.error,
      message: analytics.message,
      code: analytics.code
    });
  }

  logger.info('Analytics retrieved successfully', {
    requestId: req.requestId,
    shortcode,
    totalClicks: analytics.totalClicks
  });

  return res.status(200).json(analytics);
}));

/**
 * GET /:shortcode - Redirect to original URL (click tracking)
 */
router.get('/:shortcode', validateShortcodeParam, asyncHandler(async (req, res) => {
  const { shortcode } = req.params;

  logger.info('Received redirection request', {
    requestId: req.requestId,
    shortcode,
    userAgent: req.get('User-Agent'),
    referrer: req.get('Referer') || 'direct'
  });

  // Prepare click metadata
  const clickMetadata = {
    referrer: req.get('Referer') || 'direct',
    userAgent: req.get('User-Agent') || 'unknown',
    ip: req.ip || req.connection.remoteAddress || 'unknown'
  };

  // Process click and get original URL
  const result = urlShortenerService.processClick(shortcode, clickMetadata);

  if (result.error) {
    logger.warn('Redirection failed', {
      requestId: req.requestId,
      shortcode,
      error: result.error
    });

    return res.status(result.statusCode || 404).json({
      error: result.error,
      message: result.message,
      code: result.code
    });
  }

  logger.info('Redirecting to original URL', {
    requestId: req.requestId,
    shortcode,
    originalUrl: result.originalUrl,
    ip: clickMetadata.ip
  });

  // Redirect to original URL
  return res.redirect(302, result.originalUrl);
}));

/**
 * GET /admin/stats - Get service statistics (for monitoring)
 */
router.get('/admin/stats', asyncHandler(async (req, res) => {
  logger.info('Received service statistics request', {
    requestId: req.requestId
  });

  const stats = urlShortenerService.getServiceStats();
  
  return res.status(200).json({
    ...stats,
    serverTime: new Date().toISOString(),
    uptime: process.uptime()
  });
}));

/**
 * POST /admin/maintenance - Perform maintenance (cleanup expired URLs)
 */
router.post('/admin/maintenance', asyncHandler(async (req, res) => {
  logger.info('Received maintenance request', {
    requestId: req.requestId
  });

  const cleanedCount = urlShortenerService.performMaintenance();
  
  return res.status(200).json({
    message: 'Maintenance completed successfully',
    expiredUrlsRemoved: cleanedCount,
    timestamp: new Date().toISOString()
  });
}));

module.exports = router;