#!/usr/bin/env node
// Generates the dual-theme Ice Editorial SVGs and updates README.md.
// Zero external dependencies — requires Node.js 20+.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FALLBACK_POSTS,
  PALETTES,
  PROJECTS,
  RSS_URL,
  SITE_URL,
  STACK,
  STORY,
  USER,
} from './data.mjs';
import {
  renderHeroSvg,
  renderPipelinesSvg,
  renderTelemetrySvg,
} from './svg.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS_DIR = resolve(ROOT, 'assets');
const FAILED_CONCLUSIONS = new Set(['failure', 'timed_out', 'startup_failure']);
const IGNORED_LANGUAGES = new Set(['HTML', 'CSS', 'SCSS', 'TeX', 'Rich Text Format']);

const REQUEST_TIMEOUT_MS = 10_000;

function githubHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': `${USER}-profile-readme`,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Compute CI status from completed push runs on `main` (newest first).
 * Mirrors jaivalsaija.dev/utils/github.ts.
 */
export function ciStatusFromRuns(runs) {
  const newest = runs?.[0];
  if (!newest) return undefined;
  const failure = runs.find(
    (run) =>
      run.head_sha === newest.head_sha &&
      FAILED_CONCLUSIONS.has(run.conclusion ?? ''),
  );
  return {
    passing: !failure,
    sha: String(newest.head_sha).slice(0, 7),
    day: String(newest.run_started_at ?? '').slice(0, 10),
    url: (failure ?? newest).html_url,
  };
}

/**
 * Fetch JSON from a public GitHub REST endpoint.
 * Repo-scoped Actions GITHUB_TOKEN returns 403 on other public repos, so on 403
 * retry once without Authorization before failing.
 */
