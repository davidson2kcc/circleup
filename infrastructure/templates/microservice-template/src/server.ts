import type { Server } from 'node:http';
import { createLogger } from '@kokom/logger';
import { RabbitMQClient } from '@kokom/messaging';
import { probeDependency } from '@kokom/observability';
import { KokomRedisClient } from '@kokom/redis';
import { createServiceApp } from './app.js';
import { loadServiceConfig } from './config/env.js';
import { ServicePostgresRepository } from './repositories/postgres.repository.js';

async function bootstrap(): Promise<void> {
  const config = loadServiceConfig();
  const logger = createLogger({
    service: config.service,
    level: config.logLevel,
    environment: config.nodeEnv
  });

  const repository = new ServicePostgresRepository(
    config.postgres.connectionString,
    config.postgres.schema,
    logger
  );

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

  await Promise.allSettled([
    redis.connect().catch((err) => logger.warn({ err }, 'Initial Redis connection failed')),
    rabbitmq.connect().catch((err) => logger.warn({ err }, 'Initial RabbitMQ connection failed'))
  ]);

  const app = createServiceApp({
    config,
    logger,
    probes: {
      postgres: () => probeDependency('postgres', () => repository.ping()),
      redis: () =>
        probeDependency('redis', async () => {
          const pong = await redis.ping();
          if (pong !== 'PONG') throw new Error(`Unexpected Redis PING: ${pong}`);
        }),
      rabbitmq: () => probeDependency('rabbitmq', () => rabbitmq.ping())
    }
  });

  const server: Server = app.listen(config.port, () => {
    logger.info({ port: config.port, schema: config.dbSchema }, 'Microservice listening');
  });

  let shuttingDown = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Graceful shutdown initiated');

    const forceTimer = setTimeout(() => process.exit(1), 10_000);
    forceTimer.unref();

    try {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await Promise.allSettled([repository.close(), redis.close(), rabbitmq.close()]);
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Shutdown failed');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap().catch((err) => {
  console.error('Failed to start microservice:', err);
  process.exit(1);
});
