import { Redis } from 'ioredis';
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
export declare class KokomRedisClient {
    private readonly client;
    private readonly logger?;
    constructor(config: RedisClientConfig);
    get raw(): Redis;
    connect(): Promise<void>;
    ping(): Promise<string>;
    setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
    getJson<T>(key: string): Promise<T | null>;
    setEphemeral(key: string, value: string, ttlSeconds: number): Promise<void>;
    getEphemeral(key: string): Promise<string | null>;
    consumeEphemeral(key: string): Promise<string | null>;
    del(...keys: string[]): Promise<number>;
    exists(key: string): Promise<boolean>;
    /**
     * Fixed-window rate limiter backed by Redis INCR + PEXPIRE.
     */
    checkRateLimit(key: string, windowMs: number, maxRequests: number): Promise<RateLimitResult>;
    close(): Promise<void>;
}
//# sourceMappingURL=index.d.ts.map