export async function fetchGitHubPublicJson(url, token, fetchImpl = fetch) {
  try {
    let res = await fetchImpl(url, {
      headers: githubHeaders(token),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (res.status === 403 && token) {
      res = await fetchImpl(url, {
        headers: githubHeaders(''),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    }
    if (!res.ok) {
      console.warn(`GitHub REST ${res.status} for ${url}`);
      return undefined;
    }
    return await res.json();
  } catch (err) {
    console.warn(`GitHub REST failed for ${url}:`, err?.message ?? err);
    return undefined;
  }
}

async function fetchRepoCi(repo, token) {
  const url = `https://api.github.com/repos/${repo}/actions/runs?branch=main&event=push&status=completed&exclude_pull_requests=true&per_page=20`;
  const data = await fetchGitHubPublicJson(url, token);
  return data ? ciStatusFromRuns(data.workflow_runs) : undefined;
}

async function fetchLatestReleaseTag(repo, token) {
  const url = `https://api.github.com/repos/${repo}/releases/latest`;
  const data = await fetchGitHubPublicJson(url, token);
  return typeof data?.tag_name === 'string' && data.tag_name.trim()
    ? data.tag_name.trim()
    : undefined;
}

export function resolveProjectStatus(project, ci, liveReleaseTag) {
  if (ci && !ci.passing) {
    return { label: 'ci failing', state: 'fail' };
  }
  const tag = liveReleaseTag || project.releaseTag;
  if (tag) {
    return { label: `${tag} released`, state: 'ok' };
  }
  if (ci) {
    return { label: 'ci passing', state: 'ok' };
  }
  return project.fallbackStatus ?? { label: 'in progress', state: 'wip' };
}

/**
 * Decode standard XML entities found in RSS feeds.
 */
export function decodeXmlEntities(text) {
  return String(text)
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    );
}

/**
 * Parse RSS 2.0 items from jaivalsaija.dev/blog/rss.xml and dedupe by series,
 * mirroring components/recentPosts.tsx on the website.
 */
export function parseRssPosts(xml, limit = 4) {
  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  const tagValue = (block, tag) => {
    const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
    return m ? decodeXmlEntities(m[1].trim()) : '';
  };

  for (const match of xml.matchAll(itemRe)) {
    const block = match[1];
    const title = tagValue(block, 'title');
    const link = tagValue(block, 'link');
    const pubDate = tagValue(block, 'pubDate');
    const categories = [...block.matchAll(/<category>([\s\S]*?)<\/category>/g)].map(
      (c) => decodeXmlEntities(c[1].trim()),
    );
    if (!title || !link) continue;

    // Validate link protocol so untrusted feed data cannot inject non-http(s) links.
    try {
      const parsed = new URL(link);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
    } catch {
      continue;
    }

    const parsedDate = pubDate ? new Date(pubDate) : null;
    const date =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString().slice(0, 10)
        : '';
    const kind = (categories[0] || 'post').toLowerCase();
    const series = categories[1] || null;
    items.push({ date, kind, title, link, series });
  }

  // Show at most one entry per series (its newest item), so one series doesn't fill the list.
  const seenSeries = new Set();
  const deduped = [];
  for (const item of items) {
    if (item.series) {
      if (seenSeries.has(item.series)) continue;
      seenSeries.add(item.series);
    }
    deduped.push({
      date: item.date,
      kind: item.kind,
      title: item.title,
      link: item.link,
    });
    if (deduped.length >= limit) break;
  }
  return deduped;
}

async function fetchRecentPosts() {
  try {
    const res = await fetch(RSS_URL, {
      headers: { 'User-Agent': `${USER}-profile-readme` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`RSS fetch returned HTTP ${res.status} for ${RSS_URL}`);
      return null;
    }
    const xml = await res.text();
    const posts = parseRssPosts(xml, 4);
    if (posts.length === 0) {
      console.warn(`RSS feed returned 0 valid items from ${RSS_URL}`);
      return null;
    }
    return posts;
  } catch (err) {
    console.warn(`RSS fetch failed for ${RSS_URL}:`, err?.message ?? err);
    return null;
  }
}

export function computeLanguageBreakdown(repoNodes, maxItems = 5) {
  const totals = new Map();
  for (const repo of repoNodes) {
    const edges = repo?.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge?.node?.name;
      const size = Number(edge?.size) || 0;
      if (!name || size <= 0 || IGNORED_LANGUAGES.has(name)) continue;
      totals.set(name, (totals.get(name) ?? 0) + size);
    }
  }

  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return [];

  const top = sorted.slice(0, maxItems);
  const sum = top.reduce((acc, [, bytes]) => acc + bytes, 0);
  const items = top.map(([name, bytes]) => ({
    name,
    pct: Math.max(1, Math.round((bytes / sum) * 100)),
  }));

  // Normalize rounding so percentages sum to 100.
  const diff = 100 - items.reduce((acc, item) => acc + item.pct, 0);
  if (items.length > 0) {
    items[0].pct = Math.max(1, items[0].pct + diff);
  }
  return items;
}

async function fetchGitHubTelemetry(token) {
  if (!token) return null;

  const query = `
    query($login: String!) {
      user(login: $login) {
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          nodes {
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name }
              }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        ...githubHeaders(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { login: USER } }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`GitHub GraphQL returned HTTP ${res.status}`);
      return null;
    }
    const payload = await res.json();
    if (payload?.errors?.length) {
      console.warn(
        'GitHub GraphQL errors:',
        payload.errors.map((e) => e.message).join('; '),
      );
    }
    const user = payload?.data?.user;
    if (!user) return null;

    const cc = user.contributionsCollection;
    const weeks = (cc?.contributionCalendar?.weeks ?? []).map((w) => {
      const days = w.contributionDays ?? [];
      return {
        start: (days[0]?.date ?? '').slice(5),
        count: days.reduce((sum, d) => sum + (Number(d.contributionCount) || 0), 0),
      };
    });

    const languages = computeLanguageBreakdown(user.repositories?.nodes ?? [], 5);

    return {
      totalContributions: cc?.contributionCalendar?.totalContributions ?? 0,
      totalCommits: cc?.totalCommitContributions ?? 0,
      totalPRs: cc?.totalPullRequestContributions ?? 0,
      publicRepos: user.repositories?.totalCount ?? 0,
      weeklyCounts: weeks,
      languages,
    };
  } catch (err) {
    console.warn('GitHub GraphQL failed:', err?.message ?? err);
    return null;
  }
}

const FALLBACK_TELEMETRY = {
  totalContributions: 1830,
  totalCommits: 1300,
  totalPRs: 407,
  publicRepos: 34,
  weeklyCounts: [
    { start: '08-30', count: 0 },
    { start: '09-06', count: 15 },
    { start: '09-13', count: 5 },
    { start: '09-20', count: 7 },
    { start: '09-27', count: 74 },
    { start: '10-04', count: 74 },
    { start: '10-11', count: 85 },
    { start: '10-18', count: 266 },
    { start: '10-25', count: 198 },
    { start: '11-01', count: 255 },
    { start: '11-08', count: 233 },
    { start: '11-15', count: 157 },
    { start: '11-22', count: 124 },
    { start: '11-29', count: 145 },
    { start: '12-06', count: 83 },
    { start: '12-13', count: 83 },
  ],
  languages: [
    { name: 'TypeScript', pct: 52 },
    { name: 'Python', pct: 21 },
    { name: 'Rust', pct: 12 },
    { name: 'Dart', pct: 10 },
    { name: 'Shell', pct: 5 },
  ],
};

function pictureTag(baseName, alt) {
  return [
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="./assets/${baseName}-dark.svg">`,
    `  <source media="(prefers-color-scheme: light)" srcset="./assets/${baseName}-light.svg">`,
    `  <img alt="${alt}" src="./assets/${baseName}-dark.svg" width="100%">`,
    '</picture>',
  ].join('\n');
}

function escapeMdCell(text) {
  return String(text).replaceAll('|', '\\|');
}

export function renderReadme({ liveProjects, posts }) {
  const repoRows = liveProjects
    .map((p) => {
      const repoUrl = `https://github.com/${p.repo}`;
      const extraLink = p.link ? ` · [${p.link.label}](${p.link.url})` : '';
      const nameCell = `[**${escapeMdCell(p.name)}**](${repoUrl})${extraLink}<br><sub>${escapeMdCell(p.stack.join(' · '))}</sub>`;
      const descCell = escapeMdCell(p.summary);
      const ciCell = p.workflow
        ? `[![${p.workflow.label}](${repoUrl}/actions/workflows/${p.workflow.file}/badge.svg)](${repoUrl}/actions/workflows/${p.workflow.file})`
        : '`planned`';
      return `| ${nameCell} | ${descCell} | ${ciCell} |`;
    })
    .join('\n');

  const storyRows = STORY.map(
    (item) =>
      `| \`${item.ref}\` | **${escapeMdCell(item.where)}** | ${escapeMdCell(item.summary)} |`,
  ).join('\n');

  const postRows = posts
    .map(
      (post) =>
        `| \`${post.date}\` | \`${escapeMdCell(post.kind)}\` | [${escapeMdCell(post.title)}](${post.link}) |`,
    )
    .join('\n');

  const stackRows = STACK.map(
    ([label, value]) => `| **${escapeMdCell(label)}** | ${escapeMdCell(value)} |`,
  ).join('\n');

  return `${pictureTag('hero', 'Jaival Saija — Push to main. Let the pipeline ship it.')}

<p align="center">
  <a href="${SITE_URL}"><code>jaivalsaija.dev</code></a> &nbsp;·&nbsp;
  <a href="${SITE_URL}/cv.pdf"><code>cv.pdf</code></a> &nbsp;·&nbsp;
  <a href="${SITE_URL}/projects"><code>projects</code></a> &nbsp;·&nbsp;
  <a href="${SITE_URL}/blog"><code>blog</code></a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/jaivalsaija/"><code>linkedin</code></a> &nbsp;·&nbsp;
  <a href="mailto:saijajaival@gmail.com"><code>saijajaival@gmail.com</code></a>
</p>

---

${pictureTag('pipelines', 'Repository CI and release pipelines')}

<br>

| Repository | What it does | CI |
| :--- | :--- | :--- |
${repoRows}

---

${pictureTag('telemetry', 'GitHub contribution telemetry and language breakdown')}

---

### \`$ git log --reverse story.md\`

| Commit | Where | Note |
| :--- | :--- | :--- |
${storyRows}

---

### \`$ git log --oneline -4 blog/\`

| Date | Kind | Entry |
| :--- | :--- | :--- |
${postRows}

<sub>More writing on <a href="${SITE_URL}/blog">jaivalsaija.dev/blog</a> · <a href="${RSS_URL}">RSS</a></sub>

---

### \`$ cat stack.env\`

| Area | Tools |
| :--- | :--- |
${stackRows}

---

<sub><code>~/.build</code> · auto-synced via GitHub Actions · theme mirrors <a href="${SITE_URL}">jaivalsaija.dev</a> (Ice light &amp; dark) · <a href="${SITE_URL}/cv">full CV</a></sub>
`;
}

async function main() {
  const offline = process.argv.includes('--offline');
  const token = offline ? '' : process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

  if (!offline && !token) {
    throw new Error(
      'GITHUB_TOKEN (or GH_TOKEN) is required for live generation. Use --offline for fallback dry-runs.',
    );
  }

  const liveProjects = await Promise.all(
    PROJECTS.map(async (project) => {
      const [ci, liveReleaseTag] = await Promise.all([
        !offline && project.workflow
          ? fetchRepoCi(project.repo, token)
          : Promise.resolve(undefined),
        !offline && project.trackLatestRelease
          ? fetchLatestReleaseTag(project.repo, token)
          : Promise.resolve(undefined),
      ]);
      return {
        ...project,
        ci,
        status: resolveProjectStatus(project, ci, liveReleaseTag),
      };
    }),
  );

  const expectedCiCount = PROJECTS.filter((p) => p.workflow).length;
  const ciTracked = liveProjects.filter((p) => p.ci);
  const ciPassing = ciTracked.filter((p) => p.ci.passing).length;

  const liveTelemetry = offline ? null : await fetchGitHubTelemetry(token);
  const livePosts = offline ? null : await fetchRecentPosts();

  if (!offline) {
    const missing = [];
    if (!liveTelemetry) missing.push('GitHub GraphQL telemetry');
    if (!livePosts) missing.push('blog RSS feed');
    if (expectedCiCount > 0 && ciTracked.length < expectedCiCount) {
      missing.push(`CI runs (${ciTracked.length}/${expectedCiCount} repos fetched)`);
    }
    if (missing.length > 0) {
      throw new Error(
        `Refusing to overwrite committed profile with fallback data; failed to fetch: ${missing.join(', ')}`,
      );
    }
  }

  const baseTelemetry = liveTelemetry ?? FALLBACK_TELEMETRY;
  const telemetry = {
    ...baseTelemetry,
    languages:
      baseTelemetry.languages?.length > 0
        ? baseTelemetry.languages
        : FALLBACK_TELEMETRY.languages,
    weeklyCounts:
      baseTelemetry.weeklyCounts?.length > 0
        ? baseTelemetry.weeklyCounts
        : FALLBACK_TELEMETRY.weeklyCounts,
    ciSummary:
      ciTracked.length > 0 ? `${ciPassing} / ${ciTracked.length}` : '—',
    allCiPassing: ciTracked.length > 0 && ciPassing === ciTracked.length,
  };

  const posts = livePosts ?? FALLBACK_POSTS;

  await mkdir(ASSETS_DIR, { recursive: true });

  for (const mode of ['dark', 'light']) {
    const palette = PALETTES[mode];
    await writeFile(
      resolve(ASSETS_DIR, `hero-${mode}.svg`),
      renderHeroSvg(palette),
      'utf8',
    );
    await writeFile(
      resolve(ASSETS_DIR, `pipelines-${mode}.svg`),
      renderPipelinesSvg(palette, liveProjects),
      'utf8',
    );
    await writeFile(
      resolve(ASSETS_DIR, `telemetry-${mode}.svg`),
      renderTelemetrySvg(palette, telemetry),
      'utf8',
    );
  }

  const readme = renderReadme({ liveProjects, posts });
  await writeFile(resolve(ROOT, 'README.md'), readme, 'utf8');

  console.log(
    `Generated 6 SVGs and README.md (ci=${telemetry.ciSummary}, posts=${posts.length}, telemetry=${liveTelemetry ? 'live' : 'offline-fallback'})`,
  );
}

const isEntrypoint =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
