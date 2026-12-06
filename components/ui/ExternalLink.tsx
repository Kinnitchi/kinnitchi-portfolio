import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ExternalLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

export default function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-baseline gap-1", className)}
    >
      {children}
      <span aria-hidden="true" className="text-[0.85em]">
        ↗
      </span>
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
