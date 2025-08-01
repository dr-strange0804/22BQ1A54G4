import { LogEntry } from '../types/url';

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000;

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private createLogEntry(level: LogEntry['level'], message: string, data?: any, source = 'app'): LogEntry {
    return {
      id: this.generateId(),
      timestamp: new Date(),
      level,
      message,
      data,
      source
    };
  }

  info(message: string, data?: any, source?: string): void {
    const entry = this.createLogEntry('info', message, data, source);
    this.logs.push(entry);
    this.trimLogs();
    console.log(`[${entry.timestamp.toISOString()}] INFO [${entry.source}]: ${message}`, data || '');
  }

  warn(message: string, data?: any, source?: string): void {
    const entry = this.createLogEntry('warn', message, data, source);
    this.logs.push(entry);
    this.trimLogs();
    console.warn(`[${entry.timestamp.toISOString()}] WARN [${entry.source}]: ${message}`, data || '');
  }

  error(message: string, data?: any, source?: string): void {
    const entry = this.createLogEntry('error', message, data, source);
    this.logs.push(entry);
    this.trimLogs();
    console.error(`[${entry.timestamp.toISOString()}] ERROR [${entry.source}]: ${message}`, data || '');
  }

  private trimLogs(): void {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  getLogs(level?: LogEntry['level'], source?: string): LogEntry[] {
    let filteredLogs = this.logs;
    
    if (level) {
      filteredLogs = filteredLogs.filter(log => log.level === level);
    }
    
    if (source) {
      filteredLogs = filteredLogs.filter(log => log.source === source);
    }
    
    return filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  clearLogs(): void {
    this.logs = [];
    this.info('Logs cleared', undefined, 'logger');
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// Singleton instance
export const logger = new Logger();

// Logging middleware for URL operations
export const urlLogger = {
  logUrlCreation: (originalUrl: string, shortCode: string, validityPeriod: number) => {
    logger.info('URL shortened successfully', {
      originalUrl,
      shortCode,
      validityPeriod,
      action: 'create_url'
    }, 'url-service');
  },

  logUrlAccess: (shortCode: string, originalUrl: string, source: string) => {
    logger.info('Short URL accessed', {
      shortCode,
      originalUrl,
      source,
      action: 'access_url'
    }, 'url-service');
  },

  logUrlExpiry: (shortCode: string) => {
    logger.warn('Attempt to access expired URL', {
      shortCode,
      action: 'expired_access'
    }, 'url-service');
  },

  logValidationError: (field: string, value: any, reason: string) => {
    logger.warn('URL validation failed', {
      field,
      value,
      reason,
      action: 'validation_error'
    }, 'validation');
  },

  logError: (operation: string, error: any) => {
    logger.error(`URL operation failed: ${operation}`, {
      error: error.message || error,
      stack: error.stack,
      action: 'operation_error'
    }, 'url-service');
  }
};