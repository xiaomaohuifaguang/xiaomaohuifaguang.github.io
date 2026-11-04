// Writes public GitHub stats to data/github.json. Run with Node 20+.
import { mkdir, writeFile } from 'node:fs/promises';

const USER = 'xiaomaohuifaguang';
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${USER}-homepage`,
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const repos = [];
for (let page = 1; ; page += 1) {
  const url = `https://api.github.com/users/${USER}/repos?type=owner&per_page=100&page=${page}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const batch = await res.json();
  repos.push(...batch);
  if (batch.length < 100) break;
}

const counts = new Map();
for (const repo of repos) {
  if (repo.fork || !repo.language) continue;
  counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
}

const stats = {
  repos: repos.length,
  languages: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name),
};

await mkdir('data', { recursive: true });
await writeFile('data/github.json', `${JSON.stringify(stats, null, 2)}\n`);
console.log(stats);
