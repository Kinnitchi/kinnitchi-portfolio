import { describe, expect, it, vi } from "vitest";
import { fetchPublicRepos, formatRepoDate, parseRepos } from "./github";

function repo(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: "portfolio",
    description: "Meu site",
    html_url: "https://github.com/Kinnitchi/portfolio",
    language: "TypeScript",
    fork: false,
    pushed_at: "2026-11-30T12:00:00Z",
    stargazers_count: 3,
    ...overrides,
  };
}

describe("parseRepos", () => {
  it("keeps valid repositories in the order received, with only the fields the UI uses", () => {
    const result = parseRepos([repo({ id: 1, name: "a" }), repo({ id: 2, name: "b" })], 6);

    expect(result).toEqual([
      {
        id: 1,
        name: "a",
        description: "Meu site",
        html_url: "https://github.com/Kinnitchi/portfolio",
        language: "TypeScript",
        pushed_at: "2026-11-30T12:00:00Z",
      },
      expect.objectContaining({ id: 2, name: "b" }),
    ]);
  });

  it("drops forks", () => {
    expect(parseRepos([repo({ fork: true }), repo({ id: 2 })], 6).map((r) => r.id)).toEqual([2]);
  });

  it("drops items that do not match the expected shape", () => {
    const payload = [null, "x", repo({ id: "1" }), repo({ name: "" }), repo({ pushed_at: "ontem" }), repo({ id: 9 })];

    expect(parseRepos(payload, 6).map((r) => r.id)).toEqual([9]);
  });

  it("rejects links that do not point to github.com", () => {
    const payload = [repo({ html_url: "javascript:alert(1)" }), repo({ html_url: "https://evil.example/x" })];

    expect(parseRepos(payload, 6)).toEqual([]);
  });

  it("limits the number of repositories after filtering", () => {
    const payload = [repo({ id: 1, fork: true }), repo({ id: 2 }), repo({ id: 3 }), repo({ id: 4 })];

    expect(parseRepos(payload, 2).map((r) => r.id)).toEqual([2, 3]);
  });

  it("returns an empty list when the payload is not an array", () => {
    expect(parseRepos({ message: "API rate limit exceeded" }, 6)).toEqual([]);
  });
});

describe("formatRepoDate", () => {
  it("formats as short month and year in Brazilian Portuguese, in UTC", () => {
    expect(formatRepoDate("2026-11-30T23:30:00Z")).toMatch(/^nov\.? de 2026$/);
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatRepoDate("not-a-date")).toBe("");
  });
});

describe("fetchPublicRepos", () => {
  it("requests the user's public repositories sorted by last push", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([repo()]), { status: 200 }));

    const result = await fetchPublicRepos("Kinnitchi", { limit: 6, fetchImpl: fetchMock });

    expect(result).toHaveLength(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.github.com/users/Kinnitchi/repos?type=owner&sort=pushed&per_page=30");
    expect(init.headers.Accept).toBe("application/vnd.github+json");
  });

  it("encodes the user name in the URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("[]", { status: 200 }));

    await fetchPublicRepos("a/b?c", { limit: 6, fetchImpl: fetchMock });

    expect(fetchMock.mock.calls[0][0]).toContain("/users/a%2Fb%3Fc/repos");
  });

  it("returns an empty list when GitHub answers with an error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 403 }));

    await expect(fetchPublicRepos("Kinnitchi", { limit: 6, fetchImpl: fetchMock })).resolves.toEqual([]);
  });

  it("returns an empty list when the request fails or the body is not JSON", async () => {
    const failing = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const garbled = vi.fn().mockResolvedValue(new Response("<html>", { status: 200 }));

    await expect(fetchPublicRepos("Kinnitchi", { limit: 6, fetchImpl: failing })).resolves.toEqual([]);
    await expect(fetchPublicRepos("Kinnitchi", { limit: 6, fetchImpl: garbled })).resolves.toEqual([]);
  });
});
