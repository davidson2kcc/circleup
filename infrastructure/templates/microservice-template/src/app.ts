import express, { Router, type Express } from 'express';
import helmet from 'helmet';
import { createLogger, type Logger } from '@kokom/logger';
import {
  ServiceMetrics,
  correlationIdMiddleware,
  mountHealthEndpoints,
  requestLoggingMiddleware,
  type DependencyProbe
} from '@kokom/observability';
import type { ServiceConfig } from './config/env.js';
import { StatusController } from './controllers/status.controller.js';
import { createErrorHandler, notFoundHandler } from './middleware/error-handler.js';
import { createServiceRouter } from './routes/index.js';
import { StatusService } from './services/status.service.js';

export interface ServiceAppDependencies {
  config: ServiceConfig;
  logger?: Logger;
  probes?: Record<string, DependencyProbe>;
}

export function createServiceApp(deps: ServiceAppDependencies): Express {
  const { config } = deps;
  const logger = deps.logger ?? createLogger({ service: config.service, level: config.logLevel });
  const metrics = new ServiceMetrics(config.service);

  const app = express();
  app.disable('x-powered-by');

  app.use(correlationIdMiddleware());
  app.use(metrics.middleware());
  app.use(requestLoggingMiddleware(logger));
  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));

  app.use(
    mountHealthEndpoints({
      service: config.service,
      version: config.version,
      dependencies: deps.probes,
      metrics,
      createRouter: () => Router()
    })
  );

  const statusService = new StatusService(config);
  const statusController = new StatusController(statusService);
  app.use('/api/v1', createServiceRouter(statusController));

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger, config.nodeEnv === 'production'));

  return app;
}
