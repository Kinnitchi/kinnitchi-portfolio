"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ProcessDiagram from "@/components/ProcessDiagram";
import { hero } from "@/data/portfolio";
import { layoutDiagram, routeOffsets, tokenRoute, type Point } from "@/lib/diagram";

const LAYOUT = layoutDiagram(hero.diagram);
const ROUTE = tokenRoute(LAYOUT, hero.tokenPath);
const OFFSETS = routeOffsets(ROUTE);

const translate = (point: Point): string => `translate(${point.x}px, ${point.y}px)`;
const KEYFRAMES: Keyframe[] = ROUTE.map((point, index) => ({ transform: translate(point), offset: OFFSETS[index] }));
const START = translate(ROUTE[0]);
const END = translate(ROUTE[ROUTE.length - 1]);

const TRAVEL_MS = 1600;
/** Waits for the hero entrance to settle before the token starts moving. */
const FIRST_RUN_DELAY_MS = 900;
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

const matchesMedia = (query: string): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia(query).matches;

/** The hero's process diagram with a token that travels the happy path once. */
export default function HeroDiagram() {
  const tokenRef = useRef<SVGCircleElement>(null);
  const runRef = useRef<Animation | null>(null);
  const [arrived, setArrived] = useState(false);

  const play = useCallback((delay: number) => {
    const token = tokenRef.current;
    if (!token || typeof token.animate !== "function") return;

    runRef.current?.cancel();
    setArrived(false);
    const run = token.animate(KEYFRAMES, { duration: TRAVEL_MS, delay, easing: EASE_IN_OUT, fill: "both" });
    runRef.current = run;
    // A cancelled run rejects `finished`; a newer run has already taken over.
    run.finished.then(
      () => setArrived(true),
      () => undefined,
    );
  }, []);

  useEffect(() => {
    if (matchesMedia(REDUCED_MOTION)) {
      tokenRef.current?.style.setProperty("transform", END);
      setArrived(true);
      return;
    }

    play(FIRST_RUN_DELAY_MS);
    return () => runRef.current?.cancel();
  }, [play]);

  function replay(): void {
    if (matchesMedia(FINE_POINTER) && !matchesMedia(REDUCED_MOTION)) play(0);
  }

  return (
    <figure onPointerEnter={replay} className="flex flex-col gap-3">
      <div className="canvas rounded-2xl border border-line p-5 sm:p-6">
        <ProcessDiagram
          id="hero"
          spec={hero.diagram}
          layout={LAYOUT}
          state={arrived ? "arrived" : undefined}
          className="w-full"
        >
          <circle ref={tokenRef} r={5} className="token" style={{ transform: START }} />
        </ProcessDiagram>
      </div>
      <figcaption className="flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
        <span>Fig. 01 — Aprovação com integração ao ERP</span>
        <span aria-hidden="true" className="hidden pointer-fine:inline">
          Passe o cursor para rodar de novo
        </span>
      </figcaption>
    </figure>
  );
}
