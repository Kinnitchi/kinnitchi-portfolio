import { describe, expect, it } from "vitest";
import {
  DEFAULT_METRICS as M,
  contentBounds,
  describeDiagram,
  layoutDiagram,
  routeOffsets,
  toPathData,
  tokenRoute,
  wrapLabel,
  type DiagramSpec,
} from "./diagram";

const colCenter = (col: number) => M.padding + M.colWidth / 2 + col * M.colWidth;
const rowCenter = (row: number) => M.padding + M.rowHeight / 2 + row * M.rowHeight;

const linear: DiagramSpec = {
  nodes: [
    { id: "s", kind: "start", label: "Início", col: 0, row: 0 },
    { id: "a", kind: "task", label: "Aprovar", col: 1, row: 0 },
    { id: "g", kind: "gateway", label: "Aprovado?", col: 2, row: 0 },
    { id: "e", kind: "end", label: "Fim", col: 3, row: 0 },
    { id: "fix", kind: "task", label: "Corrigir", col: 2, row: 1 },
  ],
  edges: [
    { from: "s", to: "a" },
    { from: "a", to: "g" },
    { from: "g", to: "e", label: "Sim" },
    { from: "g", to: "fix", label: "Não" },
    { from: "fix", to: "a" },
  ],
};

describe("layoutDiagram", () => {
  it("places node centers on the column/row grid", () => {
    const layout = layoutDiagram(linear);
    const a = layout.nodes.find((n) => n.id === "a");

    expect(a).toMatchObject({ cx: colCenter(1), cy: rowCenter(0) });
  });

  it("sizes nodes by BPMN kind", () => {
    const layout = layoutDiagram(linear);
    const size = (id: string) => {
      const node = layout.nodes.find((n) => n.id === id)!;
      return [node.width, node.height];
    };

    expect(size("a")).toEqual([M.taskWidth, M.taskHeight]);
    expect(size("s")).toEqual([M.eventSize, M.eventSize]);
    expect(size("e")).toEqual([M.eventSize, M.eventSize]);
    expect(size("g")).toEqual([M.gatewaySize, M.gatewaySize]);
  });

  it("routes a same-row forward edge from the right side of the source to the left side of the target", () => {
    const edge = layoutDiagram(linear).edges.find((e) => e.from === "s" && e.to === "a")!;

    expect(edge.route).toBe("forward");
    expect(edge.points).toEqual([
      { x: colCenter(0) + M.eventSize / 2, y: rowCenter(0) },
      { x: colCenter(1) - M.taskWidth / 2, y: rowCenter(0) },
    ]);
  });

  it("routes a downward edge in the same column straight from bottom to top", () => {
    const edge = layoutDiagram(linear).edges.find((e) => e.from === "g" && e.to === "fix")!;

    expect(edge.route).toBe("cross");
    expect(edge.points).toEqual([
      { x: colCenter(2), y: rowCenter(0) + M.gatewaySize / 2 },
      { x: colCenter(2), y: rowCenter(1) - M.taskHeight / 2 },
    ]);
  });

  it("routes an up-and-left edge horizontally first, then up into the target's bottom", () => {
    const edge = layoutDiagram(linear).edges.find((e) => e.from === "fix" && e.to === "a")!;

    expect(edge.route).toBe("cross");
    expect(edge.points).toEqual([
      { x: colCenter(2) - M.taskWidth / 2, y: rowCenter(1) },
      { x: colCenter(1), y: rowCenter(1) },
      { x: colCenter(1), y: rowCenter(0) + M.taskHeight / 2 },
    ]);
  });

  it("routes a down-and-right edge vertically first, then into the target's left side", () => {
    const spec: DiagramSpec = {
      nodes: [
        { id: "g", kind: "parallel", label: "", col: 0, row: 0 },
        { id: "t", kind: "task", label: "Alçada", col: 1, row: 1 },
      ],
      edges: [{ from: "g", to: "t" }],
    };
    const [edge] = layoutDiagram(spec).edges;

    expect(edge.points).toEqual([
      { x: colCenter(0), y: rowCenter(0) + M.gatewaySize / 2 },
      { x: colCenter(0), y: rowCenter(1) },
      { x: colCenter(1) - M.taskWidth / 2, y: rowCenter(1) },
    ]);
  });

  it("routes an up-and-right edge horizontally first, then up into the target's bottom", () => {
    const spec: DiagramSpec = {
      nodes: [
        { id: "t", kind: "task", label: "Alçada", col: 0, row: 1 },
        { id: "j", kind: "parallel", label: "", col: 1, row: 0 },
      ],
      edges: [{ from: "t", to: "j" }],
    };
    const [edge] = layoutDiagram(spec).edges;

    expect(edge.points).toEqual([
      { x: colCenter(0) + M.taskWidth / 2, y: rowCenter(1) },
      { x: colCenter(1), y: rowCenter(1) },
      { x: colCenter(1), y: rowCenter(0) + M.gatewaySize / 2 },
    ]);
  });

  it("routes a same-row backward edge underneath both nodes", () => {
    const spec: DiagramSpec = {
      nodes: [
        { id: "a", kind: "task", label: "Analisar", col: 0, row: 0 },
        { id: "g", kind: "gateway", label: "Ok?", col: 1, row: 0 },
      ],
      edges: [{ from: "g", to: "a", label: "Revisar" }],
    };
    const [edge] = layoutDiagram(spec).edges;
    const laneY = rowCenter(0) + M.taskHeight / 2 + M.backGap;

    expect(edge.route).toBe("back");
    expect(edge.points).toEqual([
      { x: colCenter(1), y: rowCenter(0) + M.gatewaySize / 2 },
      { x: colCenter(1), y: laneY },
      { x: colCenter(0), y: laneY },
      { x: colCenter(0), y: rowCenter(0) + M.taskHeight / 2 },
    ]);
  });

  it("places edge labels at the midpoint of the first segment, or null without a label", () => {
    const layout = layoutDiagram(linear);
    const labeled = layout.edges.find((e) => e.label === "Sim")!;
    const unlabeled = layout.edges.find((e) => e.from === "s")!;
    const [p0, p1] = labeled.points;

    expect(labeled.labelAt).toEqual({ x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 });
    expect(unlabeled.labelAt).toBeNull();
  });

  it("computes a canvas that contains every node and every routed point", () => {
    const layout = layoutDiagram(linear);
    const maxY = Math.max(...layout.edges.flatMap((e) => e.points.map((p) => p.y)));

    expect(layout.width).toBe(M.padding * 2 + 4 * M.colWidth);
    expect(layout.height).toBeGreaterThanOrEqual(maxY + M.padding);
    expect(layout.height).toBeGreaterThanOrEqual(M.padding * 2 + 2 * M.rowHeight);
  });

  it("rejects edges that reference unknown nodes", () => {
    const spec: DiagramSpec = { nodes: linear.nodes, edges: [{ from: "s", to: "ghost" }] };

    expect(() => layoutDiagram(spec)).toThrow(/ghost/);
  });

  it("rejects duplicate node ids and nodes sharing a grid cell", () => {
    const dupId: DiagramSpec = {
      nodes: [
        { id: "x", kind: "task", label: "A", col: 0, row: 0 },
        { id: "x", kind: "task", label: "B", col: 1, row: 0 },
      ],
      edges: [],
    };
    const sameCell: DiagramSpec = {
      nodes: [
        { id: "x", kind: "task", label: "A", col: 0, row: 0 },
        { id: "y", kind: "task", label: "B", col: 0, row: 0 },
      ],
      edges: [],
    };

    expect(() => layoutDiagram(dupId)).toThrow(/duplicate/i);
    expect(() => layoutDiagram(sameCell)).toThrow(/same cell/i);
  });

  it("rejects self-loops", () => {
    const spec: DiagramSpec = { nodes: linear.nodes, edges: [{ from: "a", to: "a" }] };

    expect(() => layoutDiagram(spec)).toThrow(/self-loop/i);
  });

  it("does not mutate the input spec", () => {
    const snapshot = JSON.stringify(linear);

    layoutDiagram(linear);

    expect(JSON.stringify(linear)).toBe(snapshot);
  });
});

