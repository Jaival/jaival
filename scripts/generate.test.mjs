import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTES, PROJECTS } from './data.mjs';
import {
  ciStatusFromRuns,
  computeLanguageBreakdown,
  decodeXmlEntities,
  fetchGitHubPublicJson,
  parseRssPosts,
  renderReadme,
  resolveProjectStatus,
} from './generate.mjs';
import {
  escapeXml,
  renderHeroSvg,
  renderPipelinesSvg,
  renderTelemetrySvg,
} from './svg.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const c = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('Ice dark and light palettes meet WCAG AA (4.5:1) for text pairs', () => {
  for (const mode of ['dark', 'light']) {
    const p = PALETTES[mode];
    for (const key of ['fg', 'muted', 'subtle', 'primary', 'success', 'fail']) {
      const ratio = contrastRatio(p[key], p.bg);
      assert.ok(
        ratio >= 4.5,
        `${mode}.${key} (${p[key]}) on ${p.bg} has contrast ${ratio.toFixed(2)} < 4.5`,
      );
    }
    const chipRatio = contrastRatio(p.primary, p.primarySoft);
    assert.ok(
      chipRatio >= 4.5,
      `${mode}.primary (${p.primary}) on primarySoft (${p.primarySoft}) has contrast ${chipRatio.toFixed(2)} < 4.5`,
    );
  }
});

test('escapeXml escapes all XML special characters', () => {
  assert.equal(
    escapeXml(`<a href="x&y">'test'</a>`),
    '&lt;a href=&quot;x&amp;y&quot;&gt;&apos;test&apos;&lt;/a&gt;',
  );
});

test('decodeXmlEntities decodes named and numeric entities', () => {
  assert.equal(
    decodeXmlEntities('A &amp; B &apos;ok&apos; &#8212; &#x2192;'),
    "A & B 'ok' — →",
  );
});

test('fetchGitHubPublicJson retries unauthenticated when token gets 403', async () => {
  const calls = [];
  const fakeFetch = async (url, opts) => {
    calls.push({ url, auth: opts.headers.Authorization ?? null });
    if (opts.headers.Authorization) {
      return { ok: false, status: 403, json: async () => ({}) };
    }
    return { ok: true, status: 200, json: async () => ({ tag_name: 'v2.0.1' }) };
  };
  const data = await fetchGitHubPublicJson(
    'https://api.github.com/repos/Jaival/jobhunt-agent/releases/latest',
    'ghs_repo_scoped_token',
    fakeFetch,
  );
  assert.deepEqual(data, { tag_name: 'v2.0.1' });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].auth, 'Bearer ghs_repo_scoped_token');
  assert.equal(calls[1].auth, null);
});

test('ciStatusFromRuns reports failing if any run on newest commit failed', () => {
  const runs = [
    {
      head_sha: 'abcdef123456',
      conclusion: 'success',
      run_started_at: '2026-12-10T10:00:00Z',
      html_url: 'https://example.com/ok',
    },
    {
      head_sha: 'abcdef123456',
      conclusion: 'failure',
      run_started_at: '2026-12-10T09:59:00Z',
      html_url: 'https://example.com/fail',
    },
    {
      head_sha: '999999999999',
      conclusion: 'success',
      run_started_at: '2026-12-09T10:00:00Z',
      html_url: 'https://example.com/old',
    },
  ];
  assert.deepEqual(ciStatusFromRuns(runs), {
    passing: false,
    sha: 'abcdef1',
    day: '2026-12-10',
    url: 'https://example.com/fail',
  });
});

test('resolveProjectStatus prioritizes CI failure over release tag', () => {
  const project = { name: 'jobhunt-agent', releaseTag: 'v2.0.0' };
  assert.deepEqual(
    resolveProjectStatus(project, { passing: false, sha: 'abc1234' }, 'v2.0.1'),
    { label: 'ci failing', state: 'fail' },
  );
  assert.deepEqual(
    resolveProjectStatus(project, { passing: true, sha: 'abc1234' }, 'v2.0.1'),
    { label: 'v2.0.1 released', state: 'ok' },
  );
});

