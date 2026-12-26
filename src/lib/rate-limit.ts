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

/**
 * Simple sliding/fixed-window rate limiter keyed by route + client IP.
 * Returns a 429 NextResponse if limit is exceeded, or null when allowed.
 */
export function enforceRateLimit(
  req: Request,
  bucketName: string,
  limit = 15,
  windowMs = 15 * 60 * 1000
): NextResponse | null {
  const now = Date.now();
  const key = `${bucketName}:${getClientIp(req)}`;
  const existing = buckets.get(key);

  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  existing.count += 1;
  if (existing.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }

  return null;
}
