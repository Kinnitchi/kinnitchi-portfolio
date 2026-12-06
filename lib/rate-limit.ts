/* =========================================================
   In-memory sliding-window rate limiter
   ---------------------------------------------------------
   Best effort: on serverless each instance keeps its own
   window, which is enough to blunt casual abuse of a
   portfolio contact form. Memory is bounded by `maxKeys`.
   ========================================================= */

export interface RateLimiterOptions {
  readonly limit: number;
  readonly windowMs: number;
  readonly maxKeys?: number;
  readonly now?: () => number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly retryAfterMs: number;
}

export interface RateLimiter {
  check(key: string): RateLimitResult;
}

const DEFAULT_MAX_KEYS = 10_000;

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = DEFAULT_MAX_KEYS,
  now = Date.now,
}: RateLimiterOptions): RateLimiter {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("limit must be a positive integer");
  if (!(windowMs > 0)) throw new RangeError("windowMs must be greater than zero");

  // Insertion order doubles as recency order: keys are re-inserted on every hit.
  const hits = new Map<string, readonly number[]>();

  const remember = (key: string, timestamps: readonly number[]): void => {
    hits.delete(key);
    if (hits.size >= maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest !== undefined) hits.delete(oldest);
    }
    hits.set(key, timestamps);
  };

  return {
    check(key: string): RateLimitResult {
      const current = now();
      const recent = (hits.get(key) ?? []).filter((timestamp) => current - timestamp < windowMs);

      if (recent.length >= limit) {
        remember(key, recent);
        return { allowed: false, retryAfterMs: recent[0] + windowMs - current };
      }

      remember(key, [...recent, current]);
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}
