/**
 * Latest public commit by a GitHub user, across every repo they commit to
 * (their own, organisations, other people's). Shared by build and browser.
 */
export interface LastCommit {
  message: string;
  repo: string;
  url: string;
  date: string;
}

const API = 'https://api.github.com';
const HEADERS = { Accept: 'application/vnd.github+json' };

/** Commit search: account-wide, newest first, merge commits left out. */
async function viaSearch(user: string, signal?: AbortSignal): Promise<LastCommit | null> {
  const q = encodeURIComponent(`author:${user} merge:false`);
  const res = await fetch(`${API}/search/commits?q=${q}&sort=author-date&order=desc&per_page=1`, { headers: HEADERS, signal });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    items?: { html_url: string; repository: { name: string }; commit: { message: string; author: { date: string } } }[];
  };
  const c = data.items?.[0];
  if (!c) return null;
  return {
    message: c.commit.message.split('\n')[0],
    repo: c.repository.name,
    url: c.html_url,
    date: c.commit.author.date,
  };
}

/** Fallback: newest commit in the user's most recently pushed own repo. */
async function viaRepos(user: string, signal?: AbortSignal): Promise<LastCommit | null> {
  const repos = await fetch(`${API}/users/${user}/repos?sort=pushed&per_page=1`, { headers: HEADERS, signal });
  if (!repos.ok) return null;
  const [repo] = (await repos.json()) as { full_name: string; name: string }[];
  if (!repo) return null;
  const commits = await fetch(`${API}/repos/${repo.full_name}/commits?per_page=1`, { headers: HEADERS, signal });
  if (!commits.ok) return null;
  const [c] = (await commits.json()) as { html_url: string; commit: { message: string; author: { date: string } } }[];
  if (!c) return null;
  return { message: c.commit.message.split('\n')[0], repo: repo.name, url: c.html_url, date: c.commit.author.date };
}

export async function fetchLastCommit(user: string, signal?: AbortSignal): Promise<LastCommit | null> {
  return (await viaSearch(user, signal).catch(() => null)) ?? viaRepos(user, signal);
}