describe("toPathData", () => {
  it("serialises points as an SVG move/line path", () => {
    expect(
      toPathData([
        { x: 10, y: 20 },
        { x: 30, y: 20 },
        { x: 30, y: 45.5 },
      ]),
    ).toBe("M10 20 L30 20 L30 45.5");
  });

  it("returns an empty string for no points", () => {
    expect(toPathData([])).toBe("");
  });
});

describe("tokenRoute", () => {
  it("follows the routed edges between consecutive nodes, from center to center", () => {
    const layout = layoutDiagram(linear);
    const route = tokenRoute(layout, ["s", "a", "g"]);

    expect(route[0]).toEqual({ x: colCenter(0), y: rowCenter(0) });
    expect(route[route.length - 1]).toEqual({ x: colCenter(2), y: rowCenter(0) });
    expect(route).toContainEqual({ x: colCenter(1) - M.taskWidth / 2, y: rowCenter(0) });
  });

  it("never repeats the same point twice in a row", () => {
    const layout = layoutDiagram(linear);
    const route = tokenRoute(layout, ["s", "a", "g", "e"]);
    const repeats = route.filter((p, i) => i > 0 && p.x === route[i - 1].x && p.y === route[i - 1].y);

    expect(repeats).toHaveLength(0);
  });

  it("throws when two consecutive nodes are not connected", () => {
    const layout = layoutDiagram(linear);

    expect(() => tokenRoute(layout, ["s", "e"])).toThrow(/no edge/i);
  });
});

