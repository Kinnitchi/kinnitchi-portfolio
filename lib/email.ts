import type { EmailPayload } from "./contact";

/* =========================================================
   Resend transport — plain fetch, no SDK dependency.
   ========================================================= */

export const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_TIMEOUT_MS = 10_000;

export type SendResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: "http_error"; readonly status: number }
  | { readonly ok: false; readonly reason: "network_error"; readonly detail: string };

export type SendEmail = (payload: EmailPayload, apiKey: string) => Promise<SendResult>;

export async function sendWithResend(
  payload: EmailPayload,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<SendResult> {
  try {
    const response = await fetchImpl(RESEND_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    return response.ok ? { ok: true } : { ok: false, reason: "http_error", status: response.status };
  } catch (error: unknown) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return { ok: false, reason: "network_error", detail };
  }
}
