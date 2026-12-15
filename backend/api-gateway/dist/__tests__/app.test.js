import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createGatewayApp } from '../app.js';
import { loadGatewayConfig } from '../config/env.js';
describe('API Gateway', () => {
    const config = loadGatewayConfig({
        NODE_ENV: 'test',
        LOG_LEVEL: 'silent',
        API_GATEWAY_PORT: '3000',
        RATE_LIMIT_MAX: '5',
        RATE_LIMIT_WINDOW_MS: '60000'
    });
    it('responds with 200 on GET /health and sets x-correlation-id', async () => {
        const app = createGatewayApp({ config });
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.service).toBe('api-gateway');
        expect(res.headers['x-correlation-id']).toBeTruthy();
    });
    it('preserves incoming x-correlation-id header', async () => {
        const app = createGatewayApp({ config });
        const res = await request(app)
            .get('/health')
            .set('x-correlation-id', 'test-corr-123');
        expect(res.status).toBe(200);
        expect(res.headers['x-correlation-id']).toBe('test-corr-123');
    });
    it('returns 200 on GET /ready when all dependencies are up', async () => {
        const app = createGatewayApp({
            config,
            probes: {
                postgres: async () => ({ status: 'up', latencyMs: 2 }),
                redis: async () => ({ status: 'up', latencyMs: 1 }),
                rabbitmq: async () => ({ status: 'up', latencyMs: 3 })
            }
        });
        const res = await request(app).get('/ready');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ready');
        expect(res.body.dependencies.postgres.status).toBe('up');
    });
    it('returns 503 on GET /ready when a dependency is down', async () => {
        const app = createGatewayApp({
            config,
            probes: {
                postgres: async () => ({ status: 'up', latencyMs: 2 }),
                redis: async () => ({ status: 'down', message: 'Connection refused' })
            }
        });
        const res = await request(app).get('/ready');
        expect(res.status).toBe(503);
        expect(res.body.status).toBe('degraded');
        expect(res.body.dependencies.redis.status).toBe('down');
    });
    it('returns API v1 metadata and OpenAPI spec', async () => {
        const app = createGatewayApp({ config });
        const v1Res = await request(app).get('/api/v1');
        expect(v1Res.status).toBe(200);
        expect(v1Res.body.success).toBe(true);
        expect(v1Res.body.data.version).toBe('v1');
        expect(Array.isArray(v1Res.body.data.routes)).toBe(true);
        const specRes = await request(app).get('/api/v1/openapi.json');
        expect(specRes.status).toBe(200);
        expect(specRes.body.openapi).toBe('3.0.3');
    });
    it('returns 404 JSON envelope for unknown routes', async () => {
        const app = createGatewayApp({ config });
        const res = await request(app).get('/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.error.code).toBe('NOT_FOUND');
    });
    it('enforces rate limiting headers and 429 on limit exceeded', async () => {
        const app = createGatewayApp({
            config: loadGatewayConfig({
                NODE_ENV: 'test',
                LOG_LEVEL: 'silent',
                RATE_LIMIT_MAX: '2',
                RATE_LIMIT_WINDOW_MS: '60000'
            })
        });
        const r1 = await request(app).get('/api/v1');
        const r2 = await request(app).get('/api/v1');
        const r3 = await request(app).get('/api/v1');
        expect(r1.status).toBe(200);
        expect(r2.status).toBe(200);
        expect(r3.status).toBe(429);
        expect(r3.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
});
//# sourceMappingURL=app.test.js.map