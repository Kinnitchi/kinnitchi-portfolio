import { z } from "zod";

/* =========================================================
   GitHub public repositories — fetched at build/ISR time.
   The API response is external data: every item is validated
   and anything unexpected is dropped, never rendered.
   ========================================================= */

const GITHUB_API = "https://api.github.com";
const GITHUB_ORIGIN = "https://github.com/";
const FETCH_PAGE_SIZE = 30;
const REVALIDATE_SECONDS = 3600;

const repoSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  description: z.string().nullable(),
  html_url: z.string().startsWith(GITHUB_ORIGIN),
  language: z.string().nullable(),
  fork: z.boolean(),
  pushed_at: z.iso.datetime(),
});

export type GithubRepo = Omit<z.infer<typeof repoSchema>, "fork">;

export function parseRepos(payload: unknown, limit: number): GithubRepo[] {
  if (!Array.isArray(payload)) return [];

  return payload
    .flatMap((item): GithubRepo[] => {
      const parsed = repoSchema.safeParse(item);
      if (!parsed.success || parsed.data.fork) return [];
      const { fork: _fork, ...repo } = parsed.data;
      return [repo];
    })
    .slice(0, limit);
}

const MONTH_YEAR = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatRepoDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : MONTH_YEAR.format(date);
}

interface FetchReposOptions {
  readonly limit: number;
  readonly fetchImpl?: typeof fetch;
}

/** Never throws: the section simply hides itself when GitHub is unavailable. */
export async function fetchPublicRepos(
  user: string,
  { limit, fetchImpl = fetch }: FetchReposOptions,
): Promise<GithubRepo[]> {
  const url = `${GITHUB_API}/users/${encodeURIComponent(user)}/repos?type=owner&sort=pushed&per_page=${FETCH_PAGE_SIZE}`;

  try {
    const response = await fetchImpl(url, {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return [];
    return parseRepos(await response.json(), limit);
  } catch {
    return [];
  }
}
