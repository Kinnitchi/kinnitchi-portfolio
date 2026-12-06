import { personal } from "@/data/portfolio";
import { buildContactEmail, isHoneypotFilled, parseContact, type FieldErrors } from "./contact";
import type { SendEmail } from "./email";
import type { RateLimiter } from "./rate-limit";

/* =========================================================
   POST /api/contact — framework-agnostic handler.
   Dependencies are injected so the contract is testable
   without network access or environment variables.
   ========================================================= */

export interface ContactResponse {
  readonly success: boolean;
  readonly error: string | null;
  readonly fieldErrors?: FieldErrors;
}

type Env = Readonly<Record<string, string | undefined>>;

const resendApiKey = (env: Env): string | undefined => env.RESEND_API_KEY?.trim() || undefined;

/** Whether the form can deliver mail. Without it the site offers direct contact (e-mail, LinkedIn) only. */
export function isEmailDeliveryConfigured(env: Env): boolean {
  return resendApiKey(env) !== undefined;
}

export interface ContactHandlerDeps {
  readonly limiter: RateLimiter;
  readonly sendEmail: SendEmail;
  readonly readEnv: () => Env;
  readonly logError: (message: string, context?: Readonly<Record<string, unknown>>) => void;
}

export const MAX_BODY_BYTES = 16_384;
export const DEFAULT_FROM = "Portfólio Igor Oliveira <onboarding@resend.dev>";

const MESSAGES = Object.freeze({
  forbidden: "Origem não permitida.",
  tooLarge: "A mensagem ficou grande demais.",
  rateLimited: "Muitas tentativas seguidas. Tente novamente em alguns minutos.",
  badRequest: "Não consegui ler o formulário. Recarregue a página e tente de novo.",
  invalid: "Revise os campos destacados.",
  unavailable: `Não consegui enviar agora. Tente de novo em instantes ou escreva para ${personal.email}.`,
});

function reply(status: number, body: ContactResponse, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

const failure = (status: number, error: string, extra: Partial<ContactResponse> = {}, headers = {}) =>
  reply(status, { success: false, error, ...extra }, headers);

/** Fetch Metadata values a browser sends for requests made by this site itself. */
const SAME_SITE_FETCHES = new Set(["same-origin", "none"]);

function isSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && !SAME_SITE_FETCHES.has(fetchSite)) return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function clientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return realIp || forwarded || "anonymous";
}

const byteLength = (text: string): number => new TextEncoder().encode(text).length;

export function createContactHandler(deps: ContactHandlerDeps): (request: Request) => Promise<Response> {
  return async function handleContact(request: Request): Promise<Response> {
    if (!isSameOrigin(request)) return failure(403, MESSAGES.forbidden);

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (!Number.isInteger(declaredLength) || declaredLength < 0) return failure(400, MESSAGES.badRequest);
    if (declaredLength > MAX_BODY_BYTES) return failure(413, MESSAGES.tooLarge);

    const rate = deps.limiter.check(clientIp(request));
    if (!rate.allowed) {
      const retryAfter = String(Math.max(1, Math.ceil(rate.retryAfterMs / 1000)));
      return failure(429, MESSAGES.rateLimited, {}, { "Retry-After": retryAfter });
    }

    const raw = await request.text();
    if (byteLength(raw) > MAX_BODY_BYTES) return failure(413, MESSAGES.tooLarge);

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return failure(400, MESSAGES.badRequest);
    }

    // Bots get a success response so they have no signal to adapt to.
    if (isHoneypotFilled(body)) return reply(200, { success: true, error: null });

    const parsed = parseContact(body);
    if (!parsed.success) return failure(422, MESSAGES.invalid, { fieldErrors: parsed.fieldErrors });

    const env = deps.readEnv();
    const apiKey = resendApiKey(env);
    if (!apiKey) {
      deps.logError("[contact] RESEND_API_KEY não configurada; e-mail não enviado.");
      return failure(503, MESSAGES.unavailable);
    }

    const payload = buildContactEmail(parsed.data, {
      from: env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM,
      to: env.CONTACT_TO_EMAIL?.trim() || personal.email,
    });

    const result = await deps.sendEmail(payload, apiKey);
    if (!result.ok) {
      const { ok: _ok, ...context } = result;
      deps.logError("[contact] Falha ao enviar e-mail via Resend.", context);
      return failure(502, MESSAGES.unavailable);
    }

    return reply(200, { success: true, error: null });
  };
}
