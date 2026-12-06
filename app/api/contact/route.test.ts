// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { personal } from "@/data/portfolio";
import { RESEND_ENDPOINT } from "@/lib/email";
import { POST, runtime } from "./route";

const ORIGIN = "https://kinnitchi-portfolio.vercel.app";
const VALID = {
  name: "Ana Souza",
  email: "ana@empresa.com.br",
  message: "Preciso de um processo de compras no Fluig.",
  website: "",
};

function post(ip: string, body: unknown = VALID): Request {
  return new Request(`${ORIGIN}/api/contact`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact", () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    consoleError.mockRestore();
  });

  it("runs on the Node.js runtime", () => {
    expect(runtime).toBe("nodejs");
  });

  it("answers 503 and logs a configuration error when the Resend key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    const response = await POST(post("198.51.100.1"));

    expect(response.status).toBe(503);
    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith(expect.stringMatching(/RESEND_API_KEY/));
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain(VALID.message);
  });

  it("delivers the message through Resend to the portfolio owner by default", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(post("198.51.100.2"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true, error: null });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(RESEND_ENDPOINT);
    expect(JSON.parse(init.body).to).toEqual([personal.email]);
  });

  it("logs the failure reason, never the message, when Resend rejects the request", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 500 })));

    const response = await POST(post("198.51.100.3"));

    expect(response.status).toBe(502);
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), { reason: "http_error", status: 500 });
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain(VALID.message);
  });

  it("rate-limits repeated submissions from the same address", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    const statuses: number[] = [];

    for (let attempt = 0; attempt < 6; attempt += 1) {
      statuses.push((await POST(post("198.51.100.4"))).status);
    }

    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });
});
