import ExternalLink from "@/components/ui/ExternalLink";
import { colophon, personal, steps } from "@/data/portfolio";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[90rem] px-5 py-12 sm:px-8 lg:grid-cols-[5rem_minmax(0,1fr)] lg:px-12">
        <div aria-hidden="true" className="hidden lg:block" />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end md:gap-8">
          <div className="md:col-span-5">
            <p className="font-serif text-2xl">{personal.name}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{colophon}</p>
          </div>

          <ul role="list" className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:col-span-4">
            <li>
              <ExternalLink href={personal.linkedin} className="link-underline">
                LinkedIn
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href={personal.github} className="link-underline">
                GitHub
              </ExternalLink>
            </li>
            <li>
              <a href={`mailto:${personal.email}`} className="link-underline">
                E-mail
              </a>
            </li>
          </ul>

          <div className="flex items-center justify-between gap-6 md:col-span-3 md:justify-end">
            <p className="font-mono text-xs text-muted">© {year}</p>
            <a
              href={`#${steps[0].id}`}
              className="link-underline font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-paper"
            >
              Voltar ao início <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
