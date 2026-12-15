import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Logger } from '@kokom/logger';
import { CORRELATION_ID_HEADER } from '@kokom/observability';
import type { ApiResponse } from '@kokom/shared-types';
import type { GatewayConfig } from '../config/env.js';
import { buildOpenApiSpec } from '../config/openapi.js';
import { AppError } from '../middleware/error-handler.js';

interface ServiceTarget {
  prefix: string;
  name: string;
  targetUrl: string;
}

function buildServiceTargets(config: GatewayConfig): ServiceTarget[] {
  return [
    { prefix: '/auth', name: 'auth-service', targetUrl: config.services.auth },
    { prefix: '/users', name: 'user-service', targetUrl: config.services.users },
    { prefix: '/groups', name: 'group-service', targetUrl: config.services.groups },
    { prefix: '/locations', name: 'location-service', targetUrl: config.services.locations },
    { prefix: '/media', name: 'media-service', targetUrl: config.services.media },
    { prefix: '/expenses', name: 'expense-service', targetUrl: config.services.expenses },
    { prefix: '/events', name: 'event-service', targetUrl: config.services.events },
    { prefix: '/notifications', name: 'notification-service', targetUrl: config.services.notifications },
    { prefix: '/calls', name: 'call-service', targetUrl: config.services.calls }
  ];
}

function createServiceProxy(target: ServiceTarget, logger: Logger) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const upstreamPath = req.originalUrl;
    const url = new URL(upstreamPath, target.targetUrl);

    const headers = new Headers();
    if (req.correlationId) {
      headers.set(CORRELATION_ID_HEADER, req.correlationId);
    }
    const contentType = req.header('content-type');
    if (contentType) headers.set('content-type', contentType);
    const authorization = req.header('authorization');
    if (authorization) headers.set('authorization', authorization);

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body =
      hasBody && req.body !== undefined && Object.keys(req.body as object).length > 0
        ? JSON.stringify(req.body)
        : undefined;

    try {
      const upstreamResponse = await fetch(url, {
        method: req.method,
        headers,
        body,
        signal: AbortSignal.timeout(10_000)
      });

      const responseText = await upstreamResponse.text();
      const upstreamContentType = upstreamResponse.headers.get('content-type');
      if (upstreamContentType) {
        res.setHeader('content-type', upstreamContentType);
      }
      res.status(upstreamResponse.status).send(responseText);
    } catch (err) {
      logger.warn(
        { err, service: target.name, url: url.toString(), correlationId: req.correlationId },
        'Downstream microservice unavailable'
      );
      next(
        new AppError(
          503,
          'SERVICE_UNAVAILABLE',
          `${target.name} is currently unavailable`
        )
      );
    }
  };
}

export function createV1Router(config: GatewayConfig, logger: Logger): Router {
  const router = Router();
  const targets = buildServiceTargets(config);
  const openApiSpec = buildOpenApiSpec(config);

  router.get('/', (req: Request, res: Response) => {
    const payload: ApiResponse = {
      success: true,
      data: {
        name: 'Kokom API Gateway',
        version: 'v1',
        release: config.version,
        environment: config.nodeEnv,
        docsUrl: '/api/docs',
        openApiUrl: '/api/v1/openapi.json',
        routes: targets.map((t) => ({
          prefix: `/api/v1${t.prefix}`,
          service: t.name
        }))
      },
      correlationId: req.correlationId,
      timestamp: new Date().toISOString()
    };
    res.status(200).json(payload);
  });

  router.get('/openapi.json', (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });

  for (const target of targets) {
    router.use(target.prefix, createServiceProxy(target, logger));
  }

  return router;
}
