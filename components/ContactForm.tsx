"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";
import { personal } from "@/data/portfolio";
import {
  contactSchema,
  HONEYPOT_FIELD,
  parseContact,
  type ContactField,
  type FieldErrors,
} from "@/lib/contact";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";
type Values = Record<ContactField | typeof HONEYPOT_FIELD, string>;

const EMPTY: Values = { name: "", email: "", message: "", website: "" };
const FIELD_ORDER: readonly ContactField[] = ["name", "email", "message"];

const BUTTON_LABEL: Record<Status, string> = {
  idle: "Enviar mensagem",
  submitting: "Enviando…",
  success: "Mensagem enviada",
  error: "Enviar mensagem",
};

const STATUS_MESSAGE: Record<Status, string> = {
  idle: "",
  submitting: "Enviando mensagem…",
  success: "Mensagem enviada. Obrigado pelo contato — respondo no e-mail que você informou.",
  error: "",
};

const FALLBACK_ERROR = `Não consegui enviar agora. Tente de novo em instantes ou escreva para ${personal.email}.`;

/** The API is our own, but its response is still external data: validate before use. */
const responseSchema = z.object({
  success: z.boolean(),
  error: z.string().nullable(),
  fieldErrors: z
    .object({ name: z.string(), email: z.string(), message: z.string() })
    .partial()
    .optional(),
});

async function readResponse(response: Response): Promise<z.infer<typeof responseSchema> | null> {
  try {
    const parsed = responseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export default function ContactForm() {
  const baseId = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string>("");
  const fieldRefs = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const idFor = (field: string): string => `${baseId}-${field}`;

  function focusFirstInvalid(errors: FieldErrors): void {
    const first = FIELD_ORDER.find((field) => errors[field]);
    if (first) fieldRefs.current[first]?.focus();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void {
    const field = event.target.name as keyof Values;
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (status === "success" || status === "error") setStatus("idle");
    // A send error describes the previous attempt; it stops being true once the visitor edits.
    if (formError) setFormError("");

    // Errors disappear as soon as the field becomes valid; new ones only appear on submit.
    if (field !== HONEYPOT_FIELD && fieldErrors[field] && contactSchema.shape[field].safeParse(value).success) {
      setFieldErrors(({ [field]: _cleared, ...rest }) => rest);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (status === "submitting") return;

    const { website, ...fields } = values;
    const parsed = parseContact(fields);
    if (!parsed.success) {
      setFieldErrors(parsed.fieldErrors);
      setFormError("");
      setStatus("idle");
      focusFirstInvalid(parsed.fieldErrors);
      return;
    }

    setFieldErrors({});
    setFormError("");
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, [HONEYPOT_FIELD]: website }),
      });
      const body = await readResponse(response);

      if (response.ok && body?.success) {
        setValues(EMPTY);
        setStatus("success");
        return;
      }

      const serverErrors = body?.fieldErrors ?? {};
      setFieldErrors(serverErrors);
      setFormError(body?.error ?? FALLBACK_ERROR);
      setStatus("error");
      focusFirstInvalid(serverErrors);
    } catch {
      setFormError(FALLBACK_ERROR);
      setStatus("error");
    }
  }

  const submitting = status === "submitting";

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-8" aria-describedby={idFor("note")}>
      <p id={idFor("note")} className="sr-only">
        Todos os campos são obrigatórios.
      </p>

      <div className="grid gap-8 sm:grid-cols-2">
        <Field label="Nome" id={idFor("name")} error={fieldErrors.name}>
          <input
            ref={(node) => {
              fieldRefs.current.name = node;
            }}
            id={idFor("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={values.name}
            onChange={handleChange}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? `${idFor("name")}-error` : undefined}
            className="field-control"
          />
        </Field>

        <Field label="E-mail" id={idFor("email")} error={fieldErrors.email}>
          <input
            ref={(node) => {
              fieldRefs.current.email = node;
            }}
            id={idFor("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            maxLength={254}
            value={values.email}
            onChange={handleChange}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? `${idFor("email")}-error` : undefined}
            className="field-control"
          />
        </Field>
      </div>

      <Field label="Mensagem" id={idFor("message")} error={fieldErrors.message}>
        <textarea
          ref={(node) => {
            fieldRefs.current.message = node;
          }}
          id={idFor("message")}
          name="message"
          required
          rows={5}
          maxLength={5000}
          value={values.message}
          onChange={handleChange}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? `${idFor("message")}-error` : undefined}
          className="field-control resize-y"
        />
      </Field>

      {/* Honeypot: invisible to people and assistive tech; bots tend to fill every field. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={idFor(HONEYPOT_FIELD)}>Website</label>
        <input
          id={idFor(HONEYPOT_FIELD)}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={handleChange}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          data-state={status}
          className="press group inline-grid h-12 min-w-56 items-center rounded-full bg-paper px-6 text-sm font-medium text-ink hover:bg-white disabled:cursor-progress disabled:opacity-80"
        >
          {(["idle", "submitting", "success"] as const).map((label) => {
            const active = label === (status === "error" ? "idle" : status);
            return (
              <span
                key={label}
                aria-hidden={active ? undefined : true}
                data-active={active}
                className="morph-item col-start-1 row-start-1 inline-flex items-center justify-center gap-2"
              >
                {label === "success" && <CheckGlyph />}
                {BUTTON_LABEL[label]}
              </span>
            );
          })}
        </button>

        <p role="status" className="font-mono text-xs text-muted sm:max-w-xs sm:text-right">
          {STATUS_MESSAGE[status]}
        </p>
      </div>

      <p role="alert" className={cn("text-sm text-danger", !formError && "sr-only")}>
        {formError}
      </p>
    </form>
  );
}

interface FieldProps {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, id, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2" data-invalid={error ? true : undefined}>
      <label htmlFor={id} className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function CheckGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
