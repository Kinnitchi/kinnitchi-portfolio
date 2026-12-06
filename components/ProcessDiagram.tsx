import type { ReactNode } from "react";
import {
  contentBounds,
  describeDiagram,
  layoutDiagram,
  toPathData,
  wrapLabel,
  type DiagramLayout,
  type DiagramSpec,
  type LabelMetrics,
  type PositionedEdge,
  type PositionedNode,
} from "@/lib/diagram";
import { cn } from "@/lib/utils";

const LABEL_MAX_CHARS = 16;
const LABEL_LINE_HEIGHT = 13;
const CAPTION_GAP = 9;
const EDGE_LABEL_GAP = 6;
/** Caption and edge-label geometry, matching `.node-caption` / `.edge-label` (mono, 9.5px). */
const LABEL_METRICS: LabelMetrics = {
  charWidth: 6.1,
  captionSpace: 20,
  edgeLabelGap: EDGE_LABEL_GAP,
  edgeLabelHeight: 10,
};
const FRAME_MARGIN = 12;

interface ProcessDiagramProps {
  /** Unique per page: prefixes the SVG marker id. */
  id: string;
  spec: DiagramSpec;
  /** Pass a precomputed layout to avoid recomputing it (e.g. when animating over it). */
  layout?: DiagramLayout;
  state?: "arrived";
  className?: string;
  /** Extra SVG content drawn above the diagram, such as a token. */
  children?: ReactNode;
}

/** BPMN-style process diagram rendered as static SVG from a data spec. */
export default function ProcessDiagram({ id, spec, layout, state, className, children }: ProcessDiagramProps) {
  const resolved = layout ?? layoutDiagram(spec);
  const { nodes, edges } = resolved;
  // Crop to what is drawn: the grid keeps half a column of air on every side.
  const box = contentBounds(resolved, LABEL_METRICS, FRAME_MARGIN);
  const markerId = `${id}-arrow`;

  return (
    <svg
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      role="img"
      aria-label={describeDiagram(spec)}
      data-state={state}
      className={cn("diagram", className)}
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 8 8"
          refX="7.5"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 0.75 L8 4 L0 7.25 Z" className="arrow" />
        </marker>
      </defs>

      {edges.map((edge, index) => (
        <EdgeShape key={`${edge.from}-${edge.to}-${index}`} edge={edge} markerId={markerId} />
      ))}
      {nodes.map((node) => (
        <NodeShape key={node.id} node={node} />
      ))}
      {children}
    </svg>
  );
}

function EdgeShape({ edge, markerId }: { edge: PositionedEdge; markerId: string }) {
  return (
    <g>
      <path d={toPathData(edge.points)} className="edge" markerEnd={`url(#${markerId})`} />
      <EdgeLabel edge={edge} />
    </g>
  );
}

function EdgeLabel({ edge }: { edge: PositionedEdge }) {
  if (!edge.label || !edge.labelAt) return null;

  const [first, second] = edge.points;
  const vertical = first.x === second.x;

  return (
    <text
      x={edge.labelAt.x + (vertical ? EDGE_LABEL_GAP : 0)}
      y={edge.labelAt.y - (vertical ? 0 : EDGE_LABEL_GAP)}
      textAnchor={vertical ? "start" : "middle"}
      dominantBaseline={vertical ? "central" : "auto"}
      className="edge-label"
    >
      {edge.label}
    </text>
  );
}

function NodeShape({ node }: { node: PositionedNode }) {
  return (
    <g data-kind={node.kind}>
      {node.kind === "task" && <Task node={node} />}
      {(node.kind === "gateway" || node.kind === "parallel") && <Gateway node={node} />}
      {(node.kind === "start" || node.kind === "end") && <Event node={node} />}
    </g>
  );
}

function Task({ node: { cx, cy, width, height, label } }: { node: PositionedNode }) {
  const lines = wrapLabel(label, LABEL_MAX_CHARS);
  const firstLineOffset = ((lines.length - 1) * LABEL_LINE_HEIGHT) / 2;

  return (
    <>
      <rect x={cx - width / 2} y={cy - height / 2} width={width} height={height} rx={9} className="node-shape" />
      <text textAnchor="middle" dominantBaseline="central" className="task-label">
        {lines.map((line, index) => (
          <tspan key={line} x={cx} y={cy - firstLineOffset + index * LABEL_LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
      </text>
    </>
  );
}

function Gateway({ node: { cx, cy, width, height, label, kind } }: { node: PositionedNode }) {
  const points = `${cx},${cy - height / 2} ${cx + width / 2},${cy} ${cx},${cy + height / 2} ${cx - width / 2},${cy}`;

  return (
    <>
      <polygon points={points} className="node-shape" />
      {kind === "parallel" && (
        <path d={`M${cx - 6} ${cy} H${cx + 6} M${cx} ${cy - 6} V${cy + 6}`} className="gateway-mark" />
      )}
      {label && (
        <text x={cx} y={cy - height / 2 - CAPTION_GAP} textAnchor="middle" className="node-caption">
          {label}
        </text>
      )}
    </>
  );
}

function Event({ node: { cx, cy, width, label, kind } }: { node: PositionedNode }) {
  const radius = width / 2;
  const isEnd = kind === "end";

  return (
    <>
      <circle cx={cx} cy={cy} r={isEnd ? radius - 1.75 : radius} className="node-shape" />
      {isEnd && <circle cx={cx} cy={cy} r={radius - 5} className="node-fill" />}
      {label && (
        <text x={cx} y={cy + radius + CAPTION_GAP + 7} textAnchor="middle" className="node-caption">
          {label}
        </text>
      )}
    </>
  );
}