describe("routeOffsets", () => {
  it("returns cumulative distance fractions from 0 to 1", () => {
    const offsets = routeOffsets([
      { x: 0, y: 0 },
      { x: 30, y: 0 },
      { x: 30, y: 10 },
    ]);

    expect(offsets).toEqual([0, 0.75, 1]);
  });

  it("handles single points and zero-length routes", () => {
    expect(routeOffsets([{ x: 5, y: 5 }])).toEqual([0]);
    expect(
      routeOffsets([
        { x: 5, y: 5 },
        { x: 5, y: 5 },
      ]),
    ).toEqual([0, 1]);
  });
});

describe("wrapLabel", () => {
  it("keeps short labels on one line", () => {
    expect(wrapLabel("Aprovar", 14)).toEqual(["Aprovar"]);
  });

  it("wraps on word boundaries into at most two lines", () => {
    expect(wrapLabel("Integração com RM", 12)).toEqual(["Integração", "com RM"]);
  });

  it("ellipsises text that does not fit in two lines", () => {
    const lines = wrapLabel("Validação final do gerente contábil fiscal", 12);

    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
    expect(lines.every((line) => line.length <= 12)).toBe(true);
  });

  it("truncates a single word longer than the line", () => {
    expect(wrapLabel("Supercalifragilístico", 8)).toEqual(["Superca…"]);
  });
});

describe("describeDiagram", () => {
  it("produces an accessible text summary of the flow", () => {
    expect(describeDiagram(linear)).toBe("Fluxo: Início → Aprovar → Aprovado? → Fim → Corrigir");
  });
});

describe("contentBounds", () => {
  const labels = { charWidth: 6, captionSpace: 20, edgeLabelGap: 6, edgeLabelHeight: 10 };

  it("wraps the node boxes, plus a margin, instead of the whole grid", () => {
    const layout = layoutDiagram({
      nodes: [
        { id: "s", kind: "start", label: "", col: 0, row: 0 },
        { id: "t", kind: "task", label: "Aprovar", col: 1, row: 0 },
        { id: "e", kind: "end", label: "", col: 2, row: 0 },
      ],
      edges: [
        { from: "s", to: "t" },
        { from: "t", to: "e" },
      ],
    });

    expect(contentBounds(layout, labels, 10)).toEqual({ x: 63, y: 34, width: 298, height: 64 });
  });

  it("makes room for gateway captions above and event captions below, including their width", () => {
    const layout = layoutDiagram({
      nodes: [
        { id: "s", kind: "start", label: "Início", col: 0, row: 0 },
        { id: "g", kind: "gateway", label: "Aprovado?", col: 1, row: 0 },
      ],
      edges: [{ from: "s", to: "g" }],
    });

    expect(contentBounds(layout, labels, 0)).toEqual({ x: 66, y: 31, width: 173, height: 66 });
  });

  it("includes the lane used by backward edges", () => {
    const layout = layoutDiagram({
      nodes: [
        { id: "a", kind: "task", label: "", col: 0, row: 0 },
        { id: "b", kind: "task", label: "", col: 1, row: 0 },
      ],
      edges: [
        { from: "a", to: "b" },
        { from: "b", to: "a" },
      ],
    });

    expect(contentBounds(layout, labels, 0)).toEqual({ x: 32, y: 44, width: 232, height: 66 });
  });

  it("includes labels beside vertical edges and above horizontal ones", () => {
    const vertical = layoutDiagram({
      nodes: [
        { id: "g", kind: "gateway", label: "", col: 0, row: 0 },
        { id: "t", kind: "task", label: "", col: 0, row: 1 },
      ],
      edges: [{ from: "g", to: "t", label: "Reprovado pela gerência" }],
    });
    const horizontal = layoutDiagram({
      nodes: [
        { id: "s", kind: "start", label: "", col: 0, row: 0 },
        { id: "e", kind: "end", label: "", col: 1, row: 0 },
      ],
      edges: [{ from: "s", to: "e", label: "Sim" }],
    });

    expect(contentBounds(vertical, labels, 0)).toEqual({ x: 32, y: 51, width: 196, height: 129 });
    expect(contentBounds(horizontal, labels, 0)).toEqual({ x: 73, y: 50, width: 150, height: 27 });
  });
});
