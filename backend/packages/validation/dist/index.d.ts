import type { NextFunction, Request, Response } from 'express';
import { z, type ZodError, type ZodTypeAny } from 'zod';
import type { ApiErrorDetail } from '@kokom/shared-types';
export declare class ValidationError extends Error {
    readonly statusCode = 400;
    readonly code = "VALIDATION_ERROR";
    readonly details: ApiErrorDetail[];
    constructor(message: string, details: ApiErrorDetail[]);
}
export declare function formatZodError(error: ZodError): ApiErrorDetail[];
/**
 * Validates process environment variables against a Zod schema and fails fast with readable errors.
 */
export declare function validateEnv<TSchema extends ZodTypeAny>(schema: TSchema, env?: Record<string, string | undefined>): z.infer<TSchema>;
export interface RequestValidationSchemas {
    body?: ZodTypeAny;
    query?: ZodTypeAny;
    params?: ZodTypeAny;
}
/**
 * Express middleware that validates req.body, req.query, and req.params using Zod schemas.
 */
export declare function validateRequest(schemas: RequestValidationSchemas): (req: Request, _res: Response, next: NextFunction) => void;
export declare const baseEnvSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "test", "production"]>>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<["fatal", "error", "warn", "info", "debug", "trace", "silent"]>>;
}, "strip", z.ZodTypeAny, {
    NODE_ENV: "development" | "test" | "production";
    LOG_LEVEL: "fatal" | "error" | "warn" | "info" | "debug" | "trace" | "silent";
}, {
    NODE_ENV?: "development" | "test" | "production" | undefined;
    LOG_LEVEL?: "fatal" | "error" | "warn" | "info" | "debug" | "trace" | "silent" | undefined;
}>;
export declare const paginationQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
}, {
    page?: number | undefined;
    limit?: number | undefined;
}>;
export declare const uuidParamSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export { z };
//# sourceMappingURL=index.d.ts.map