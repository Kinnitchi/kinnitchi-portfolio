import { describe, expect, it } from "vitest";
import { layoutDiagram, tokenRoute } from "@/lib/diagram";
import { caseStudies, experiences, hero, metrics, personal, stepNumber, steps } from "./portfolio";

describe("portfolio data integrity", () => {
  it("lays out every case-study diagram without errors", () => {
    for (const study of caseStudies) {
      expect(() => layoutDiagram(study.diagram), study.slug).not.toThrow();
    }
  });

  it("has a hero token path that follows real edges", () => {
    expect(() => tokenRoute(layoutDiagram(hero.diagram), hero.tokenPath)).not.toThrow();
  });

  it("uses unique slugs and step ids", () => {
    expect(new Set(caseStudies.map((c) => c.slug)).size).toBe(caseStudies.length);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
  });

  it("starts the page flow with a start event and ends it with an end event", () => {
    expect(steps[0].kind).toBe("start");
    expect(steps[steps.length - 1].kind).toBe("end");
  });

  it("numbers steps with two digits and rejects unknown ids", () => {
    expect(stepNumber("inicio")).toBe("01");
    expect(stepNumber("contato")).toBe(String(steps.length).padStart(2, "0"));
    expect(() => stepNumber("nope")).toThrow();
  });

  it("marks exactly one current role", () => {
    expect(experiences.filter((e) => e.current)).toHaveLength(1);
  });

  it("only publishes positive whole-number metrics", () => {
    expect(metrics.every((m) => Number.isInteger(m.value) && m.value > 0)).toBe(true);
  });

  it("uses https links for public profiles", () => {
    for (const url of [personal.github, personal.linkedin, personal.siteUrl]) {
      expect(url.startsWith("https://")).toBe(true);
    }
  });
});
