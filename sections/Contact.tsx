import ContactForm from "@/components/ContactForm";
import CopyEmailButton from "@/components/CopyEmailButton";
import ExternalLink from "@/components/ui/ExternalLink";
import Section from "@/components/ui/Section";
import { personal, sectionCopy } from "@/data/portfolio";
import { isEmailDeliveryConfigured } from "@/lib/contact-handler";

const PROFILES = [
  { label: "LinkedIn", href: personal.linkedin },
  { label: "GitHub", href: personal.github },
] as const;

/**
 * The form only renders when the site can actually deliver mail (RESEND_API_KEY at build time);
 * otherwise the section is direct contact — e-mail and profiles — so no visitor hits a form that cannot send.
 */
export default function Contact() {
  const copy = sectionCopy.contato;
  const formEnabled = isEmailDeliveryConfigured(process.env);

  return (
    <Section id="contato" title={copy.title} lead={copy.lead}>
      {formEnabled ? (
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-10 lg:col-span-5">
            <EmailBlock />
            <Profiles />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <EmailBlock size="large" />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <Profiles />
          </div>
        </div>
      )}
    </Section>
  );
}

function EmailBlock({ size }: { size?: "large" }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="eyebrow">E-mail</p>
      <CopyEmailButton email={personal.email} size={size} />
    </div>
  );
}

function Profiles() {
  return (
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
  );
}
