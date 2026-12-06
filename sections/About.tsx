import Section from "@/components/ui/Section";
import { about } from "@/data/portfolio";

export default function About() {
  return (
    <Section id="sobre" title={about.quote} titleClassName="lg:col-span-11">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 self-start border-t border-line pt-6 lg:col-span-4 lg:grid-cols-1">
          {about.facts.map((fact) => (
            <div key={fact.term}>
              <dt className="eyebrow">{fact.term}</dt>
              <dd className="mt-1.5">{fact.detail}</dd>
            </div>
          ))}
        </dl>

        <div className="flex max-w-2xl flex-col gap-6 lg:col-span-7 lg:col-start-6">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="lead">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </Section>
  );
}
