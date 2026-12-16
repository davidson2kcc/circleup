/** Every API error uses this exact shape (see docs/conventions.md). */
export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RULE_VIOLATION' // a server-side rule blocked the action (age, group size, quota...)
  | 'FEATURE_DISABLED'
  | 'RATE_LIMITED'
  | 'INTERNAL';

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string; // safe to show to users
    details?: Record<string, unknown>;
    requestId: string;
  };
}

export const httpStatusFor: Record<ErrorCode, number> = {
  VALIDATION_FAILED: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RULE_VIOLATION: 422,
  FEATURE_DISABLED: 403,
  RATE_LIMITED: 429,
  INTERNAL: 500,
};
