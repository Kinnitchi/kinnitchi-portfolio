import Section from "@/components/ui/Section";
import TagList from "@/components/ui/TagList";
import { capabilities, sectionCopy } from "@/data/portfolio";

export default function Capabilities() {
  const copy = sectionCopy.capacidades;

  return (
    <Section id="capacidades" title={copy.title} lead={copy.lead}>
      <ol role="list" className="border-b border-line">
        {capabilities.map((capability, index) => (
          <li
            key={capability.title}
            className="grid grid-cols-1 gap-4 border-t border-line py-8 md:grid-cols-12 md:gap-8 md:py-10"
          >
            <span aria-hidden="true" className="eyebrow tabular-nums md:col-span-1 md:pt-2">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="display-3 md:col-span-4">{capability.title}</h3>
            <div className="flex flex-col gap-5 md:col-span-7">
              <p className="max-w-prose leading-relaxed text-paper/75">{capability.description}</p>
              <TagList tags={capability.tags} label={`Recursos de ${capability.title}`} />
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
