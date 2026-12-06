import { describe, expect, it, vi } from "vitest";
import { RESEND_ENDPOINT, sendWithResend } from "./email";

const payload = {
  from: "Portfólio <onboarding@resend.dev>",
  to: ["igor.kinnitchi@gmail.com"],
  reply_to: "ana@empresa.com.br",
  subject: "Portfólio — Ana",
  text: "Olá",
};

describe("sendWithResend", () => {
  it("posts the payload as JSON with bearer authentication", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));

    await sendWithResend(payload, "re_test_key", fetchImpl);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(RESEND_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_test_key", "Content-Type": "application/json" });
    expect(JSON.parse(init.body)).toEqual(payload);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns ok for a 2xx response", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));

    await expect(sendWithResend(payload, "key", fetchImpl)).resolves.toEqual({ ok: true });
  });

  it("returns an http_error with the status for non-2xx responses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("forbidden", { status: 403 }));

    await expect(sendWithResend(payload, "key", fetchImpl)).resolves.toEqual({
      ok: false,
      reason: "http_error",
      status: 403,
    });
  });

  it("returns a network_error when the request fails", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("fetch failed"));

    await expect(sendWithResend(payload, "key", fetchImpl)).resolves.toEqual({
      ok: false,
      reason: "network_error",
      detail: "fetch failed",
    });
  });
});
