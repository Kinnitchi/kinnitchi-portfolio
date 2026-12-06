import Section from "@/components/ui/Section";
import TagList from "@/components/ui/TagList";
import { experiences, sectionCopy } from "@/data/portfolio";

export default function Experience() {
  return (
    <Section id="trajetoria" title={sectionCopy.trajetoria.title}>
      <ol role="list" className="border-b border-line">
        {experiences.map((job) => (
          <li
            key={job.company}
            className="grid grid-cols-1 gap-6 border-t border-line py-10 md:grid-cols-12 md:gap-8 md:py-12"
          >
            <div className="flex flex-col gap-2 md:col-span-3">
              <p className="font-mono text-xs tabular-nums text-muted">{job.period}</p>
              {job.current && (
                <p className="eyebrow flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
                  <span className="text-paper">Atual</span>
                </p>
              )}
            </div>

            <div className="md:col-span-4">
              <h3 className="display-3">{job.company}</h3>
              <p className="mt-2 text-paper/70">{job.role}</p>
            </div>

            <div className="flex flex-col gap-5 md:col-span-5">
              <ul role="list" className="flex flex-col gap-3 leading-relaxed text-paper/80">
                {job.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-muted" />
                    {highlight}
                  </li>
                ))}
              </ul>
              <TagList tags={job.stack} label={`Stack na ${job.company}`} />
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
