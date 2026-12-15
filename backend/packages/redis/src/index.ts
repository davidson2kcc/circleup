import { Redis, type RedisOptions } from 'ioredis';
import type { Logger } from '@kokom/logger';

export interface RedisClientConfig {
  host?: string;
  port?: number;
  password?: string;
  url?: string;
  keyPrefix?: string;
  connectTimeoutMs?: number;
  logger?: Logger;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
}

/**
 * Managed Redis client supporting authenticated connections, caching,
 * ephemeral tokens/data, and distributed rate limiting.
 */
export class KokomRedisClient {
  private readonly client: Redis;
  private readonly logger?: Logger;

  constructor(config: RedisClientConfig) {
    this.logger = config.logger;
    const baseOptions: RedisOptions = {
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
    } else {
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

  get raw(): Redis {
    return this.client;
  }

  async connect(): Promise<void> {
    if (this.client.status === 'wait') {
      await this.client.connect();
    }
  }

  async ping(): Promise<string> {
    if (this.client.status === 'wait') {
      await this.client.connect();
    }
    return this.client.ping();
  }

  async setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttlSeconds !== undefined && ttlSeconds > 0) {
      await this.client.set(key, serialized, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, serialized);
    }
  }

  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  }

  async setEphemeral(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  async getEphemeral(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async consumeEphemeral(key: string): Promise<string | null> {
    return this.client.getdel(key);
  }

  async del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    return this.client.del(...keys);
  }

  async exists(key: string): Promise<boolean> {
    const count = await this.client.exists(key);
    return count > 0;
  }

  /**
   * Fixed-window rate limiter backed by Redis INCR + PEXPIRE.
   */
  async checkRateLimit(
    key: string,
    windowMs: number,
    maxRequests: number
  ): Promise<RateLimitResult> {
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

  async close(): Promise<void> {
    if (this.client.status === 'end') return;
    try {
      await this.client.quit();
    } catch {
      this.client.disconnect();
    }
  }
}
