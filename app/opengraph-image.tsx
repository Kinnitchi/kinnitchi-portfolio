import { ImageResponse } from "next/og";
import { hero, personal } from "@/data/portfolio";

// Edge is the runtime next/og is built for (the Node.js build breaks on Windows paths).
export const runtime = "edge";
export const alt = `${personal.name} — ${personal.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0e0f0e";
const PAPER = "#eceae3";
const MUTED = "#8e8c85";
const SIGNAL = "#ff5a1f";

const line = { width: 56, height: 2, background: "rgba(236,234,227,0.35)" } as const;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 72,
          background: INK,
          color: PAPER,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: MUTED, letterSpacing: 3 }}>
          <span>{personal.name.toUpperCase()}</span>
          <span>{personal.role.toUpperCase()}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1.02, letterSpacing: -2 }}>
          {hero.headline.map((headline) => (
            <div key={headline.emphasis} style={{ display: "flex" }}>
              {`${headline.lead}${headline.emphasis}${headline.suffix ?? ""}`}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, border: `2px solid ${PAPER}` }} />
            <div style={line} />
            <div style={{ width: 96, height: 40, borderRadius: 10, border: `2px solid rgba(236,234,227,0.6)` }} />
            <div style={line} />
            <div style={{ width: 30, height: 30, border: `2px solid rgba(236,234,227,0.6)`, transform: "rotate(45deg)" }} />
            <div style={line} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 28,
                height: 28,
                borderRadius: 14,
                border: `4px solid ${PAPER}`,
              }}
            >
              <div style={{ width: 10, height: 10, borderRadius: 5, background: SIGNAL }} />
            </div>
          </div>
          <span style={{ fontSize: 22, color: MUTED }}>{personal.siteUrl.replace("https://", "")}</span>
        </div>
      </div>
    ),
    size,
  );
}
