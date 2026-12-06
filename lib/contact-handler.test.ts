import { describe, expect, it, vi } from "vitest";
import { createContactHandler, isEmailDeliveryConfigured, type ContactHandlerDeps } from "./contact-handler";
import { createRateLimiter } from "./rate-limit";

const URL_ = "https://kinnitchi-portfolio.vercel.app/api/contact";
const body = { name: "Ana Souza", email: "ana@empresa.com.br", message: "Preciso de um processo no Fluig." };

function makeRequest(
  payload: unknown,
  {
    ip = "10.0.0.1",
    origin = "https://kinnitchi-portfolio.vercel.app",
    raw,
  }: { ip?: string; origin?: string | null; raw?: string } = {},
) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-forwarded-for": `${ip}, 172.16.0.1`,
  };
  if (origin) headers.origin = origin;
  return new Request(URL_, { method: "POST", headers, body: raw ?? JSON.stringify(payload) });
}

function setup(overrides: Partial<ContactHandlerDeps> = {}) {
  const deps: ContactHandlerDeps = {
    limiter: createRateLimiter({ limit: 5, windowMs: 60_000 }),
    sendEmail: vi.fn().mockResolvedValue({ ok: true }),
    readEnv: () => ({ RESEND_API_KEY: "re_key", CONTACT_TO_EMAIL: "igor.kinnitchi@gmail.com" }),
    logError: vi.fn(),
    ...overrides,
  };
  return { deps, handle: createContactHandler(deps) };
}

describe("contact handler", () => {
  it("sends the email and answers with a success envelope", async () => {
    const { deps, handle } = setup();

    const res = await handle(makeRequest(body));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ success: true, error: null });
    expect(deps.sendEmail).toHaveBeenCalledTimes(1);
    const [payload, apiKey] = vi.mocked(deps.sendEmail).mock.calls[0];
    expect(apiKey).toBe("re_key");
    expect(payload).toMatchObject({ to: ["igor.kinnitchi@gmail.com"], reply_to: "ana@empresa.com.br" });
  });

  it("falls back to the default sender and recipient when not configured", async () => {
    const { deps, handle } = setup({ readEnv: () => ({ RESEND_API_KEY: "re_key" }) });

    await handle(makeRequest(body));

    const [payload] = vi.mocked(deps.sendEmail).mock.calls[0];
    expect(payload.from).toMatch(/onboarding@resend\.dev/);
    expect(payload.to).toEqual(["igor.kinnitchi@gmail.com"]);
  });

  it("returns 422 with field errors for invalid input", async () => {
    const { deps, handle } = setup();

    const res = await handle(makeRequest({ name: "", email: "x", message: "" }));
    const json = await res.json();

    expect(res.status).toBe(422);
    expect(json.success).toBe(false);
    expect(Object.keys(json.fieldErrors)).toEqual(["name", "email", "message"]);
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 400 for a body that is not JSON", async () => {
    const { handle } = setup();

    const res = await handle(makeRequest(null, { raw: "{not json" }));

    expect(res.status).toBe(400);
  });

  it("returns 413 when the body is too large", async () => {
    const { handle } = setup();

    const res = await handle(makeRequest({ ...body, message: "x".repeat(40_000) }));

    expect(res.status).toBe(413);
  });

  it("returns 403 for cross-origin submissions", async () => {
    const { deps, handle } = setup();

    const res = await handle(makeRequest(body, { origin: "https://evil.example" }));

    expect(res.status).toBe(403);
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 403 when the browser reports a cross-site request, even without an Origin header", async () => {
    const { deps, handle } = setup();
    const request = makeRequest(body, { origin: null });
    request.headers.set("sec-fetch-site", "cross-site");

    const res = await handle(request);

    expect(res.status).toBe(403);
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("accepts same-origin fetch metadata", async () => {
    const { handle } = setup();
    const request = makeRequest(body);
    request.headers.set("sec-fetch-site", "same-origin");

    const res = await handle(request);

    expect(res.status).toBe(200);
  });

  it("returns 400 for a malformed Content-Length before reading the body", async () => {
    const { deps, handle } = setup();
    const request = makeRequest(body);
    const malformed = new Request(request, {
      headers: { ...Object.fromEntries(request.headers), "content-length": "abc" },
    });

    const res = await handle(malformed);

    expect(res.status).toBe(400);
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("accepts requests without an Origin header (same-origin navigations, server tools)", async () => {
    const { handle } = setup();

    const res = await handle(makeRequest(body, { origin: null }));

    expect(res.status).toBe(200);
  });

  it("pretends to succeed for honeypot submissions without sending anything", async () => {
    const { deps, handle } = setup();

    const res = await handle(makeRequest({ ...body, website: "https://spam.example" }));

    expect(res.status).toBe(200);
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 503 and logs when the API key is missing", async () => {
    const { deps, handle } = setup({ readEnv: () => ({}) });

    const res = await handle(makeRequest(body));
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.error).toContain("igor.kinnitchi@gmail.com");
    expect(deps.logError).toHaveBeenCalledWith(expect.stringMatching(/RESEND_API_KEY/));
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 502 and logs the provider status when sending fails", async () => {
    const { deps, handle } = setup({
      sendEmail: vi.fn().mockResolvedValue({ ok: false, reason: "http_error", status: 500 }),
    });

    const res = await handle(makeRequest(body));

    expect(res.status).toBe(502);
    expect(deps.logError).toHaveBeenCalledWith(expect.any(String), { reason: "http_error", status: 500 });
  });

  it("rate limits by client IP and sets Retry-After", async () => {
    const { handle } = setup({ limiter: createRateLimiter({ limit: 2, windowMs: 60_000 }) });
    await handle(makeRequest(body, { ip: "9.9.9.9" }));
    await handle(makeRequest(body, { ip: "9.9.9.9" }));

    const blocked = await handle(makeRequest(body, { ip: "9.9.9.9" }));
    const otherIp = await handle(makeRequest(body, { ip: "8.8.8.8" }));

    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(otherIp.status).toBe(200);
  });

  it("never logs the visitor's message content", async () => {
    const { deps, handle } = setup({
      sendEmail: vi.fn().mockResolvedValue({ ok: false, reason: "network_error", detail: "fetch failed" }),
    });

    await handle(makeRequest(body));

    expect(JSON.stringify(vi.mocked(deps.logError).mock.calls)).not.toContain(body.message);
  });
});

describe("isEmailDeliveryConfigured", () => {
  it("is true only when a non-blank Resend API key is present", () => {
    expect(isEmailDeliveryConfigured({ RESEND_API_KEY: "re_key" })).toBe(true);
    expect(isEmailDeliveryConfigured({ RESEND_API_KEY: "   " })).toBe(false);
    expect(isEmailDeliveryConfigured({})).toBe(false);
  });
});
