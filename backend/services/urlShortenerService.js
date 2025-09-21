
const validator = require('validator');
const { dataStore } = require('../models/dataStore');
const { logger } = require('../../Logging Middleware/logging');

class UrlShortenerService {
  constructor() {
    // Characters allowed in shortcodes
    this.shortcodeChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    this.defaultValidityMinutes = 30;
    this.maxCustomShortcodeLength = 20;
    this.minCustomShortcodeLength = 3;
  }

  /**
   * Validate URL format
   */
  isValidUrl(url) {
    try {
      // Use validator library for URL validation
      return validator.isURL(url, {
        protocols: ['http', 'https'],
        require_protocol: true,
        require_host: true,
        require_valid_protocol: true,
        allow_underscores: true
      });
    } catch (error) {
      logger.error('URL validation error', { url, error: error.message });
      return false;
    }
  }

  /**
   * Validate custom shortcode
   */
  isValidShortcode(shortcode) {
    if (!shortcode || typeof shortcode !== 'string') {
      return false;
    }

    // Check length
    if (shortcode.length < this.minCustomShortcodeLength || 
        shortcode.length > this.maxCustomShortcodeLength) {
      return false;
    }

    // Check if alphanumeric
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;
    return alphanumericRegex.test(shortcode);
  }

  /**
   * Generate a unique shortcode
   */
  generateShortcode(length = 6) {
    let shortcode;
    let attempts = 0;
    const maxAttempts = 1000;

    do {
      shortcode = '';
      for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * this.shortcodeChars.length);
        shortcode += this.shortcodeChars[randomIndex];
      }
      attempts++;
      
      if (attempts > maxAttempts) {
        // If we can't generate a unique shortcode, increase length
        length++;
        attempts = 0;
        logger.warn('Increasing shortcode length due to collisions', { newLength: length });
      }
    } while (dataStore.shortcodeExists(shortcode) && attempts < maxAttempts);

    if (attempts >= maxAttempts) {
      throw new Error('Unable to generate unique shortcode');
    }

    return shortcode;
  }

  /**
   * Calculate expiry date
   */
  calculateExpiryDate(validityMinutes) {
    if (!validityMinutes || validityMinutes <= 0) {
      validityMinutes = this.defaultValidityMinutes;
    }

    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + validityMinutes);
    return expiryDate;
  }

  /**
   * Create a shortened URL
   */
  createShortUrl(urlData) {
    const { url, validity, shortcode: customShortcode } = urlData;

    logger.info('Creating short URL', { originalUrl: url, customShortcode, validity });

    // Validate original URL
    if (!this.isValidUrl(url)) {
      throw new Error('Invalid URL format');
    }

    let finalShortcode;
    let isCustomShortcode = false;

    // Handle custom shortcode
    if (customShortcode) {
      if (!this.isValidShortcode(customShortcode)) {
        throw new Error('Invalid shortcode format. Must be alphanumeric, 3-20 characters long');
      }

      if (dataStore.shortcodeExists(customShortcode)) {
        throw new Error('Shortcode already exists');
      }

      finalShortcode = customShortcode;
      isCustomShortcode = true;
    } else {
      // Generate automatic shortcode
      finalShortcode = this.generateShortcode();
    }

    // Calculate expiry date
    const expiryDate = this.calculateExpiryDate(validity);

    // Create URL data object
    const newUrlData = {
      shortcode: finalShortcode,
      originalUrl: url,
      expiryDate,
      createdAt: new Date(),
      customShortcode: isCustomShortcode
    };

    // Store in data store
    dataStore.storeUrl(newUrlData);

    logger.info('Short URL created successfully', { 
      shortcode: finalShortcode, 
      originalUrl: url,
      expiryDate: expiryDate.toISOString()
    });

    // Get the actual host and port from environment or use defaults
    const host = process.env.HOST || 'localhost';
    const port = process.env.PORT || 3000;
    
    return {
      shortLink: `http://${host}:${port}/${finalShortcode}`,
      expiry: expiryDate.toISOString()
    };
  }

  /**
   * Get original URL by shortcode
   */
  getOriginalUrl(shortcode) {
    logger.info('Retrieving original URL', { shortcode });

    // Check if shortcode exists
    const urlData = dataStore.getUrl(shortcode);
    if (!urlData) {
      throw new Error('Shortcode not found');
    }

    // Check if URL is expired
    if (dataStore.isUrlExpired(shortcode)) {
      logger.warn('Attempted access to expired URL', { shortcode });
      throw new Error('Short link has expired');
    }

    return urlData;
  }

  /**
   * Record a click and return original URL
   */
  processClick(shortcode, clickMetadata = {}) {
    logger.info('Processing click', { shortcode });

    // Get original URL
    const urlData = this.getOriginalUrl(shortcode);

    // Extract click metadata
    const {
      referrer = 'direct',
      userAgent = 'unknown',
      ip = 'unknown'
    } = clickMetadata;

    // Simple geolocation (in real app, you'd use a geolocation service)
    const geolocation = this.getGeolocationFromIP(ip);

    // Record click
    const clickData = {
      timestamp: new Date(),
      referrer,
      userAgent,
      ip,
      country: geolocation.country,
      city: geolocation.city
    };

    dataStore.recordClick(shortcode, clickData);

    logger.info('Click recorded successfully', { shortcode, ip, referrer });

    return urlData.originalUrl;
  }

  /**
   * Get analytics for a shortcode
   */
  getAnalytics(shortcode) {
    logger.info('Retrieving analytics', { shortcode });

    const analytics = dataStore.getAnalytics(shortcode);
    if (!analytics) {
      throw new Error('Shortcode not found');
    }

    return analytics;
  }

  /**
   * Simple geolocation from IP (placeholder implementation)
   * In a real application, you would use a proper geolocation service
   */
  getGeolocationFromIP(ip) {
    // Placeholder implementation - returns default values
    // In production, integrate with services like MaxMind, ipstack, etc.
    return {
      country: 'Unknown',
      city: 'Unknown'
    };
  }

  /**
   * Cleanup expired URLs
   */
  performMaintenance() {
    logger.info('Performing maintenance - cleaning up expired URLs');
    const cleanedCount = dataStore.cleanupExpiredUrls();
    logger.info('Maintenance completed', { expiredUrlsRemoved: cleanedCount });
    return cleanedCount;
  }

  /**
   * Get service statistics
   */
  getServiceStats() {
    return dataStore.getStorageStats();
  }
}

// Singleton service instance
const urlShortenerService = new UrlShortenerService();

module.exports = {
  UrlShortenerService,
  urlShortenerService
};