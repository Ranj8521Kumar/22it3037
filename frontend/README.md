# URL Shortener Web Application

A responsive React frontend web application that integrates with a Node.js backend microservice to provide URL shortening and analytics functionality.

## Features

### URL Shortener Page
- **URL Input with Validation**: Enter URLs with real-time client-side validation
- **Validity Period**: Set custom expiry time (1 minute to 7 days)
- **Custom Shortcodes**: Optional preferred shortcode (3-20 alphanumeric characters)
- **Results Display**: Shows shortened URL, expiry date, and copy functionality
- **Error Handling**: User-friendly error messages for invalid inputs

### Statistics Page
- **Analytics Dashboard**: View detailed statistics for shortened URLs
- **Click Tracking**: Total clicks, unique visitors, and click history
- **Referrer Analysis**: Track traffic sources and referrer information
- **Geographical Data**: See click locations by country and city
- **Timeline**: Creation dates and last accessed timestamps
- **Detailed Click Information**: View individual click details with user agent and IP

## Technical Implementation

### Frontend Stack
- **React** - Modern component-based UI framework
- **Material-UI (MUI)** - Professional UI component library
- **React Router** - Client-side routing for navigation
- **Axios** - HTTP client for API communication
- **Vite** - Fast development build tool

### Key Components
- `Navigation.jsx` - Top navigation bar with routing
- `UrlShortener.jsx` - Main URL shortening interface
- `Statistics.jsx` - Analytics and statistics dashboard
- `App.jsx` - Main application with routing setup

## Installation and Setup

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will run on `http://localhost:5174` (or next available port)

3. **Ensure Backend is Running**:
   Make sure the backend microservice is running on `http://localhost:3001`

## Usage Instructions

### Creating Short URLs
1. Navigate to the "URL Shortener" page
2. Enter a valid URL (must start with http:// or https://)
3. Set validity period in minutes (default: 30 minutes)
4. Optionally enter a preferred shortcode
5. Click "Shorten URL" to create the short link
6. Copy the generated short URL for sharing

### Viewing Statistics
1. Navigate to the "Statistics" page
2. Enter the shortcode (the part after the last slash in your short URL)
3. Click "Get Analytics" to view detailed statistics
4. View click counts, referrer data, and geographical information
5. Click "View Details" on individual clicks for more information

## Validation Rules

### URL Validation
- Must start with `http://` or `https://`
- Must have a valid domain name format
- Cannot be empty

### Shortcode Validation
- Optional field (auto-generated if not provided)
- Must be 3-20 characters long
- Only alphanumeric characters allowed (a-z, A-Z, 0-9)
- Must be unique (not already in use)

### Validity Period
- Must be between 1 and 10080 minutes (7 days)
- Default value is 30 minutes if not specified

## Configuration

API endpoints are configured in `src/config/api.js`:
```javascript
export const API_BASE_URL = 'http://localhost:3001';
```

Update this file to point to your backend server URL if different.
