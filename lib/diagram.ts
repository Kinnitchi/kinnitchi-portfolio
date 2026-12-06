/* =========================================================
   BPMN-style diagram layout
   ---------------------------------------------------------
   Pure functions that turn a small, hand-placed process spec
   (nodes on a column/row grid + edges) into SVG geometry with
   orthogonal edge routing. Used by the hero diagram and by the
   case-study diagrams, so every flow shares one visual grammar.
   ========================================================= */

export type NodeKind = "start" | "task" | "gateway" | "parallel" | "end";

export interface DiagramNode {
  readonly id: string;
  readonly kind: NodeKind;
  readonly label: string;
  readonly col: number;
  readonly row: number;
}

export interface DiagramEdge {
  readonly from: string;
  readonly to: string;
  readonly label?: string;
}

export interface DiagramSpec {
  readonly nodes: readonly DiagramNode[];
  readonly edges: readonly DiagramEdge[];
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface PositionedNode extends DiagramNode {
  readonly cx: number;
  readonly cy: number;
  readonly width: number;
  readonly height: number;
}

export type EdgeRoute = "forward" | "back" | "cross";

export interface PositionedEdge extends DiagramEdge {
  readonly points: readonly Point[];
  readonly route: EdgeRoute;
  readonly labelAt: Point | null;
}

export interface DiagramLayout {
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly PositionedNode[];
  readonly edges: readonly PositionedEdge[];
}

export interface DiagramMetrics {
  readonly colWidth: number;
  readonly rowHeight: number;
  readonly taskWidth: number;
  readonly taskHeight: number;
  readonly eventSize: number;
  readonly gatewaySize: number;
  readonly padding: number;
  /** Distance below the taller node where same-row backward edges travel. */
  readonly backGap: number;
}

export const DEFAULT_METRICS: DiagramMetrics = Object.freeze({
  colWidth: 128,
  rowHeight: 92,
  taskWidth: 104,
  taskHeight: 44,
  eventSize: 22,
  gatewaySize: 30,
  padding: 20,
  backGap: 22,
});

/* ---------------------------------------------------------
   Validation
   --------------------------------------------------------- */

function assertValidSpec(spec: DiagramSpec): void {
  const ids = new Set<string>();
  const cells = new Set<string>();

  for (const node of spec.nodes) {
    if (ids.has(node.id)) throw new Error(`Diagram has a duplicate node id "${node.id}".`);
    if (!Number.isInteger(node.col) || !Number.isInteger(node.row) || node.col < 0 || node.row < 0) {
      throw new Error(`Node "${node.id}" has an invalid grid position (${node.col}, ${node.row}).`);
    }
    const cell = `${node.col}:${node.row}`;
    if (cells.has(cell)) throw new Error(`Node "${node.id}" shares the same cell (${cell}) as another node.`);
    ids.add(node.id);
    cells.add(cell);
  }

  for (const edge of spec.edges) {
    if (!ids.has(edge.from)) throw new Error(`Edge references unknown node "${edge.from}".`);
    if (!ids.has(edge.to)) throw new Error(`Edge references unknown node "${edge.to}".`);
    if (edge.from === edge.to) throw new Error(`Edge on "${edge.from}" is a self-loop, which is not supported.`);
  }
}

/* ---------------------------------------------------------
   Geometry helpers
   --------------------------------------------------------- */

function sizeOf(kind: NodeKind, m: DiagramMetrics): readonly [number, number] {
  if (kind === "task") return [m.taskWidth, m.taskHeight];
  if (kind === "gateway" || kind === "parallel") return [m.gatewaySize, m.gatewaySize];
  return [m.eventSize, m.eventSize];
}

const right = (n: PositionedNode): Point => ({ x: n.cx + n.width / 2, y: n.cy });
const left = (n: PositionedNode): Point => ({ x: n.cx - n.width / 2, y: n.cy });
const top = (n: PositionedNode): Point => ({ x: n.cx, y: n.cy - n.height / 2 });
const bottom = (n: PositionedNode): Point => ({ x: n.cx, y: n.cy + n.height / 2 });
const center = (n: PositionedNode): Point => ({ x: n.cx, y: n.cy });

function positionNode(node: DiagramNode, m: DiagramMetrics): PositionedNode {
  const [width, height] = sizeOf(node.kind, m);
  return {
    ...node,
    cx: m.padding + m.colWidth / 2 + node.col * m.colWidth,
    cy: m.padding + m.rowHeight / 2 + node.row * m.rowHeight,
    width,
    height,
  };
}

interface Route {
  readonly route: EdgeRoute;
  readonly points: readonly Point[];
}

function routeSameRow(s: PositionedNode, t: PositionedNode, m: DiagramMetrics): Route {
  if (t.col > s.col) return { route: "forward", points: [right(s), left(t)] };

  const laneY = s.cy + Math.max(s.height, t.height) / 2 + m.backGap;
  return {
    route: "back",
    points: [bottom(s), { x: s.cx, y: laneY }, { x: t.cx, y: laneY }, bottom(t)],
  };
}

function routeAcrossRows(s: PositionedNode, t: PositionedNode): Route {
  const goingDown = t.row > s.row;

  if (t.col === s.col) {
    return { route: "cross", points: goingDown ? [bottom(s), top(t)] : [top(s), bottom(t)] };
  }

  if (goingDown) {
    // Leave vertically, then enter the target from the side facing the source.
    const entry = t.col > s.col ? left(t) : right(t);
    return { route: "cross", points: [bottom(s), { x: s.cx, y: t.cy }, entry] };
  }

  // Leave horizontally, then climb into the target's bottom.
  const exit = t.col > s.col ? right(s) : left(s);
  return { route: "cross", points: [exit, { x: t.cx, y: s.cy }, bottom(t)] };
}

function routeEdge(edge: DiagramEdge, byId: ReadonlyMap<string, PositionedNode>, m: DiagramMetrics): PositionedEdge {
  const s = byId.get(edge.from)!;
  const t = byId.get(edge.to)!;
  const { route, points } = s.row === t.row ? routeSameRow(s, t, m) : routeAcrossRows(s, t);
  const labelAt = edge.label ? { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 } : null;

  return { ...edge, route, points, labelAt };
}

/* ---------------------------------------------------------
   Public API
   --------------------------------------------------------- */

export function layoutDiagram(spec: DiagramSpec, metrics: DiagramMetrics = DEFAULT_METRICS): DiagramLayout {
  assertValidSpec(spec);

  const nodes = spec.nodes.map((node) => positionNode(node, metrics));
  const byId = new Map(nodes.map((node) => [node.id, node] as const));
  const edges = spec.edges.map((edge) => routeEdge(edge, byId, metrics));

  const cols = Math.max(0, ...spec.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(0, ...spec.nodes.map((n) => n.row)) + 1;
  const lowestPoint = Math.max(
    0,
    ...nodes.map((n) => n.cy + n.height / 2),
    ...edges.flatMap((e) => e.points.map((p) => p.y)),
  );

  return {
    width: metrics.padding * 2 + cols * metrics.colWidth,
    height: Math.max(metrics.padding * 2 + rows * metrics.rowHeight, lowestPoint + metrics.padding),
    nodes,
    edges,
  };
}

const formatNumber = (value: number): string => String(Number(value.toFixed(2)));

export function toPathData(points: readonly Point[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${formatNumber(p.x)} ${formatNumber(p.y)}`).join(" ");
}

/** Polyline a token follows when travelling through `nodeIds` in order, center to center. */
export function tokenRoute(layout: DiagramLayout, nodeIds: readonly string[]): Point[] {
  const byId = new Map(layout.nodes.map((node) => [node.id, node] as const));

  const route = nodeIds.flatMap((id, index) => {
    const node = byId.get(id);
    if (!node) throw new Error(`Token route references unknown node "${id}".`);
    if (index === 0) return [center(node)];

    const previous = nodeIds[index - 1];
    const edge = layout.edges.find((e) => e.from === previous && e.to === id);
    if (!edge) throw new Error(`No edge from "${previous}" to "${id}" in the diagram.`);
    return [...edge.points, center(node)];
  });

  return route.filter((p, i) => i === 0 || p.x !== route[i - 1].x || p.y !== route[i - 1].y);
}

/** Cumulative distance of each point along the route, normalised to 0–1 (keyframe offsets). */
export function routeOffsets(points: readonly Point[]): number[] {
  const steps = points.map((p, i) => (i === 0 ? 0 : Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y)));
  const total = steps.reduce((sum, step) => sum + step, 0);
  if (total === 0) return points.map((_, i) => (i === 0 ? 0 : 1));

  const cumulative = steps.reduce<number[]>((acc, step, i) => [...acc, i === 0 ? 0 : acc[i - 1] + step], []);
  return cumulative.map((distance, i) => (i === cumulative.length - 1 ? 1 : Number((distance / total).toFixed(4))));
}

const ELLIPSIS = "…";

function truncate(text: string, maxChars: number): string {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars - 1)}${ELLIPSIS}`;
}

/** Keeps whole words that fit before an ellipsis; falls back to cutting the first word. */
function ellipsiseWords(words: readonly string[], maxChars: number): string {
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars - 1) break;
    line = candidate;
  }
  return line ? `${line}${ELLIPSIS}` : truncate(words[0] ?? "", maxChars);
}

/** Greedy word wrap into at most two lines, ellipsising whatever does not fit. */
export function wrapLabel(label: string, maxChars: number): string[] {
  const words = label.trim().split(/\s+/).filter(Boolean);

  const lines = words.reduce<string[]>((acc, word) => {
    const last = acc[acc.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= maxChars) {
      return [...acc.slice(0, -1), `${last} ${word}`];
    }
    return [...acc, word];
  }, []);

  if (lines.length <= 2) return lines.map((line) => truncate(line, maxChars));

  const overflowWords = lines.slice(1).join(" ").split(" ");
  return [truncate(lines[0], maxChars), ellipsiseWords(overflowWords, maxChars)];
}

/* ---------------------------------------------------------
   Content bounds — a tight viewBox around what is drawn
   --------------------------------------------------------- */

export interface LabelMetrics {
  /** Average advance of one caption / edge-label glyph. */
  readonly charWidth: number;
  /** Space a node caption takes beyond its node (gap + text height). */
  readonly captionSpace: number;
  readonly edgeLabelGap: number;
  readonly edgeLabelHeight: number;
}

export interface Bounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface Box {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

const hasCaptionAbove = (n: PositionedNode): boolean =>
  (n.kind === "gateway" || n.kind === "parallel") && n.label.trim() !== "";
const hasCaptionBelow = (n: PositionedNode): boolean =>
  (n.kind === "start" || n.kind === "end") && n.label.trim() !== "";

function nodeBox(node: PositionedNode, m: LabelMetrics): Box {
  const captioned = hasCaptionAbove(node) || hasCaptionBelow(node);
  const halfWidth = Math.max(node.width / 2, captioned ? (node.label.length * m.charWidth) / 2 : 0);

  return {
    x1: node.cx - halfWidth,
    x2: node.cx + halfWidth,
    y1: node.cy - node.height / 2 - (hasCaptionAbove(node) ? m.captionSpace : 0),
    y2: node.cy + node.height / 2 + (hasCaptionBelow(node) ? m.captionSpace : 0),
  };
}

function edgeBoxes(edge: PositionedEdge, m: LabelMetrics): Box[] {
  const points = edge.points.map((p) => ({ x1: p.x, y1: p.y, x2: p.x, y2: p.y }));
  if (!edge.label || !edge.labelAt) return points;

  const textWidth = edge.label.length * m.charWidth;
  const { x, y } = edge.labelAt;
  // Mirrors the renderer: beside vertical segments, above horizontal ones.
  const label =
    edge.points[0].x === edge.points[1].x
      ? { x1: x, x2: x + m.edgeLabelGap + textWidth, y1: y - m.edgeLabelHeight / 2, y2: y + m.edgeLabelHeight / 2 }
      : {
          x1: x - textWidth / 2,
          x2: x + textWidth / 2,
          y1: y - m.edgeLabelGap - m.edgeLabelHeight,
          y2: y - m.edgeLabelGap,
        };

  return [...points, label];
}

/** Smallest box containing nodes, captions, edges and edge labels, grown by `margin`. */
export function contentBounds(layout: DiagramLayout, labels: LabelMetrics, margin = 0): Bounds {
  const boxes = [...layout.nodes.map((n) => nodeBox(n, labels)), ...layout.edges.flatMap((e) => edgeBoxes(e, labels))];
  if (boxes.length === 0) return { x: 0, y: 0, width: layout.width, height: layout.height };

  const x1 = Math.min(...boxes.map((b) => b.x1)) - margin;
  const y1 = Math.min(...boxes.map((b) => b.y1)) - margin;
  const x2 = Math.max(...boxes.map((b) => b.x2)) + margin;
  const y2 = Math.max(...boxes.map((b) => b.y2)) + margin;

  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

export function describeDiagram(spec: DiagramSpec): string {
  const labels = spec.nodes.map((node) => node.label.trim()).filter(Boolean);
  return `Fluxo: ${labels.join(" → ")}`;
}
