/**
 * @fileoverview SECUREGUARD Enterprise Structured Logging System
 * High-performance JSON logger with correlation tracking, audit hooks,
 * and live SOC log event streaming capabilities.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'audit';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  correlationId?: string;
  userId?: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
  error?: {
    message: string;
    stack?: string;
    code?: string;
  };
}

export type LogListener = (entry: LogEntry) => void;

class LoggerService {
  private listeners: Set<LogListener> = new Set();
  private recentLogs: LogEntry[] = [];
  private maxRecentLogs = 2000;
  private currentLogLevel: LogLevel = (() => {
    const env = typeof globalThis !== 'undefined' && 'process' in globalThis
      ? (globalThis as any).process?.env ?? {}
      : {};
    return (env.LOG_LEVEL as LogLevel) || 'info';
  })();

  private levelWeights: Record<LogLevel, number> = {
    debug: 10,
    info: 20,
    audit: 25,
    warn: 30,
    error: 40
  };

  public subscribe(listener: LogListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRecentLogs(limit: number = 100): LogEntry[] {
    return this.recentLogs.slice(-Math.min(limit, this.recentLogs.length));
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levelWeights[level] >= this.levelWeights[this.currentLogLevel];
  }

  private emit(entry: LogEntry): void {
    if (!this.shouldLog(entry.level)) return;

    this.recentLogs.push(entry);
    if (this.recentLogs.length > this.maxRecentLogs) {
      this.recentLogs.shift();
    }

    // Broadcast to live listeners (e.g. WebSocket SOC stream)
    this.listeners.forEach(fn => {
      try {
        fn(entry);
      } catch (err) {
        console.error('Failed to notify log listener:', err);
      }
    });

    // Console output with appropriate color/formatting
    const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.module}]`;
    if (entry.level === 'error') {
      console.error(prefix, entry.message, entry.error || entry.metadata || '');
    } else if (entry.level === 'warn') {
      console.warn(prefix, entry.message, entry.metadata || '');
    } else if (entry.level === 'audit') {
      console.log(`\x1b[36m${prefix}\x1b[0m`, entry.message, entry.metadata || '');
    } else {
      console.log(prefix, entry.message, entry.metadata || '');
    }
  }

  public createChild(module: string, defaultCorrelationId?: string) {
    return {
      debug: (message: string, metadata?: Record<string, any>) => {
        this.emit({
          timestamp: new Date().toISOString(),
          level: 'debug',
          module,
          message,
          correlationId: defaultCorrelationId,
          metadata
        });
      },
      info: (message: string, metadata?: Record<string, any>) => {
        this.emit({
          timestamp: new Date().toISOString(),
          level: 'info',
          module,
          message,
          correlationId: defaultCorrelationId,
          metadata
        });
      },
      warn: (message: string, metadata?: Record<string, any>) => {
        this.emit({
          timestamp: new Date().toISOString(),
          level: 'warn',
          module,
          message,
          correlationId: defaultCorrelationId,
          metadata
        });
      },
      error: (message: string, error?: any, metadata?: Record<string, any>) => {
        this.emit({
          timestamp: new Date().toISOString(),
          level: 'error',
          module,
          message,
          correlationId: defaultCorrelationId,
          metadata,
          error: error instanceof Error ? {
            message: error.message,
            stack: error.stack,
            code: (error as any).code
          } : error ? { message: String(error) } : undefined
        });
      },
      audit: (message: string, userId?: string, ipAddress?: string, metadata?: Record<string, any>) => {
        this.emit({
          timestamp: new Date().toISOString(),
          level: 'audit',
          module,
          message,
          userId,
          ipAddress,
          correlationId: defaultCorrelationId,
          metadata
        });
      }
    };
  }
}

export const logger = new LoggerService();
export const createLogger = (module: string, correlationId?: string) => logger.createChild(module, correlationId);
export default logger;
