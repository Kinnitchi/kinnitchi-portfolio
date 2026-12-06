import { z } from "zod";

/* =========================================================
   Contact form — validation and email payload
   Shared by the client form (types) and the API route.
   ========================================================= */

/** Hidden field that humans never fill; bots usually do. */
export const HONEYPOT_FIELD = "website";

export const CONTACT_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 120,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
  subjectMax: 80,
});

const L = CONTACT_LIMITS;

export const contactSchema = z.object({
  name: z.string().trim().min(L.nameMin, "Informe seu nome.").max(L.nameMax, `Use no máximo ${L.nameMax} caracteres.`),
  email: z
    .string()
    .trim()
    .max(L.emailMax, "Informe um e-mail válido.")
    .pipe(z.email("Informe um e-mail válido.")),
  message: z
    .string()
    .trim()
    .min(L.messageMin, `Conte um pouco mais (mínimo de ${L.messageMin} caracteres).`)
    .max(L.messageMax, `Use no máximo ${L.messageMax} caracteres.`),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type FieldErrors = Partial<Record<ContactField, string>>;

export type ParseContactResult =
  | { readonly success: true; readonly data: ContactInput }
  | { readonly success: false; readonly fieldErrors: FieldErrors };

const CONTACT_FIELDS: readonly ContactField[] = ["name", "email", "message"];

const isContactField = (key: unknown): key is ContactField =>
  typeof key === "string" && (CONTACT_FIELDS as readonly string[]).includes(key);

export function parseContact(input: unknown): ParseContactResult {
  const result = contactSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors = result.error.issues.reduce<FieldErrors>((acc, issue) => {
    const field = issue.path[0];
    return isContactField(field) && !(field in acc) ? { ...acc, [field]: issue.message } : acc;
  }, {});

  return { success: false, fieldErrors };
}

export function isHoneypotFilled(input: unknown): boolean {
  if (typeof input !== "object" || input === null) return false;
  const value = (input as Record<string, unknown>)[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim().length > 0;
}

/** Collapses a value to one line so it is safe inside an email header. */
export function singleLine(value: string, maxLength: number): string {
  return value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export interface EmailConfig {
  readonly from: string;
  readonly to: string;
}

/** Shape expected by the Resend `POST /emails` endpoint. */
export interface EmailPayload {
  readonly from: string;
  readonly to: readonly string[];
  readonly reply_to: string;
  readonly subject: string;
  readonly text: string;
}

export function buildContactEmail(input: ContactInput, config: EmailConfig): EmailPayload {
  const name = singleLine(input.name, L.nameMax);

  return {
    from: config.from,
    to: [config.to],
    reply_to: input.email,
    subject: `Portfólio — ${singleLine(name, L.subjectMax)}`,
    // Plain text only: nothing the visitor types is ever interpreted as HTML.
    text: ["Nova mensagem pelo portfólio", "", `Nome: ${name}`, `E-mail: ${input.email}`, "", input.message].join(
      "\n",
    ),
  };
}
