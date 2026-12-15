import type { NextFunction, Request, Response } from 'express';
import type { Logger } from '@kokom/logger';
import type { KokomRedisClient, RateLimitResult } from '@kokom/redis';
import type { ApiResponse } from '@kokom/shared-types';

interface MemoryBucket {
  count: number;
  resetAtMs: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  redis?: KokomRedisClient;
  logger?: Logger;
}

/**
 * Rate-limiting middleware backed by Redis when available, falling back to an
 * in-memory fixed window so the gateway stays protected even if Redis is offline.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const memoryBuckets = new Map<string, MemoryBucket>();

  function checkMemoryLimit(key: string): RateLimitResult {
    const now = Date.now();
    const existing = memoryBuckets.get(key);
    if (!existing || existing.resetAtMs <= now) {
      const nextBucket: MemoryBucket = { count: 1, resetAtMs: now + options.windowMs };
      memoryBuckets.set(key, nextBucket);
      return {
        allowed: true,
        limit: options.max,
        remaining: Math.max(0, options.max - 1),
        resetAtMs: nextBucket.resetAtMs
      };
    }

    existing.count += 1;
    return {
      allowed: existing.count <= options.max,
      limit: options.max,
      remaining: Math.max(0, options.max - existing.count),
      resetAtMs: existing.resetAtMs
    };
  }

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `gateway:${clientIp}`;

    let result: RateLimitResult;
    if (options.redis && options.redis.raw.status === 'ready') {
      try {
        result = await options.redis.checkRateLimit(key, options.windowMs, options.max);
      } catch (err) {
        options.logger?.warn({ err }, 'Redis rate limit check failed; falling back to memory');
        result = checkMemoryLimit(key);
      }
    } else {
      result = checkMemoryLimit(key);
    }

    res.setHeader('X-RateLimit-Limit', String(result.limit));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(result.resetAtMs / 1000)));

    if (!result.allowed) {
      const payload: ApiResponse = {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.'
        },
        correlationId: req.correlationId,
        timestamp: new Date().toISOString()
      };
      res.status(429).json(payload);
      return;
    }

    next();
  };
}
