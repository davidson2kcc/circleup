import type { NextFunction, Request, Response, Router } from 'express';
import { type Logger } from '@kokom/logger';
import type { DependencyCheckResult } from '@kokom/shared-types';
export declare const CORRELATION_ID_HEADER = "x-correlation-id";
declare global {
    namespace Express {
        interface Request {
            correlationId?: string;
        }
    }
}
/**
 * Propagates or generates a request correlation ID and binds it to AsyncLocalStorage.
 */
export declare function correlationIdMiddleware(): (req: Request, res: Response, next: NextFunction) => void;
/**
 * Logs incoming HTTP requests and completion status with duration in milliseconds.
 */
export declare function requestLoggingMiddleware(logger: Logger): (req: Request, res: Response, next: NextFunction) => void;
export interface ServiceMetricsSnapshot {
    service: string;
    uptimeSeconds: number;
    requestsTotal: number;
    errorsTotal: number;
    statusCounts: Record<string, number>;
    avgDurationMs: number;
    memoryRssBytes: number;
}
/**
 * Lightweight in-memory HTTP metrics collector requiring zero external monitoring containers.
 */
export declare class ServiceMetrics {
    private readonly service;
    private requestsTotal;
    private errorsTotal;
    private totalDurationMs;
    private readonly statusCounts;
    constructor(service: string);
    middleware(): (_req: Request, res: Response, next: NextFunction) => void;
    getSnapshot(): ServiceMetricsSnapshot;
}
export type DependencyProbe = () => Promise<DependencyCheckResult>;
export interface HealthRouterOptions {
    service: string;
    version: string;
    dependencies?: Record<string, DependencyProbe>;
    metrics?: ServiceMetrics;
    createRouter: () => Router;
}
/**
 * Executes a probe with a hard timeout so readiness endpoints never hang indefinitely.
 */
export declare function probeDependency(name: string, fn: () => Promise<void>, timeoutMs?: number): Promise<DependencyCheckResult>;
/**
 * Registers /health, /ready, and optional /metrics endpoints on an Express router.
 */
export declare function mountHealthEndpoints(options: HealthRouterOptions): Router;
//# sourceMappingURL=index.d.ts.map