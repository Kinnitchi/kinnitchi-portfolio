"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { personal, stepNumber, steps } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { cn } from "@/lib/utils";

const STEP_IDS: readonly string[] = steps.map((step) => step.id);
const DESTINATIONS = steps.slice(1);
const TOTAL_STEPS = String(steps.length).padStart(2, "0");
/** Matches the `lg` breakpoint where the inline navigation replaces the sheet. */
const DESKTOP_QUERY = "(min-width: 1024px)";

export default function Navbar() {
  const active = useActiveSection(STEP_IDS);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const activeStep = steps.find((step) => step.id === active) ?? steps[0];

  // While the sheet is open: lock page scroll, move focus in, listen for Escape and desktop resize.
  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);

    const desktop = typeof window.matchMedia === "function" ? window.matchMedia(DESKTOP_QUERY) : null;
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop?.addEventListener("change", onDesktop);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      desktop?.removeEventListener("change", onDesktop);
    };
  }, [open]);

  // Behaves like a disclosure: tabbing out of the header closes the sheet.
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !event.currentTarget.contains(next)) setOpen(false);
  }

  return (
    <header
      onBlur={handleBlur}
      data-elevated={active !== steps[0].id || open}
      className="site-header fixed inset-x-0 top-0 z-50"
    >
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <a
          href={`#${steps[0].id}`}
          aria-label={`${personal.name} — voltar ao início`}
          className="flex items-center gap-2.5 text-paper"
        >
          <span aria-hidden="true" className="size-3 rounded-full border-[1.5px] border-current" />
          <span className="font-serif text-xl leading-none">{personal.name}</span>
        </a>

        <p
          data-testid="step-indicator"
          className="hidden font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted md:block"
        >
          Etapa <span className="text-paper tabular-nums">{stepNumber(activeStep.id)}</span>/{TOTAL_STEPS} ·{" "}
          {activeStep.label}
        </p>

        <nav aria-label="Navegação principal" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-7" role="list">
            {DESTINATIONS.map((step) => {
              const current = step.id === active;
              return (
                <li key={step.id}>
                  <a
                    href={`#${step.id}`}
                    aria-current={current ? "location" : undefined}
                    className="relative flex items-center gap-2 py-2 text-sm text-muted transition-colors duration-200 hover:text-paper aria-[current=location]:text-paper"
                  >
                    <span aria-hidden="true" data-active={current} className="nav-dot" />
                    {step.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          data-state={open ? "open" : "closed"}
          className="menu-toggle press ml-auto grid size-10 place-items-center rounded-full text-paper lg:hidden"
        >
          <span aria-hidden="true" className="menu-glyph">
            <span />
            <span />
          </span>
        </button>
      </div>

      <div id="mobile-menu" data-state={open ? "open" : "closed"} className="sheet lg:hidden">
        <nav aria-label="Menu" className="mx-auto max-w-[90rem] px-5 pb-10 pt-6 sm:px-8">
          <ol className="flex flex-col" role="list">
            {DESTINATIONS.map((step, index) => {
              const current = step.id === active;
              return (
                <li key={step.id} className="border-b border-line">
                  <a
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={`#${step.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={current ? "location" : undefined}
                    className={cn(
                      "flex items-baseline gap-4 py-4 font-serif text-4xl text-paper",
                      current && "italic",
                    )}
                  >
                    <span aria-hidden="true" className="font-mono text-xs tracking-[0.14em] text-muted">
                      {stepNumber(step.id)}
                    </span>
                    {step.label}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
