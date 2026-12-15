import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createServiceApp } from '../app.js';
import { loadServiceConfig } from '../config/env.js';

describe('Microservice Template', () => {
  const config = loadServiceConfig({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    SERVICE_NAME: 'auth-service',
    SERVICE_PORT: '3001',
    SERVICE_DB_SCHEMA: 'auth'
  });

  it('serves GET /health and GET /api/v1/info', async () => {
    const app = createServiceApp({ config });

    const health = await request(app).get('/health');
    expect(health.status).toBe(200);
    expect(health.body.service).toBe('auth-service');

    const info = await request(app).get('/api/v1/info');
    expect(info.status).toBe(200);
    expect(info.body.data.ownedSchema).toBe('auth');
  });

  it('validates POST /api/v1/echo with Zod', async () => {
    const app = createServiceApp({ config });

    const invalid = await request(app).post('/api/v1/echo').send({ message: '' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');

    const valid = await request(app).post('/api/v1/echo').send({ message: 'hello kokom' });
    expect(valid.status).toBe(200);
    expect(valid.body.data.message).toBe('hello kokom');
  });
});
