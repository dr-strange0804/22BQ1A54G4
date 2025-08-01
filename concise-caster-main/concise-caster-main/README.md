# URL Shortener App

A professional URL shortener application built with React, TypeScript, and Tailwind CSS, featuring custom logging middleware and comprehensive analytics.

## Features

### Core Functionality
- **Concurrent URL Shortening**: Generate up to 5 short URLs simultaneously
- **Custom Short Codes**: Users can provide their own short codes or use auto-generated unique codes
- **Flexible Validity Periods**: Set custom expiry times (default: 30 minutes)
- **Unique Link Generation**: All generated short links are guaranteed to be unique
- **Client-side Validation**: Comprehensive error handling for invalid inputs

### Analytics & Tracking
- **Click Tracking**: Monitor total clicks and individual click timestamps
- **Source Tracking**: Track where clicks originated from
- **Geographic Information**: Coarse-grained location data for clicks
- **URL Management**: View, filter, and manage all created URLs
- **Real-time Statistics**: Live dashboard with key metrics

### Logging & Monitoring
- **Custom Logging Middleware**: Built-in logging system for all operations
- **Multiple Log Levels**: Info, warning, and error logging
- **Operation Tracking**: Detailed logs for URL creation, access, and errors
- **Validation Logging**: Track validation failures and user input errors

## Project Structure

```
url-shortener/
├── src/
│   ├── components/           # React components
│   │   ├── Navigation.tsx    # Navigation bar
│   │   ├── UrlShortener.tsx  # Main URL shortening interface
│   │   ├── UrlAnalytics.tsx  # Analytics dashboard
│   │   └── RedirectPage.tsx  # URL redirect handler
│   ├── middleware/           # Custom logging middleware
│   │   └── logger.ts         # Logging system implementation
│   ├── services/             # Business logic
│   │   └── urlService.ts     # URL management service
│   ├── types/                # TypeScript type definitions
│   │   └── url.ts            # URL-related types
│   └── pages/                # Page components
│       ├── Index.tsx         # Home page
│       └── Analytics.tsx     # Analytics page
└── logging-middleware/       # Standalone logging middleware (for GitHub)
```

## Usage

### Creating Short URLs
1. Enter the original URL (required)
2. Optionally set a validity period in minutes (default: 30)
3. Optionally provide a custom short code (3-20 characters)
4. Click "Shorten URL" to generate the short link

### Accessing Short URLs
- Short URLs follow the format: `http://localhost:3000/s/{shortCode}`
- Clicking a short URL redirects to the original URL after a brief countdown
- All clicks are tracked for analytics

### Analytics Dashboard
- View all created URLs with their status (active/expired)
- Search and filter URLs by status or content
- Track click counts and timestamps
- View geographic information for clicks
- Manage URLs (copy, open, delete)

## Technical Details

### URL Validation
- URLs must be valid HTTP/HTTPS addresses
- Validity periods: 1 minute to 525,600 minutes (1 year)
- Custom short codes: 3-20 characters, must be unique

### Error Handling
- Client-side validation for all user inputs
- Graceful handling of expired URLs
- User-friendly error messages with toast notifications
- Comprehensive logging of all errors

### Data Storage
- In-memory storage for development (can be extended to database)
- Automatic cleanup of expired URLs
- Thread-safe operations for concurrent URL generation

## Design System

The app uses a modern design system with:
- **Color Scheme**: Professional blue and teal gradient theme
- **Typography**: Clean, readable fonts with proper hierarchy
- **Components**: Consistent UI components using shadcn/ui
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Animations**: Smooth transitions and hover effects

## Development

### Prerequisites
- Node.js 16+ and npm
- Modern web browser

### Installation
```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd url-shortener

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### Building for Production
```bash
npm run build
```

## Logging Middleware

The custom logging middleware provides:
- Structured logging with timestamps and log levels
- Operation-specific logging for URL operations
- Export functionality for log analysis
- Memory management with automatic log rotation
- Console output for development debugging

### Usage Example
```typescript
import { logger, urlLogger } from './middleware/logger';

// General logging
logger.info('Application started');
logger.warn('Warning message');
logger.error('Error occurred', errorData);

// URL-specific logging
urlLogger.logUrlCreation(originalUrl, shortCode, validityPeriod);
urlLogger.logUrlAccess(shortCode, originalUrl, source);
```

## Future Enhancements

- Database integration for persistent storage
- User authentication and personalized URLs
- Bulk URL import/export functionality
- Advanced analytics with charts and graphs
- API endpoints for programmatic access
- Rate limiting and abuse prevention
- Custom domain support
- QR code generation for short URLs

## License

This project is open source and available under the MIT License.