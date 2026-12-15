import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { createLogger } from '@kokom/logger';
import { ServiceMetrics, correlationIdMiddleware, mountHealthEndpoints, requestLoggingMiddleware } from '@kokom/observability';
import { buildOpenApiSpec } from './config/openapi.js';
import { createErrorHandler, notFoundHandler } from './middleware/error-handler.js';
import { createRateLimiter } from './middleware/rate-limiter.js';
import { createV1Router } from './routes/v1.js';
export function createGatewayApp(deps) {
    const { config } = deps;
    const logger = deps.logger ?? createLogger({ service: config.service, level: config.logLevel });
    const metrics = new ServiceMetrics(config.service);
    const app = express();
    app.disable('x-powered-by');
    app.set('trust proxy', 1);
    app.use(correlationIdMiddleware());
    app.use(metrics.middleware());
    app.use(requestLoggingMiddleware(logger));
    app.use(helmet({
        contentSecurityPolicy: false
    }));
    app.use(cors({
        origin: config.corsOrigins.length > 0 ? config.corsOrigins : false,
        credentials: true
    }));
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));
    app.use(mountHealthEndpoints({
        service: config.service,
        version: config.version,
        dependencies: deps.probes,
        metrics,
        createRouter: () => Router()
    }));
    const openApiSpec = buildOpenApiSpec(config);
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
    app.use('/api', createRateLimiter({
        windowMs: config.rateLimit.windowMs,
        max: config.rateLimit.max,
        redis: deps.redis,
        logger
    }));
    app.use('/api/v1', createV1Router(config, logger));
    app.use(notFoundHandler);
    app.use(createErrorHandler(logger, config.nodeEnv === 'production'));
    return app;
}
//# sourceMappingURL=app.js.map