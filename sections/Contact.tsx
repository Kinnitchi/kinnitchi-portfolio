import ContactForm from "@/components/ContactForm";
import CopyEmailButton from "@/components/CopyEmailButton";
import ExternalLink from "@/components/ui/ExternalLink";
import Section from "@/components/ui/Section";
import { personal, sectionCopy } from "@/data/portfolio";

const PROFILES = [
  { label: "LinkedIn", href: personal.linkedin },
  { label: "GitHub", href: personal.github },
] as const;

export default function Contact() {
  const copy = sectionCopy.contato;

  return (
    <Section id="contato" title={copy.title} lead={copy.lead}>
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-10 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <p className="eyebrow">E-mail</p>
            <CopyEmailButton email={personal.email} />
          </div>

          <div className="flex flex-col gap-3">
            <p className="eyebrow">Perfis</p>
            <ul role="list" className="flex flex-col gap-2 text-lg">
              {PROFILES.map((profile) => (
                <li key={profile.label}>
                  <ExternalLink href={profile.href} className="link-underline">
                    {profile.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
