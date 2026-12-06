import type { StepKind } from "@/data/portfolio";

interface FlowSpineProps {
  /** Omit for a plain segment between steps (no node). */
  kind?: StepKind;
}

const CAP: Partial<Record<StepKind, "start" | "end">> = { start: "start", end: "end" };

/**
 * One segment of the page-wide BPMN spine, drawn in a section's left gutter.
 * Segments meet edge to edge; the fill, node and token are animated in CSS
 * by scroll-driven timelines (see `.spine-*` in globals.css).
 */
export default function FlowSpine({ kind }: FlowSpineProps) {
  return (
    <div aria-hidden="true" className="relative hidden lg:block">
      <span className="spine-track" data-cap={kind ? CAP[kind] : undefined}>
        <span className="spine-fill" />
        <span className="spine-token" />
      </span>
      {kind && (
        <span className="spine-node" data-kind={kind}>
          <span className="spine-node-fill" />
        </span>
      )}
    </div>
  );
}
