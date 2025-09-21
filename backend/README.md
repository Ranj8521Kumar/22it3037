# URL Shortener Microservice

A robust HTTP URL Shortener Microservice that provides core URL shortening functionality along with comprehensive analytical capabilities for the shortened links.

## Features

- **URL Shortening**: Convert long URLs to short, manageable links
- **Custom Shortcodes**: Support for user-defined shortcodes
- **Auto-generation**: Automatic unique shortcode generation
- **Expiry Management**: Configurable URL expiration (default: 30 minutes)
- **Click Analytics**: Detailed tracking of clicks and user interactions
- **Geographical Data**: Basic location tracking for clicks
- **Referrer Tracking**: Track traffic sources
- **Comprehensive Logging**: Mandatory logging middleware for all operations
- **Error Handling**: Robust error handling with proper HTTP status codes
-**Health Monitoring**: Built-in health checks and service statistics

## Requirements Met

-**Mandatory Logging Integration**: Custom logging middleware extensively used
-**Microservice Architecture**: Single microservice handling specified API endpoints
-**No Authentication Required**: Pre-authorized access as specified
-**Short Link Uniqueness**: Globally unique shortcodes guaranteed
-**Default Validity**: 30-minute default expiry with configurable options
-**Custom Shortcodes**: Alphanumeric, reasonable length validation
-**Redirection**: Proper HTTP redirects to original URLs
-**Error Handling**: Comprehensive error responses with proper status codes

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Service

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Documentation

### 1. Create Short URL

**Endpoint:** `POST /shorturls`

**Description:** Creates a new shortened URL.

**Request Body:**
```json
{
  "url": "https://very-very-very-long-and-descriptive-subdomain-that-goes-on-and-on.somedomain.com/additional/directory/levels/for/more/length/really-log-sub-domain/a-really-log-page",
  "validity": 30,
  "shortcode": "abcd1"
}
```

**Parameters:**
- `url` (string, required): The original long URL to be shortened
- `validity` (integer, optional): Duration in minutes for which the short link remains valid. Defaults to 30 minutes
- `shortcode` (string, optional): Custom shortcode. If omitted, a unique shortcode will be generated

**Success Response (201 Created):**
```json
{
  "shortLink": "http://hostname:port/abcd1",
  "expiry": "2025-01-01T00:30:00Z"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid URL format or invalid shortcode
- `409 Conflict`: Custom shortcode already exists
- `500 Internal Server Error`: Unable to generate unique shortcode

### 2. Retrieve Short URL Statistics

**Endpoint:** `GET /shorturls/:shortcode`

**Description:** Retrieves usage statistics for a specific shortened URL.

**Parameters:**
- `shortcode` (string, required): The shortcode to get statistics for

**Success Response (200 OK):**
```json
{
  "shortcode": "abcd1",
  "originalUrl": "https://example.com/very/long/url",
  "createdAt": "2025-01-01T00:00:00Z",
  "expiryDate": "2025-01-01T00:30:00Z",
  "totalClicks": 15,
  "uniqueClicks": 8,
  "lastAccessed": "2025-01-01T00:25:00Z",
  "referrers": {
    "direct": 5,
    "https://google.com": 3,
    "https://facebook.com": 2
  },
  "geographicalData": {
    "New York, USA": 7,
    "London, UK": 3,
    "Unknown, Unknown": 5
  },
  "dailyClicks": {
    "2025-01-01": 15
  },
  "clickHistory": [
    {
      "timestamp": "2025-01-01T00:05:00Z",
      "referrer": "direct",
      "location": "New York, USA"
    }
  ]
}
```

**Error Responses:**
- `400 Bad Request`: Invalid shortcode parameter
- `404 Not Found`: Shortcode does not exist
- `500 Internal Server Error`: Unexpected error

### 3. Redirect to Original URL

**Endpoint:** `GET /:shortcode`

**Description:** Redirects to the original URL and tracks the click.

**Parameters:**
- `shortcode` (string, required): The shortcode to redirect

**Success Response:**
- `302 Found`: Redirects to the original URL

**Error Responses:**
- `400 Bad Request`: Invalid shortcode parameter
- `404 Not Found`: Shortcode does not exist
- `410 Gone`: Short link has expired
- `500 Internal Server Error`: Unexpected error

### 4. Health Check

**Endpoint:** `GET /health`

**Description:** Returns service health status.

**Success Response (200 OK):**
```json
{
  "status": "healthy",
  "service": "URL Shortener Microservice",
  "version": "1.0.0",
  "timestamp": "2025-01-01T00:00:00Z",
  "uptime": 3600
}
```

### 5. Service Statistics

**Endpoint:** `GET /admin/stats`

**Description:** Returns overall service statistics.

**Success Response (200 OK):**
```json
{
  "totalUrls": 150,
  "totalClicks": 1250,
  "activeShortcodes": 145,
  "serverTime": "2025-01-01T00:00:00Z",
  "uptime": 3600
}
```

### 6. Maintenance

**Endpoint:** `POST /admin/maintenance`

**Description:** Performs maintenance tasks (cleanup expired URLs).

**Success Response (200 OK):**
```json
{
  "message": "Maintenance completed successfully",
  "expiredUrlsRemoved": 5,
  "timestamp": "2025-01-01T00:00:00Z"
}
```

## Configuration

The service can be configured using environment variables:

- `PORT`: Server port (default: 3000)
- `HOST`: Server host (default: localhost)
- `NODE_ENV`: Environment mode (development/production)

## Architecture

### Components

1. **Server (`server.js`)**: Main entry point with Express configuration
2. **Logging Middleware (`middleware/logging.js`)**: Mandatory logging system
3. **Data Store (`models/dataStore.js`)**: In-memory storage for URLs and analytics
4. **URL Shortener Service (`services/urlShortenerService.js`)**: Business logic
5. **API Routes (`routes/api.js`)**: HTTP endpoints and request handling

### Data Flow

1. **URL Creation**: Client sends POST request → Validation → Shortcode generation/validation → Storage → Response
2. **URL Access**: Client accesses shortcode → Validation → Click tracking → Redirect
3. **Analytics**: Client requests stats → Data aggregation → Response

### Storage

The service uses an in-memory storage system with the following data structures:

- **URLs Map**: Stores shortcode-to-URL mappings with metadata
- **Analytics Map**: Stores click statistics and usage data
- **Clicks Map**: Stores individual click events for detailed analysis
- **Shortcodes Set**: Ensures global uniqueness of shortcodes

## Logging

The service implements comprehensive logging as required:

- **Request/Response Logging**: All HTTP interactions are logged
- **Business Logic Logging**: URL creation, access, and analytics events
- **Error Logging**: Detailed error tracking with context
- **Performance Logging**: Response times and system metrics

## Error Handling

Robust error handling with appropriate HTTP status codes:

- `400 Bad Request`: Invalid input data
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflicts (shortcode exists)
- `410 Gone`: Resource expired
- `500 Internal Server Error`: Unexpected errors

## Testing

You can test the API using curl commands:

### Create a short URL:
```bash
curl -X POST http://localhost:3000/shorturls \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.example.com/very/long/url/that/needs/shortening",
    "validity": 60,
    "shortcode": "test1"
  }'
```

### Get analytics:
```bash
curl http://localhost:3000/shorturls/test1
```

### Test redirection:
```bash
curl -L http://localhost:3000/test1
```

### Check service health:
```bash
curl http://localhost:3000/health
```

## License

This project is licensed under the ISC License.