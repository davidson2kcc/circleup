import { Redis } from 'ioredis';
/**
 * Managed Redis client supporting authenticated connections, caching,
 * ephemeral tokens/data, and distributed rate limiting.
 */
export class KokomRedisClient {
    client;
    logger;
    constructor(config) {
        this.logger = config.logger;
        const baseOptions = {
            keyPrefix: config.keyPrefix,
            connectTimeout: config.connectTimeoutMs ?? 5000,
            maxRetriesPerRequest: 2,
            lazyConnect: true,
            enableReadyCheck: true,
            retryStrategy(times) {
                return Math.min(times * 250, 3000);
            }
        };
        if (config.url) {
            this.client = new Redis(config.url, baseOptions);
        }
        else {
            this.client = new Redis({
                ...baseOptions,
                host: config.host ?? 'localhost',
                port: config.port ?? 6379,
                password: config.password
            });
        }
        this.client.on('error', (err) => {
            this.logger?.error({ err }, 'Redis client error');
        });
        this.client.on('ready', () => {
            this.logger?.info('Redis connection ready');
        });
    }
    get raw() {
        return this.client;
    }
    async connect() {
        if (this.client.status === 'wait') {
            await this.client.connect();
        }
    }
    async ping() {
        if (this.client.status === 'wait') {
            await this.client.connect();
        }
        return this.client.ping();
    }
    async setJson(key, value, ttlSeconds) {
        const serialized = JSON.stringify(value);
        if (ttlSeconds !== undefined && ttlSeconds > 0) {
            await this.client.set(key, serialized, 'EX', ttlSeconds);
        }
        else {
            await this.client.set(key, serialized);
        }
    }
    async getJson(key) {
        const raw = await this.client.get(key);
        if (raw === null)
            return null;
        return JSON.parse(raw);
    }
    async setEphemeral(key, value, ttlSeconds) {
        await this.client.set(key, value, 'EX', ttlSeconds);
    }
    async getEphemeral(key) {
        return this.client.get(key);
    }
    async consumeEphemeral(key) {
        return this.client.getdel(key);
    }
    async del(...keys) {
        if (keys.length === 0)
            return 0;
        return this.client.del(...keys);
    }
    async exists(key) {
        const count = await this.client.exists(key);
        return count > 0;
    }
    /**
     * Fixed-window rate limiter backed by Redis INCR + PEXPIRE.
     */
    async checkRateLimit(key, windowMs, maxRequests) {
        const rateKey = `ratelimit:${key}`;
        const count = await this.client.incr(rateKey);
        let ttlMs = await this.client.pttl(rateKey);
        if (count === 1 || ttlMs < 0) {
            await this.client.pexpire(rateKey, windowMs);
            ttlMs = windowMs;
        }
        const remaining = Math.max(0, maxRequests - count);
        return {
            allowed: count <= maxRequests,
            limit: maxRequests,
            remaining,
            resetAtMs: Date.now() + Math.max(0, ttlMs)
        };
    }
    async close() {
        if (this.client.status === 'end')
            return;
        try {
            await this.client.quit();
        }
        catch {
            this.client.disconnect();
        }
    }
}
//# sourceMappingURL=index.js.map