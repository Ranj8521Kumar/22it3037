/**
 * In-memory data storage for URL Shortener Microservice
 * Contains data structures for URLs, analytics, and click tracking
 */

const { v4: uuidv4 } = require('uuid');

class DataStore {
  constructor() {
    // Main URL storage: shortcode -> URL data
    this.urls = new Map();
    
    // Analytics storage: shortcode -> analytics data
    this.analytics = new Map();
    
    // Click tracking: array of click events
    this.clicks = new Map(); // shortcode -> array of click events
    
    // Shortcode to ensure uniqueness
    this.shortcodes = new Set();
  }

  /**
   * Store a new shortened URL
   */
  storeUrl(urlData) {
    const {
      shortcode,
      originalUrl,
      expiryDate,
      createdAt = new Date(),
      customShortcode = false
    } = urlData;

    // Store URL data
    this.urls.set(shortcode, {
      shortcode,
      originalUrl,
      expiryDate,
      createdAt,
      customShortcode,
      isActive: true
    });

    // Initialize analytics
    this.analytics.set(shortcode, {
      totalClicks: 0,
      uniqueClicks: 0,
      createdAt,
      lastAccessed: null,
      referrers: {},
      geographicalData: {},
      dailyClicks: {}
    });

    // Initialize clicks array
    this.clicks.set(shortcode, []);

    // Add to shortcodes set
    this.shortcodes.add(shortcode);

    return true;
  }

  /**
   * Get URL data by shortcode
   */
  getUrl(shortcode) {
    return this.urls.get(shortcode);
  }

  /**
   * Check if URL is expired
   */
  isUrlExpired(shortcode) {
    const urlData = this.urls.get(shortcode);
    if (!urlData) return true;
    
    if (urlData.expiryDate && new Date() > urlData.expiryDate) {
      return true;
    }
    return false;
  }

  /**
   * Check if shortcode exists
   */
  shortcodeExists(shortcode) {
    return this.shortcodes.has(shortcode);
  }

  /**
   * Record a click event
   */
  recordClick(shortcode, clickData) {
    const {
      timestamp = new Date(),
      referrer = 'direct',
      userAgent = 'unknown',
      ip = 'unknown',
      country = 'unknown',
      city = 'unknown'
    } = clickData;

    // Add click event
    const clickEvent = {
      id: uuidv4(),
      timestamp,
      referrer,
      userAgent,
      ip,
      country,
      city
    };

    // Store click event
    const clicks = this.clicks.get(shortcode) || [];
    clicks.push(clickEvent);
    this.clicks.set(shortcode, clicks);

    // Update analytics
    const analytics = this.analytics.get(shortcode);
    if (analytics) {
      analytics.totalClicks++;
      analytics.lastAccessed = timestamp;
      
      // Update referrers
      analytics.referrers[referrer] = (analytics.referrers[referrer] || 0) + 1;
      
      // Update geographical data
      const location = `${city}, ${country}`;
      analytics.geographicalData[location] = (analytics.geographicalData[location] || 0) + 1;
      
      // Update daily clicks
      const dateKey = timestamp.toISOString().split('T')[0];
      analytics.dailyClicks[dateKey] = (analytics.dailyClicks[dateKey] || 0) + 1;
      
      // Update unique clicks (simplified - based on IP)
      const uniqueIps = new Set(this.clicks.get(shortcode).map(click => click.ip));
      analytics.uniqueClicks = uniqueIps.size;

      this.analytics.set(shortcode, analytics);
    }

    return clickEvent;
  }

  /**
   * Get analytics for a shortcode
   */
  getAnalytics(shortcode) {
    const urlData = this.urls.get(shortcode);
    const analytics = this.analytics.get(shortcode);
    const clicks = this.clicks.get(shortcode) || [];

    if (!urlData || !analytics) {
      return null;
    }

    return {
      shortcode,
      originalUrl: urlData.originalUrl,
      createdAt: urlData.createdAt,
      expiryDate: urlData.expiryDate,
      totalClicks: analytics.totalClicks,
      uniqueClicks: analytics.uniqueClicks,
      lastAccessed: analytics.lastAccessed,
      referrers: analytics.referrers,
      geographicalData: analytics.geographicalData,
      dailyClicks: analytics.dailyClicks,
      clickHistory: clicks.map(click => ({
        timestamp: click.timestamp,
        referrer: click.referrer,
        location: `${click.city}, ${click.country}`
      }))
    };
  }

  /**
   * Clean up expired URLs (optional maintenance function)
   */
  cleanupExpiredUrls() {
    const now = new Date();
    const expiredShortcodes = [];

    for (const [shortcode, urlData] of this.urls.entries()) {
      if (urlData.expiryDate && now > urlData.expiryDate) {
        expiredShortcodes.push(shortcode);
      }
    }

    expiredShortcodes.forEach(shortcode => {
      this.urls.delete(shortcode);
      this.analytics.delete(shortcode);
      this.clicks.delete(shortcode);
      this.shortcodes.delete(shortcode);
    });

    return expiredShortcodes.length;
  }

  /**
   * Get all URLs (for debugging)
   */
  getAllUrls() {
    return Array.from(this.urls.entries()).map(([shortcode, data]) => ({
      shortcode,
      ...data
    }));
  }

  /**
   * Get storage statistics
   */
  getStorageStats() {
    return {
      totalUrls: this.urls.size,
      totalClicks: Array.from(this.analytics.values()).reduce((sum, analytics) => sum + analytics.totalClicks, 0),
      activeShortcodes: this.shortcodes.size
    };
  }
}

// Singleton data store instance
const dataStore = new DataStore();

module.exports = {
  DataStore,
  dataStore
};