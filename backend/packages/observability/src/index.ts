import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response, Router } from 'express';
import { runWithCorrelationId, type Logger } from '@kokom/logger';
import type {
  DependencyCheckResult,
  HealthResponse,
  ReadinessResponse
} from '@kokom/shared-types';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      correlationId?: string;
    }
  }
}

/**
 * Propagates or generates a request correlation ID and binds it to AsyncLocalStorage.
 */
export function correlationIdMiddleware() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const incoming = req.header(CORRELATION_ID_HEADER) ?? req.header('x-request-id');
    const correlationId = incoming && incoming.trim().length > 0 ? incoming.trim() : randomUUID();

    req.correlationId = correlationId;
    res.setHeader(CORRELATION_ID_HEADER, correlationId);

    runWithCorrelationId(correlationId, () => next());
  };
}

/**
 * Logs incoming HTTP requests and completion status with duration in milliseconds.
 */
export function requestLoggingMiddleware(logger: Logger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startNs = process.hrtime.bigint();

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      const logPayload = {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
        correlationId: req.correlationId
      };

      if (res.statusCode >= 500) {
        logger.error(logPayload, 'HTTP request failed');
      } else if (res.statusCode >= 400) {
        logger.warn(logPayload, 'HTTP request returned client error');
      } else {
        logger.info(logPayload, 'HTTP request completed');
      }
    });

    next();
  };
}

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
export class ServiceMetrics {
  private requestsTotal = 0;
  private errorsTotal = 0;
  private totalDurationMs = 0;
  private readonly statusCounts = new Map<string, number>();

  constructor(private readonly service: string) {}

  middleware() {
    return (_req: Request, res: Response, next: NextFunction): void => {
      const startNs = process.hrtime.bigint();
      res.on('finish', () => {
        const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
        this.requestsTotal += 1;
        this.totalDurationMs += durationMs;
        if (res.statusCode >= 500) {
          this.errorsTotal += 1;
        }
        const key = String(res.statusCode);
        this.statusCounts.set(key, (this.statusCounts.get(key) ?? 0) + 1);
      });
      next();
    };
  }

  getSnapshot(): ServiceMetricsSnapshot {
    return {
      service: this.service,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      requestsTotal: this.requestsTotal,
      errorsTotal: this.errorsTotal,
      statusCounts: Object.fromEntries(this.statusCounts.entries()),
      avgDurationMs:
        this.requestsTotal > 0
          ? Number((this.totalDurationMs / this.requestsTotal).toFixed(2))
          : 0,
      memoryRssBytes: process.memoryUsage().rss
    };
  }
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
export async function probeDependency(
  name: string,
  fn: () => Promise<void>,
  timeoutMs = 2500
): Promise<DependencyCheckResult> {
  const start = Date.now();
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${name} health check timed out after ${timeoutMs}ms`)),
          timeoutMs
        );
      })
    ]);
    return { status: 'up', latencyMs: Date.now() - start };
  } catch (err) {
    return {
      status: 'down',
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : 'Unknown error'
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Registers /health, /ready, and optional /metrics endpoints on an Express router.
 */
export function mountHealthEndpoints(options: HealthRouterOptions): Router {
  const router = options.createRouter();

  router.get('/health', (_req: Request, res: Response) => {
    const payload: HealthResponse = {
      status: 'ok',
      service: options.service,
      version: options.version,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString()
    };
    res.status(200).json(payload);
  });

  router.get('/ready', async (_req: Request, res: Response) => {
    const probes = options.dependencies ?? {};
    const entries = await Promise.all(
      Object.entries(probes).map(async ([name, probe]) => [name, await probe()] as const)
    );
    const dependencies = Object.fromEntries(entries);
    const allReady = Object.values(dependencies).every(
      (dep) => dep.status === 'up' || dep.status === 'disabled'
    );

    const payload: ReadinessResponse = {
      status: allReady ? 'ready' : 'degraded',
      service: options.service,
      version: options.version,
      timestamp: new Date().toISOString(),
      dependencies
    };

    res.status(allReady ? 200 : 503).json(payload);
  });

  if (options.metrics) {
    const metrics = options.metrics;
    router.get('/metrics', (_req: Request, res: Response) => {
      res.status(200).json(metrics.getSnapshot());
    });
  }

  return router;
}
