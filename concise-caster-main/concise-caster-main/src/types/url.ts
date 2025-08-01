export interface ShortenedUrl {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  createdAt: Date;
  expiryDate: Date;
  validityPeriod: number; // in minutes
  clicks: UrlClick[];
  isActive: boolean;
}

export interface UrlClick {
  id: string;
  timestamp: Date;
  source: string;
  userAgent: string;
  ipAddress: string;
  location: {
    country?: string;
    city?: string;
    region?: string;
  };
}

export interface CreateUrlRequest {
  originalUrl: string;
  customShortCode?: string;
  validityPeriod?: number; // in minutes, default 30
}

export interface UrlFormData {
  originalUrl: string;
  validityPeriod: string;
  customShortCode: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  message: string;
  data?: any;
  source: string;
}