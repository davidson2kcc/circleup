import { ValidationError } from '@kokom/validation';
export class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, code, message) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
    }
}
export function notFoundHandler(req, res) {
    const payload = {
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Route ${req.method} ${req.originalUrl} not found`
        },
        correlationId: req.correlationId,
        timestamp: new Date().toISOString()
    };
    res.status(404).json(payload);
}
export function createErrorHandler(logger, isProduction) {
    return (err, req, res, _next) => {
        if (err instanceof ValidationError) {
            const payload = {
                success: false,
                error: {
                    code: err.code,
                    message: err.message,
                    details: err.details
                },
                correlationId: req.correlationId,
                timestamp: new Date().toISOString()
            };
            res.status(err.statusCode).json(payload);
            return;
        }
        if (err instanceof AppError) {
            const payload = {
                success: false,
                error: {
                    code: err.code,
                    message: err.message
                },
                correlationId: req.correlationId,
                timestamp: new Date().toISOString()
            };
            res.status(err.statusCode).json(payload);
            return;
        }
        if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
            const payload = {
                success: false,
                error: {
                    code: 'INVALID_JSON',
                    message: 'Malformed JSON request body'
                },
                correlationId: req.correlationId,
                timestamp: new Date().toISOString()
            };
            res.status(400).json(payload);
            return;
        }
        logger.error({ err, correlationId: req.correlationId }, 'Unhandled error in API Gateway');
        const payload = {
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: isProduction
                    ? 'An unexpected error occurred'
                    : err instanceof Error
                        ? err.message
                        : 'Unknown error'
            },
            correlationId: req.correlationId,
            timestamp: new Date().toISOString()
        };
        res.status(500).json(payload);
    };
}
//# sourceMappingURL=error-handler.js.map