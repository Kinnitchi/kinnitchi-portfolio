import ExternalLink from "@/components/ui/ExternalLink";
import { openSource, personal } from "@/data/portfolio";
import { fetchPublicRepos, formatRepoDate } from "@/lib/github";

const REPO_LIMIT = 6;

/** Compact list of public repositories; hidden entirely when GitHub is unavailable. */
export default async function GithubRepos() {
  const repos = await fetchPublicRepos(personal.githubUser, { limit: REPO_LIMIT });
  if (repos.length === 0) return null;

  return (
    <div className="mt-20 border-t border-line pt-12 md:mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="display-3">{openSource.title}</h3>
          <p className="mt-2 text-paper/70">{openSource.lead}</p>
        </div>
        <ExternalLink
          href={personal.github}
          className="link-underline font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-paper"
        >
          Ver perfil no GitHub
        </ExternalLink>
      </div>

      <ul role="list" className="mt-8 border-b border-line">
        {repos.map((repo) => (
          <li key={repo.id} className="border-t border-line">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-5 md:grid-cols-12 md:items-baseline"
            >
              <span className="font-mono text-sm text-paper underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 group-hover:decoration-current md:col-span-4">
                {repo.name}
                <span className="sr-only"> (abre em nova aba)</span>
              </span>
              <span className="col-span-2 row-start-2 line-clamp-1 text-sm text-muted md:col-span-4 md:row-start-auto">
                {repo.description ?? "Sem descrição."}
              </span>
              <span className="hidden font-mono text-xs text-muted md:col-span-2 md:block">{repo.language ?? "—"}</span>
              <time
                dateTime={repo.pushed_at}
                className="col-start-2 row-start-1 whitespace-nowrap font-mono text-xs text-muted md:col-span-2 md:col-start-auto md:row-start-auto md:text-right"
              >
                {formatRepoDate(repo.pushed_at)}
              </time>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
