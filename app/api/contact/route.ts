import { createContactHandler } from "@/lib/contact-handler";
import { sendWithResend } from "@/lib/email";
import { createRateLimiter } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TEN_MINUTES_MS = 10 * 60 * 1000;

const handleContact = createContactHandler({
  limiter: createRateLimiter({ limit: 5, windowMs: TEN_MINUTES_MS, maxKeys: 5_000 }),
  sendEmail: sendWithResend,
  readEnv: () => process.env,
  // Server-side operational log. Callers never pass visitor content here.
  logError: (message, context) => (context ? console.error(message, context) : console.error(message)),
});

export async function POST(request: Request): Promise<Response> {
  return handleContact(request);
}