test('parseRssPosts dedupes series and rejects unsafe URL schemes', () => {
  const xml = `
    <rss><channel>
      <item>
        <title>Series v2</title>
        <link>https://www.jaivalsaija.dev/blog/s-v2</link>
        <pubDate>Tue, 24 Nov 2026 00:00:00 GMT</pubDate>
        <category>Release</category>
        <category>my-series</category>
      </item>
      <item>
        <title>Series v1 (should be skipped)</title>
        <link>https://www.jaivalsaija.dev/blog/s-v1</link>
        <pubDate>Mon, 01 Nov 2026 00:00:00 GMT</pubDate>
        <category>Release</category>
        <category>my-series</category>
      </item>
      <item>
        <title>Bad link</title>
        <link>javascript:alert(1)</link>
        <pubDate>Mon, 01 Nov 2026 00:00:00 GMT</pubDate>
        <category>Post</category>
      </item>
      <item>
        <title>Standalone &amp; Clean</title>
        <link>https://www.jaivalsaija.dev/blog/clean</link>
        <pubDate>Sat, 07 Nov 2026 00:00:00 GMT</pubDate>
        <category>Post</category>
      </item>
    </channel></rss>
  `;
  const posts = parseRssPosts(xml, 4);
  assert.equal(posts.length, 2);
  assert.equal(posts[0].title, 'Series v2');
  assert.equal(posts[0].date, '2026-11-24');
  assert.equal(posts[0].kind, 'release');
  assert.equal(posts[1].title, 'Standalone & Clean');
});

test('computeLanguageBreakdown ignores markup and sums to 100%', () => {
  const repos = [
    {
      languages: {
        edges: [
          { size: 600, node: { name: 'TypeScript' } },
          { size: 250, node: { name: 'Python' } },
          { size: 150, node: { name: 'Rust' } },
          { size: 9999, node: { name: 'CSS' } },
        ],
      },
    },
  ];
  const breakdown = computeLanguageBreakdown(repos, 5);
  assert.deepEqual(breakdown, [
    { name: 'TypeScript', pct: 60 },
    { name: 'Python', pct: 25 },
    { name: 'Rust', pct: 15 },
  ]);
  assert.equal(
    breakdown.reduce((sum, item) => sum + item.pct, 0),
    100,
  );
});

test('SVG renderers produce well-formed SVGs for dark and light modes', () => {
  const liveProjects = PROJECTS.map((p) => ({
    ...p,
    ci: p.workflow ? { passing: true, sha: '1234567', day: '2026-12-15' } : undefined,
    status: resolveProjectStatus(
      p,
      p.workflow ? { passing: true, sha: '1234567', day: '2026-12-15' } : undefined,
    ),
  }));
  const telemetry = {
    totalContributions: 1830,
    totalCommits: 1300,
    totalPRs: 407,
    publicRepos: 34,
    weeklyCounts: [{ start: '12-01', count: 42 }],
    languages: [
      { name: 'TypeScript', pct: 60 },
      { name: 'Python', pct: 40 },
    ],
    ciSummary: '6 / 6',
    allCiPassing: true,
  };

  for (const mode of ['dark', 'light']) {
    const p = PALETTES[mode];
    for (const svg of [
      renderHeroSvg(p),
      renderPipelinesSvg(p, liveProjects),
      renderTelemetrySvg(p, telemetry),
    ]) {
      assert.ok(svg.startsWith('<svg '), 'starts with <svg');
      assert.ok(svg.trimEnd().endsWith('</svg>'), 'ends with </svg>');
      assert.ok(!svg.includes('undefined'), 'no undefined interpolated');
      assert.ok(!svg.includes('NaN'), 'no NaN interpolated');
      assert.ok(!svg.includes('<script'), 'no script tags inside SVG');
    }
  }
});

test('Generated README and all 6 SVG assets exist and match picture references', async () => {
  const readme = await readFile(resolve(ROOT, 'README.md'), 'utf8');
  for (const base of ['hero', 'pipelines', 'telemetry']) {
    for (const mode of ['dark', 'light']) {
      const rel = `./assets/${base}-${mode}.svg`;
      assert.ok(readme.includes(rel), `README.md references ${rel}`);
      const content = await readFile(
        resolve(ROOT, 'assets', `${base}-${mode}.svg`),
        'utf8',
      );
      assert.ok(content.startsWith('<svg '), `${rel} is an SVG`);
    }
  }
  const rendered = renderReadme({
    liveProjects: PROJECTS.map((p) => ({
      ...p,
      status: resolveProjectStatus(p, undefined),
    })),
    posts: [],
  });
  assert.ok(rendered.includes('jaivalsaija.dev'));
});
