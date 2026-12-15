import { AsyncLocalStorage } from 'node:async_hooks';
import pino from 'pino';
const correlationStorage = new AsyncLocalStorage();
const DEFAULT_REDACT_PATHS = [
    'password',
    '*.password',
    'secret',
    '*.secret',
    'token',
    '*.token',
    'authorization',
    'req.headers.authorization',
    'req.headers.cookie',
    'REDIS_PASSWORD',
    'POSTGRES_PASSWORD',
    'RABBITMQ_PASSWORD'
];
/**
 * Runs a function within a correlation ID async context.
 */
export function runWithCorrelationId(correlationId, fn) {
    return correlationStorage.run({ correlationId }, fn);
}
/**
 * Returns the active correlation ID from AsyncLocalStorage, if present.
 */
export function getCorrelationId() {
    return correlationStorage.getStore()?.correlationId;
}
/**
 * Creates a structured Pino logger with secret redaction and automatic correlation ID injection.
 */
export function createLogger(options) {
    const level = options.level ?? process.env.LOG_LEVEL ?? 'info';
    const env = options.environment ?? process.env.NODE_ENV ?? 'development';
    const pinoOptions = {
        name: options.service,
        level,
        enabled: env !== 'test' || Boolean(process.env.ENABLE_TEST_LOGS),
        base: {
            service: options.service,
            env
        },
        redact: {
            paths: DEFAULT_REDACT_PATHS,
            censor: '[REDACTED]'
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        mixin() {
            const correlationId = getCorrelationId();
            return correlationId ? { correlationId } : {};
        }
    };
    return pino(pinoOptions);
}
//# sourceMappingURL=index.js.map