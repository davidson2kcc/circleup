import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { baseEnvSchema, validateEnv, z } from '@kokom/validation';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const serviceEnvSchema = baseEnvSchema.extend({
  SERVICE_NAME: z.string().default('service-template'),
  SERVICE_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  SERVICE_DB_SCHEMA: z.string().regex(/^[a-z_][a-z0-9_]*$/).default('public'),

  POSTGRES_HOST: z.string().default('localhost'),
  POSTGRES_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  POSTGRES_DB: z.string().default('kokom'),
  POSTGRES_USER: z.string().default('kokom_user'),
  POSTGRES_PASSWORD: z.string().default(''),
  DATABASE_URL: z.string().optional(),

  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),
  REDIS_PASSWORD: z.string().default(''),
  REDIS_URL: z.string().optional(),

  RABBITMQ_HOST: z.string().default('localhost'),
  RABBITMQ_PORT: z.coerce.number().int().min(1).max(65535).default(5672),
  RABBITMQ_USER: z.string().default('kokom_admin'),
  RABBITMQ_PASSWORD: z.string().default(''),
  RABBITMQ_URL: z.string().optional()
});

export type ServiceConfig = ReturnType<typeof loadServiceConfig>;

export function loadServiceConfig(env: Record<string, string | undefined> = process.env) {
  const parsed = validateEnv(serviceEnvSchema, env);

  const databaseUrl =
    parsed.DATABASE_URL ??
    `postgresql://${encodeURIComponent(parsed.POSTGRES_USER)}:${encodeURIComponent(parsed.POSTGRES_PASSWORD)}@${parsed.POSTGRES_HOST}:${parsed.POSTGRES_PORT}/${parsed.POSTGRES_DB}`;

  const rabbitmqUrl =
    parsed.RABBITMQ_URL ??
    `amqp://${encodeURIComponent(parsed.RABBITMQ_USER)}:${encodeURIComponent(parsed.RABBITMQ_PASSWORD)}@${parsed.RABBITMQ_HOST}:${parsed.RABBITMQ_PORT}`;

  return {
    service: parsed.SERVICE_NAME,
    version: '1.0.0',
    nodeEnv: parsed.NODE_ENV,
    logLevel: parsed.LOG_LEVEL,
    port: parsed.SERVICE_PORT,
    dbSchema: parsed.SERVICE_DB_SCHEMA,
    postgres: {
      connectionString: databaseUrl,
      schema: parsed.SERVICE_DB_SCHEMA
    },
    redis: {
      host: parsed.REDIS_HOST,
      port: parsed.REDIS_PORT,
      password: parsed.REDIS_PASSWORD || undefined,
      url: parsed.REDIS_URL
    },
    rabbitmq: {
      url: rabbitmqUrl
    }
  };
}
