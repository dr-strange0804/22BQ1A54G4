import { ShortenedUrl, CreateUrlRequest, UrlClick } from '../types/url';
import { urlLogger } from '../middleware/logger';

class UrlService {
  private urls: Map<string, ShortenedUrl> = new Map();
  private shortCodes: Set<string> = new Set();

  private generateShortCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private generateUniqueShortCode(): string {
    let shortCode;
    do {
      shortCode = this.generateShortCode();
    } while (this.shortCodes.has(shortCode));
    return shortCode;
  }

  private validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private isShortCodeUnique(shortCode: string): boolean {
    return !this.shortCodes.has(shortCode);
  }

  createShortenedUrl(request: CreateUrlRequest): ShortenedUrl | null {
    try {
      // Validate original URL
      if (!this.validateUrl(request.originalUrl)) {
        urlLogger.logValidationError('originalUrl', request.originalUrl, 'Invalid URL format');
        return null;
      }

      // Validate validity period
      const validityPeriod = request.validityPeriod || 30;
      if (validityPeriod <= 0 || validityPeriod > 525600) { // Max 1 year
        urlLogger.logValidationError('validityPeriod', validityPeriod, 'Invalid validity period');
        return null;
      }

      // Handle short code
      let shortCode = request.customShortCode;
      if (shortCode) {
        if (shortCode.length < 3 || shortCode.length > 20) {
          urlLogger.logValidationError('customShortCode', shortCode, 'Short code must be 3-20 characters');
          return null;
        }
        if (!this.isShortCodeUnique(shortCode)) {
          urlLogger.logValidationError('customShortCode', shortCode, 'Short code already exists');
          return null;
        }
      } else {
        shortCode = this.generateUniqueShortCode();
      }

      const id = Math.random().toString(36).substr(2, 9);
      const createdAt = new Date();
      const expiryDate = new Date(createdAt.getTime() + validityPeriod * 60 * 1000);

      const shortenedUrl: ShortenedUrl = {
        id,
        originalUrl: request.originalUrl,
        shortCode,
        shortUrl: `http://localhost:3000/s/${shortCode}`,
        createdAt,
        expiryDate,
        validityPeriod,
        clicks: [],
        isActive: true
      };

      this.urls.set(shortCode, shortenedUrl);
      this.shortCodes.add(shortCode);

      urlLogger.logUrlCreation(request.originalUrl, shortCode, validityPeriod);
      
      return shortenedUrl;
    } catch (error) {
      urlLogger.logError('createShortenedUrl', error);
      return null;
    }
  }

  getOriginalUrl(shortCode: string): string | null {
    try {
      const urlData = this.urls.get(shortCode);
      
      if (!urlData) {
        urlLogger.logValidationError('shortCode', shortCode, 'Short code not found');
        return null;
      }

      if (!urlData.isActive || new Date() > urlData.expiryDate) {
        urlLogger.logUrlExpiry(shortCode);
        return null;
      }

      // Log the access
      const click: UrlClick = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        source: window.location.href,
        userAgent: navigator.userAgent,
        ipAddress: 'localhost', // In real app, get from server
        location: {
          country: 'Unknown',
          city: 'Unknown',
          region: 'Unknown'
        }
      };

      urlData.clicks.push(click);
      urlLogger.logUrlAccess(shortCode, urlData.originalUrl, click.source);

      return urlData.originalUrl;
    } catch (error) {
      urlLogger.logError('getOriginalUrl', error);
      return null;
    }
  }

  getAllUrls(): ShortenedUrl[] {
    return Array.from(this.urls.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getUrlByShortCode(shortCode: string): ShortenedUrl | null {
    return this.urls.get(shortCode) || null;
  }

  deleteUrl(shortCode: string): boolean {
    try {
      const deleted = this.urls.delete(shortCode);
      if (deleted) {
        this.shortCodes.delete(shortCode);
        urlLogger.logUrlCreation('', shortCode, 0); // Log deletion
      }
      return deleted;
    } catch (error) {
      urlLogger.logError('deleteUrl', error);
      return false;
    }
  }

  getActiveUrlsCount(): number {
    return Array.from(this.urls.values()).filter(url => 
      url.isActive && new Date() <= url.expiryDate
    ).length;
  }
}

export const urlService = new UrlService();