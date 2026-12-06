import type { CSSProperties } from "react";
import HeroDiagram from "@/components/HeroDiagram";
import ButtonLink from "@/components/ui/ButtonLink";
import Emphasis from "@/components/ui/Emphasis";
import SectionFrame from "@/components/ui/SectionFrame";
import { hero, personal } from "@/data/portfolio";

/** Entrance delays: front-loaded, non-uniform, one entrance for the whole hero. */
const DELAY = { meta: 0, lines: [70, 170], summary: 300, actions: 360, status: 410, figure: 480 } as const;

const delay = (ms: number): CSSProperties => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default function Hero() {
  return (
    <SectionFrame id="inicio" kind="start" variant="hero" labelledBy="inicio-title" bordered={false}>
      <div className="rise flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2" style={delay(DELAY.meta)}>
        <p className="eyebrow">
          <span className="text-paper">{personal.name}</span> — {personal.role}
        </p>
        <p className="eyebrow">{hero.disciplines}</p>
      </div>

      <h1 id="inicio-title" className="display-1 mt-8 md:mt-10">
        <span className="sr-only">
          {personal.name}, {personal.role}.{" "}
        </span>
        {hero.headline.map((line, index) => (
          <span key={line.emphasis} className="rise block" style={delay(DELAY.lines[index] ?? 0)}>
            <Emphasis line={line} />
          </span>
        ))}
      </h1>

      <div className="mt-12 grid grid-cols-1 gap-14 md:mt-16 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <p className="lead rise max-w-md" style={delay(DELAY.summary)}>
            {hero.summary}
          </p>

          <div className="rise flex flex-wrap items-center gap-3" style={delay(DELAY.actions)}>
            <ButtonLink href={hero.primaryCta.href}>
              {hero.primaryCta.label}
              <span aria-hidden="true">→</span>
            </ButtonLink>
            <ButtonLink href={hero.secondaryCta.href} variant="outline">
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>

          {personal.availableForWork && (
            <p className="rise eyebrow flex items-center gap-2.5" style={delay(DELAY.status)}>
              <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
              {hero.availability}
            </p>
          )}
        </div>

        <div className="rise hidden sm:block lg:col-span-7" style={delay(DELAY.figure)}>
          <HeroDiagram />
        </div>
      </div>
    </SectionFrame>
  );
}
