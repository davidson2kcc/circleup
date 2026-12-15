import type { NextFunction, Request, Response } from 'express';
import { z, type ZodError, type ZodTypeAny } from 'zod';
import type { ApiErrorDetail } from '@kokom/shared-types';

export class ValidationError extends Error {
  public readonly statusCode = 400;
  public readonly code = 'VALIDATION_ERROR';
  public readonly details: ApiErrorDetail[];

  constructor(message: string, details: ApiErrorDetail[]) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

export function formatZodError(error: ZodError): ApiErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || undefined,
    message: issue.message,
    code: issue.code
  }));
}

/**
 * Validates process environment variables against a Zod schema and fails fast with readable errors.
 */
export function validateEnv<TSchema extends ZodTypeAny>(
  schema: TSchema,
  env: Record<string, string | undefined> = process.env
): z.infer<TSchema> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const details = formatZodError(result.error)
      .map((d) => `${d.field ?? 'env'}: ${d.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

export interface RequestValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

/**
 * Express middleware that validates req.body, req.query, and req.params using Zod schemas.
 */
export function validateRequest(schemas: RequestValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        const parsed = schemas.params.safeParse(req.params);
        if (!parsed.success) {
          throw new ValidationError('Invalid route parameters', formatZodError(parsed.error));
        }
        req.params = parsed.data;
      }

      if (schemas.query) {
        const parsed = schemas.query.safeParse(req.query);
        if (!parsed.success) {
          throw new ValidationError('Invalid query parameters', formatZodError(parsed.error));
        }
        req.query = parsed.data;
      }

      if (schemas.body) {
        const parsed = schemas.body.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationError('Invalid request body', formatZodError(parsed.error));
        }
        req.body = parsed.data;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info')
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const uuidParamSchema = z.object({
  id: z.string().uuid()
});

export { z };
