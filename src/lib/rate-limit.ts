import { NextResponse } from 'next/server';

interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

function getClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'local';
}

function tooManyRequestsResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: 'Too many requests. Please wait a moment and try again.' },
    { status: 429, headers: { 'Retry-After': String(Math.max(1, retryAfterSeconds)) } }
  );
}

function enforceInMemoryLimit(
  key: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  existing.count += 1;
  if (existing.count > limit) {
    return tooManyRequestsResponse(Math.ceil((existing.resetAt - now) / 1000));
  }

  return null;
}

/**
 * Global fixed-window rate limiter keyed by route + client IP.
 * Uses Upstash Redis (UPSTASH_REDIS_REST_URL / KV_REST_API_URL) across all serverless
 * instances when configured, with automatic fallback to in-memory Map locally.
 */
export async function enforceRateLimit(
  req: Request,
  bucketName: string,
  limit = 15,
  windowMs = 15 * 60 * 1000
): Promise<NextResponse | null> {
  const ip = getClientIp(req);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const now = Date.now();
      const windowBucket = Math.floor(now / windowMs);
      const redisKey = `rl:${bucketName}:${ip}:${windowBucket}`;
      const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));

      const res = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, ttlSeconds, 'NX'],
        ]),
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 0);
        if (count > limit) {
          const resetAt = (windowBucket + 1) * windowMs;
          return tooManyRequestsResponse(Math.ceil((resetAt - now) / 1000));
        }
        return null;
      }
    } catch {
      // Fall back to in-memory limiter if Redis is transiently unreachable
    }
  }

  return enforceInMemoryLimit(`${bucketName}:${ip}`, limit, windowMs);
}
