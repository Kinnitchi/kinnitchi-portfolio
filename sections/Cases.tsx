import ProcessDiagram from "@/components/ProcessDiagram";
import ScrollRegion from "@/components/ScrollRegion";
import Section from "@/components/ui/Section";
import TagList from "@/components/ui/TagList";
import { caseStudies, sectionCopy, type CaseStudy } from "@/data/portfolio";
import GithubRepos from "./GithubRepos";

export default function Cases() {
  const copy = sectionCopy.casos;

  return (
    <Section id="casos" title={copy.title} lead={copy.lead}>
      <ol role="list">
        {caseStudies.map((study, index) => (
          <CaseStudyItem key={study.slug} study={study} index={index} />
        ))}
      </ol>
      <GithubRepos />
    </Section>
  );
}

interface CaseStudyItemProps {
  study: CaseStudy;
  index: number;
}

function CaseStudyItem({ study, index }: CaseStudyItemProps) {
  const titleId = `caso-${study.slug}-titulo`;
  const meta = [study.sector, study.area].filter(Boolean).join(" · ");

  return (
    <li className="border-t border-line py-12 first:pt-0 first:border-t-0 md:py-16 md:first:pt-0">
      <article aria-labelledby={titleId} className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <p className="eyebrow">
            <span className="tabular-nums text-paper">Caso {String(index + 1).padStart(2, "0")}</span> · {meta}
          </p>
          <h3 id={titleId} className="flex flex-col gap-3">
            <span className="display-3">{study.client}</span>
            <span className="text-lg leading-snug text-paper/85">{study.title}</span>
          </h3>
          <p className="leading-relaxed text-paper/70">{study.summary}</p>
          <TagList tags={study.stack} label="Recursos usados" />
          <p className="text-sm leading-relaxed text-muted">
            <span className="text-paper/85">Também no projeto:</span> {study.otherProcesses.join(" · ")}
          </p>
        </div>

        <figure className="group/figure flex flex-col gap-3 lg:col-span-7">
          <ScrollRegion label={`Diagrama do fluxo ${study.flow}`} className="canvas rounded-2xl border border-line">
            <div className="p-5 sm:p-6">
              <ProcessDiagram id={`diagrama-${study.slug}`} spec={study.diagram} className="w-full min-w-[36rem]" />
            </div>
          </ScrollRegion>
          <figcaption className="flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
            <span>{study.flow}</span>
            <span className="tabular-nums">{study.processCount} processos no projeto</span>
            {/* Visual cue only: the region itself is labelled for assistive tech. */}
            <span aria-hidden="true" className="hidden text-paper/70 group-has-[[data-scrollable=true]]/figure:inline">
              Deslize para ver o fluxo →
            </span>
          </figcaption>
        </figure>
      </article>
    </li>
  );
}
