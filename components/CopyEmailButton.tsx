"use client";

import { useEffect, useRef, useState } from "react";

type CopyState = "idle" | "copied" | "error";

const RESET_AFTER_MS: Record<Exclude<CopyState, "idle">, number> = {
  copied: 1800,
  error: 5000,
};

const LABEL: Record<CopyState, string> = {
  idle: "Copiar e-mail",
  copied: "E-mail copiado",
  error: "Copiar e-mail",
};

const MESSAGE: Record<CopyState, string> = {
  idle: "",
  copied: "E-mail copiado",
  error: "Não consegui copiar — selecione o endereço e use Ctrl+C.",
};

/** `large` is for when the address is the page's only call to action. */
const ADDRESS_SIZE = {
  default: "text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)]",
  large: "text-[clamp(1.5rem,0.6rem+3.2vw,3.5rem)]",
} as const;

interface CopyEmailButtonProps {
  email: string;
  size?: keyof typeof ADDRESS_SIZE;
}

export default function CopyEmailButton({ email, size = "default" }: CopyEmailButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  function settle(next: Exclude<CopyState, "idle">): void {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setState(next);
    resetTimer.current = setTimeout(() => setState("idle"), RESET_AFTER_MS[next]);
  }

  async function copy(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(email);
      settle("copied");
    } catch {
      settle("error");
    }
  }

  const copied = state === "copied";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <a
          href={`mailto:${email}`}
          className={`link-underline font-serif leading-tight text-paper ${ADDRESS_SIZE[size]}`}
        >
          {email}
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={LABEL[state]}
          data-state={state}
          className="press relative grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-paper/40 hover:text-paper data-[state=copied]:text-paper"
        >
          <CopyIcon active={!copied} />
          <CheckIcon active={copied} />
        </button>
      </div>
      <p role="status" className="min-h-5 font-mono text-xs text-muted">
        {MESSAGE[state]}
      </p>
    </div>
  );
}

interface IconProps {
  active: boolean;
}

function CopyIcon({ active }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      data-active={active}
      className="morph-item col-start-1 row-start-1 size-4"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="5.25" y="5.25" width="8" height="8" rx="1.5" />
      <path d="M10.75 5.25V3.75a1.5 1.5 0 0 0-1.5-1.5h-5a1.5 1.5 0 0 0-1.5 1.5v5a1.5 1.5 0 0 0 1.5 1.5h1.5" />
    </svg>
  );
}

function CheckIcon({ active }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      data-active={active}
      className="morph-item col-start-1 row-start-1 size-4"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5 6.5 12 13 4.5" />
    </svg>
  );
}
