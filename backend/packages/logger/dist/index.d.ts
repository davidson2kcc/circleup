import { type Logger } from 'pino';
export interface RequestLogContext {
    correlationId: string;
}
export interface CreateLoggerOptions {
    service: string;
    level?: string;
    environment?: string;
}
/**
 * Runs a function within a correlation ID async context.
 */
export declare function runWithCorrelationId<T>(correlationId: string, fn: () => T): T;
/**
 * Returns the active correlation ID from AsyncLocalStorage, if present.
 */
export declare function getCorrelationId(): string | undefined;
/**
 * Creates a structured Pino logger with secret redaction and automatic correlation ID injection.
 */
export declare function createLogger(options: CreateLoggerOptions): Logger;
export type { Logger };
//# sourceMappingURL=index.d.ts.map