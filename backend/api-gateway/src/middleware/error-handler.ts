import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '@kokom/logger';
import type { ApiResponse } from '@kokom/shared-types';
import { ValidationError } from '@kokom/validation';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  const payload: ApiResponse = {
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

export function createErrorHandler(logger: Logger, isProduction: boolean) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof ValidationError) {
      const payload: ApiResponse = {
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
      const payload: ApiResponse = {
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

    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      const payload: ApiResponse = {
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

    const payload: ApiResponse = {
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
