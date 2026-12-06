import type { ReactNode } from "react";
import { stepNumber, steps, type EmphasisLine, type Step } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import Emphasis from "./Emphasis";
import SectionFrame from "./SectionFrame";

function findStep(id: string): Step {
  const step = steps.find((candidate) => candidate.id === id);
  if (!step) throw new Error(`Unknown step "${id}".`);
  return step;
}

interface StepLabelProps {
  id: string;
  className?: string;
}

/** "02 — Sobre": where this section sits in the page's process. */
export function StepLabel({ id, className }: StepLabelProps) {
  return (
    <p className={cn("eyebrow", className)}>
      <span className="tabular-nums text-paper">{stepNumber(id)}</span>
      <span aria-hidden="true"> — </span>
      <span className="sr-only">. </span>
      {findStep(id).label}
    </p>
  );
}

interface SectionProps {
  id: string;
  title: EmphasisLine;
  lead?: string;
  titleClassName?: string;
  children: ReactNode;
}

export default function Section({ id, title, lead, titleClassName, children }: SectionProps) {
  const titleId = `${id}-title`;

  return (
    <SectionFrame id={id} kind={findStep(id).kind} labelledBy={titleId}>
      <header className="grid grid-cols-1 gap-y-6 lg:grid-cols-12 lg:gap-x-8">
        <StepLabel id={id} className="lg:col-span-12" />
        <h2 id={titleId} className={cn("display-2 lg:col-span-8", titleClassName)}>
          <Emphasis line={title} />
        </h2>
        {lead && <p className="lead max-w-xl lg:col-span-4 lg:col-start-9 lg:self-end">{lead}</p>}
      </header>
      <div className="mt-14 md:mt-20">{children}</div>
    </SectionFrame>
  );
}
