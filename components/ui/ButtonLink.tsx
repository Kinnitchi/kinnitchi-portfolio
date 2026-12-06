import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-paper text-ink hover:bg-white",
  outline: "border border-line-strong text-paper hover:border-paper/60",
};

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  external?: boolean;
  className?: string;
  children: ReactNode;
}

export default function ButtonLink({
  href,
  variant = "primary",
  external = false,
  className,
  children,
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "press inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-medium",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
      {external && <span className="sr-only"> (abre em nova aba)</span>}
    </a>
  );
}
