import { Pool } from 'pg';
import { createLogger } from '@kokom/logger';
import { RabbitMQClient } from '@kokom/messaging';
import { probeDependency } from '@kokom/observability';
import { KokomRedisClient } from '@kokom/redis';
import { createGatewayApp } from './app.js';
import { loadGatewayConfig } from './config/env.js';
async function bootstrap() {
    const config = loadGatewayConfig();
    const logger = createLogger({
        service: config.service,
        level: config.logLevel,
        environment: config.nodeEnv
    });
    const pgPool = new Pool({
        connectionString: config.postgres.connectionString,
        max: 5,
        connectionTimeoutMillis: 3000,
        idleTimeoutMillis: 30000
    });
    pgPool.on('error', (err) => {
        logger.error({ err }, 'PostgreSQL pool error');
    });
    const redis = new KokomRedisClient({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        url: config.redis.url,
        logger
    });
    const rabbitmq = new RabbitMQClient({
        url: config.rabbitmq.url,
        service: config.service,
        logger
    });
    // Connect non-blockingly at startup so /ready accurately reflects dependency state
    await Promise.allSettled([
        redis.connect().catch((err) => logger.warn({ err }, 'Initial Redis connection failed')),
        rabbitmq.connect().catch((err) => logger.warn({ err }, 'Initial RabbitMQ connection failed'))
    ]);
    const app = createGatewayApp({
        config,
        logger,
        redis,
        probes: {
            postgres: () => probeDependency('postgres', async () => {
                await pgPool.query('SELECT 1');
            }),
            redis: () => probeDependency('redis', async () => {
                const pong = await redis.ping();
                if (pong !== 'PONG') {
                    throw new Error(`Unexpected Redis PING response: ${pong}`);
                }
            }),
            rabbitmq: () => probeDependency('rabbitmq', async () => {
                await rabbitmq.ping();
            })
        }
    });
    const server = app.listen(config.port, () => {
        logger.info({ port: config.port }, 'Kokom API Gateway listening');
    });
    let shuttingDown = false;
    const shutdown = async (signal) => {
        if (shuttingDown)
            return;
        shuttingDown = true;
        logger.info({ signal }, 'Graceful shutdown initiated');
        const forceTimer = setTimeout(() => {
            logger.error('Forced shutdown after timeout');
            process.exit(1);
        }, 10_000);
        forceTimer.unref();
        try {
            await new Promise((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            });
            await Promise.allSettled([pgPool.end(), redis.close(), rabbitmq.close()]);
            logger.info('API Gateway shut down cleanly');
            process.exit(0);
        }
        catch (err) {
            logger.error({ err }, 'Error during graceful shutdown');
            process.exit(1);
        }
    };
    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
}
void bootstrap().catch((err) => {
    console.error('Failed to start API Gateway:', err);
    process.exit(1);
});
//# sourceMappingURL=server.js.map