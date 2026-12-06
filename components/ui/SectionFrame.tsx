import type { ReactNode } from "react";
import FlowSpine from "@/components/FlowSpine";
import type { StepKind } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface SectionFrameProps {
  id?: string;
  kind?: StepKind;
  variant?: "hero" | "band";
  labelledBy?: string;
  label?: string;
  bordered?: boolean;
  className?: string;
  children: ReactNode;
}

/** Page grid: a gutter carrying the spine segment, then the section body. */
export default function SectionFrame({
  id,
  kind,
  variant,
  labelledBy,
  label,
  bordered = true,
  className,
  children,
}: SectionFrameProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      data-variant={variant}
      className={cn("section", className)}
    >
      <div className="mx-auto grid max-w-[90rem] px-5 sm:px-8 lg:grid-cols-[5rem_minmax(0,1fr)] lg:px-12">
        <FlowSpine kind={kind} />
        <div className={cn("section-body min-w-0", bordered && "border-t border-line")}>{children}</div>
      </div>
    </section>
  );
}
