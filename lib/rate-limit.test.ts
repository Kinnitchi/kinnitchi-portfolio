import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

function clock(start = 1_000_000) {
  let current = start;
  return {
    now: () => current,
    advance: (ms: number) => {
      current += ms;
    },
  };
}

describe("createRateLimiter", () => {
  it("allows requests up to the limit inside the window", () => {
    const { now } = clock();
    const limiter = createRateLimiter({ limit: 3, windowMs: 60_000, now });

    const results = [limiter.check("1.1.1.1"), limiter.check("1.1.1.1"), limiter.check("1.1.1.1")];

    expect(results.every((r) => r.allowed)).toBe(true);
  });

  it("blocks the next request and says how long to wait", () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 2, windowMs: 60_000, now: time.now });
    limiter.check("ip");
    time.advance(10_000);
    limiter.check("ip");

    const blocked = limiter.check("ip");

    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(50_000);
  });

  it("allows requests again once the window has passed", () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: time.now });
    limiter.check("ip");
    time.advance(60_001);

    expect(limiter.check("ip").allowed).toBe(true);
  });

  it("tracks each key independently", () => {
    const { now } = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now });
    limiter.check("a");

    expect(limiter.check("a").allowed).toBe(false);
    expect(limiter.check("b").allowed).toBe(true);
  });

  it("bounds memory by evicting the oldest key when maxKeys is reached", () => {
    const { now } = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 2, now });
    limiter.check("a");
    limiter.check("b");
    limiter.check("c");

    expect(limiter.check("a").allowed).toBe(true);
  });

  it("rejects invalid options", () => {
    expect(() => createRateLimiter({ limit: 0, windowMs: 1000 })).toThrow();
    expect(() => createRateLimiter({ limit: 1, windowMs: 0 })).toThrow();
  });
});
