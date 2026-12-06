"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScrollRegionProps {
  label: string;
  className?: string;
  children: ReactNode;
}

/**
 * Horizontal scroller for wide figures on small screens. It only becomes a
 * focusable, labelled region while its content actually overflows, so keyboard
 * users can scroll it on mobile without gaining a pointless tab stop on desktop.
 */
export default function ScrollRegion({ label, className, children }: ScrollRegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;

    const update = () => setScrollable(element.scrollWidth > element.clientWidth + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={scrollable ? 0 : undefined}
      role={scrollable ? "region" : undefined}
      aria-label={scrollable ? label : undefined}
      data-scrollable={scrollable}
      className={cn("overflow-x-auto overscroll-x-contain", className)}
    >
      {children}
    </div>
  );
}
