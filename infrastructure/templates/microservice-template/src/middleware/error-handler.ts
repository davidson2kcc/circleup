import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '@kokom/logger';
import type { ApiResponse } from '@kokom/shared-types';
import { ValidationError } from '@kokom/validation';

export class ServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'ServiceError';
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

    if (err instanceof ServiceError) {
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

    logger.error({ err, correlationId: req.correlationId }, 'Unhandled service error');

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
