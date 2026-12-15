import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { baseEnvSchema, validateEnv, z } from '@kokom/validation';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../../../.env');
dotenv.config({ path: rootEnvPath });
const gatewayEnvSchema = baseEnvSchema.extend({
    API_GATEWAY_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    CORS_ORIGIN: z.string().default('http://localhost:3000,http://localhost:5173'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
    RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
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
    RABBITMQ_URL: z.string().optional(),
    AUTH_SERVICE_URL: z.string().url().default('http://localhost:3001'),
    USER_SERVICE_URL: z.string().url().default('http://localhost:3002'),
    GROUP_SERVICE_URL: z.string().url().default('http://localhost:3003'),
    LOCATION_SERVICE_URL: z.string().url().default('http://localhost:3004'),
    MEDIA_SERVICE_URL: z.string().url().default('http://localhost:3005'),
    EXPENSE_SERVICE_URL: z.string().url().default('http://localhost:3006'),
    EVENT_SERVICE_URL: z.string().url().default('http://localhost:3007'),
    NOTIFICATION_SERVICE_URL: z.string().url().default('http://localhost:3008'),
    CALL_SERVICE_URL: z.string().url().default('http://localhost:3009')
});
export function loadGatewayConfig(env = process.env) {
    const parsed = validateEnv(gatewayEnvSchema, env);
    const databaseUrl = parsed.DATABASE_URL ??
        `postgresql://${encodeURIComponent(parsed.POSTGRES_USER)}:${encodeURIComponent(parsed.POSTGRES_PASSWORD)}@${parsed.POSTGRES_HOST}:${parsed.POSTGRES_PORT}/${parsed.POSTGRES_DB}`;
    const redisUrl = parsed.REDIS_URL ??
        (parsed.REDIS_PASSWORD
            ? `redis://:${encodeURIComponent(parsed.REDIS_PASSWORD)}@${parsed.REDIS_HOST}:${parsed.REDIS_PORT}`
            : `redis://${parsed.REDIS_HOST}:${parsed.REDIS_PORT}`);
    const rabbitmqUrl = parsed.RABBITMQ_URL ??
        `amqp://${encodeURIComponent(parsed.RABBITMQ_USER)}:${encodeURIComponent(parsed.RABBITMQ_PASSWORD)}@${parsed.RABBITMQ_HOST}:${parsed.RABBITMQ_PORT}`;
    return {
        service: 'api-gateway',
        version: '1.0.0',
        nodeEnv: parsed.NODE_ENV,
        logLevel: parsed.LOG_LEVEL,
        port: parsed.API_GATEWAY_PORT,
        corsOrigins: parsed.CORS_ORIGIN.split(',')
            .map((origin) => origin.trim())
            .filter(Boolean),
        rateLimit: {
            windowMs: parsed.RATE_LIMIT_WINDOW_MS,
            max: parsed.RATE_LIMIT_MAX
        },
        postgres: {
            connectionString: databaseUrl
        },
        redis: {
            host: parsed.REDIS_HOST,
            port: parsed.REDIS_PORT,
            password: parsed.REDIS_PASSWORD || undefined,
            url: parsed.REDIS_URL
        },
        rabbitmq: {
            url: rabbitmqUrl
        },
        services: {
            auth: parsed.AUTH_SERVICE_URL,
            users: parsed.USER_SERVICE_URL,
            groups: parsed.GROUP_SERVICE_URL,
            locations: parsed.LOCATION_SERVICE_URL,
            media: parsed.MEDIA_SERVICE_URL,
            expenses: parsed.EXPENSE_SERVICE_URL,
            events: parsed.EVENT_SERVICE_URL,
            notifications: parsed.NOTIFICATION_SERVICE_URL,
            calls: parsed.CALL_SERVICE_URL
        }
    };
}
//# sourceMappingURL=env.js.map