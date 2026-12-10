/** Latest public commit across a GitHub user's repos (shared by build and browser). */
export interface LastCommit {
  message: string;
  repo: string;
  url: string;
  date: string;
}

export async function fetchLastCommit(user: string, signal?: AbortSignal): Promise<LastCommit | null> {
  const api = 'https://api.github.com';
  const headers = { Accept: 'application/vnd.github+json' };
  const repos = await fetch(`${api}/users/${user}/repos?sort=pushed&per_page=1`, { headers, signal });
  if (!repos.ok) return null;
  const [repo] = (await repos.json()) as { full_name: string; name: string }[];
  if (!repo) return null;
  const commits = await fetch(`${api}/repos/${repo.full_name}/commits?per_page=1`, { headers, signal });
  if (!commits.ok) return null;
  const [c] = (await commits.json()) as { html_url: string; commit: { message: string; author: { date: string } } }[];
  if (!c) return null;
  return {
    message: c.commit.message.split('\n')[0],
    repo: repo.name,
    url: c.html_url,
    date: c.commit.author.date,
  };
}
