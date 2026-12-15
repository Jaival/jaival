// Static profile data, kept aligned with jaivalsaija.dev (utils/data.ts & utils/cv.ts).
// Live CI runs, GitHub contribution telemetry, and recent blog posts are fetched at build time.

export const USER = 'Jaival';
export const SITE_URL = 'https://www.jaivalsaija.dev';
export const RSS_URL = `${SITE_URL}/blog/rss.xml`;

// Ice colour family from jaivalsaija.dev (app/globals.css [data-family='ice']).
export const PALETTES = {
  dark: {
    name: 'dark',
    bg: '#0b0d10',
    surface: '#13161b',
    border: '#1e232b',
    fg: '#e8edf3',
    muted: '#aab3bf',
    subtle: '#7d8896',
    primary: '#7db4ff',
    primarySoft: '#13233a',
    success: '#7fc08a',
    fail: '#f2867a',
    barTrack: '#181c23',
    langPalette: ['#7db4ff', '#5386c7', '#7fc08a', '#b9c6d6', '#6e7a8a'],
  },
  light: {
    name: 'light',
    bg: '#f6f8fb',
    surface: '#edf1f6',
    border: '#dce2ea',
    fg: '#0f141a',
    muted: '#4a5462',
    subtle: '#5c6675',
    primary: '#1f5fb8',
    primarySoft: '#e4eefb',
    success: '#2a7448',
    fail: '#b42318',
    barTrack: '#e6ebf2',
    langPalette: ['#1f5fb8', '#4f7ec2', '#2a7448', '#687991', '#95a3b5'],
  },
};

export const HERO = {
  promptUser: 'jaival',
  promptHost: 'github',
  promptPath: '~/Jaival',
  kicker: '~/JAIVAL · OPEN TO WORK · WORKING STUDENT OR JUNIOR · GERMANY',
  headline: ['Push to main.', 'Let the pipeline ship it.'],
  deckLines: [
    'Jaival Saija — DevOps engineer doing my M.Sc. in CS',
    'at RPTU Kaiserslautern. AWS in production, GitHub',
    'Actions on every repo, and a local kind lab on the side.',
  ],
  statusFacts: [
    ['Role', 'Working student / junior · DevOps'],
    ['Hours', '20 h/wk semester · 40 h/wk breaks'],
    ['Permit', '§16b AufenthG · valid to 07/2028'],
    ['Start', 'Immediately · anywhere in Germany'],
  ],
};

// Projects tracked in the visual pipeline board and repo table.
// Workflow files must match real files in each repo's .github/workflows/.
export const PROJECTS = [
  {
    name: 'jobhunt-agent',
    repo: 'Jaival/jobhunt-agent',
    kind: 'agent',
    stack: ['Claude Code', 'MCP', 'Python'],
    summary:
      'Daily job-search agent with untrusted-input guardrails and a Python builder that enforces CV/letter rules.',
    link: { label: 'setup guide', url: `${SITE_URL}/blog/jobhunt-agent-setup` },
    workflow: { file: 'tests.yml', label: 'tests' },
    trackLatestRelease: true,
    releaseTag: 'v2.0.0',
    pipeline: {
      stages: [
        { name: 'pytest · e2e' },
        { name: 'daily scheduled run', on: 'local' },
      ],
    },
  },
  {
    name: 'mdgloss',
    repo: 'Jaival/mdgloss',
    kind: 'desktop',
    stack: ['Tauri 2', 'Rust', 'React', 'TypeScript'],
    summary:
      'Reader-first markdown app: highlight, comment, and bookmark without modifying the underlying files.',
    workflow: { file: 'ci.yml', label: 'CI' },
    pipeline: {
      stages: [
        { name: 'lint · types · tests' },
        { name: 'fmt · clippy' },
        { name: 'macOS & Win draft', on: 'tag' },
      ],
    },
  },
  {
    name: 'react-rough-notation',
    repo: 'Jaival/react-rough-notation',
    kind: 'npm',
    stack: ['React', 'TypeScript', 'GitHub Actions', 'OIDC'],
    summary:
      'Maintained React wrapper for Rough Notation. Published to npm via OIDC trusted publishing — zero stored tokens.',
    link: {
      label: 'npm',
      url: 'https://www.npmjs.com/package/@jaivalsaija/react-rough-notation',
    },
    workflow: { file: 'ci.yml', label: 'CI' },
    pipeline: {
      stages: [
        { name: 'tests · CodeQL' },
        { name: 'npm OIDC provenance', on: 'bump' },
        { name: 'git tag' },
      ],
    },
  },
  {
    name: 'jaivalsaija.dev',
    repo: 'Jaival/jaivalsaija',
    kind: 'web',
    stack: ['Next.js 16', 'TypeScript', 'MDX', 'Vercel'],
    summary:
      'Portfolio and database-free MDX blog. Four WCAG-tested colour families, light and dark, shipped on git push.',
    link: { label: 'how it ships', url: `${SITE_URL}/site` },
    workflow: { file: 'ci.yml', label: 'CI' },
    pipeline: {
      stages: [
        { name: 'types · lint · tests' },
        { name: 'CodeQL · LHCI' },
        { name: 'Vercel prod', on: 'merge' },
      ],
    },
  },
  {
    name: 'NextGleis',
    repo: 'Jaival/NextGleis',
    kind: 'android',
    stack: ['Expo', 'React Native', 'TypeScript', 'Vercel'],
    summary:
      'Android departure board for German transit with a serverless proxy turning DB XML into JSON.',
    workflow: { file: 'ci.yml', label: 'CI' },
    pipeline: {
      stages: [
        { name: 'types · tests · audit' },
        { name: 'proxy smoke', on: 'merge' },
        { name: 'EAS APK', on: 'tag' },
      ],
    },
  },
  {
    name: 'payably',
    repo: 'Jaival/payably',
    kind: 'web',
    stack: ['Next.js', 'Postgres (Neon)', 'Drizzle', 'Docker'],
    summary:
      'Invoicing SaaS for freelancers (formerly Invoicely) with multi-stage Docker, schema checks, and Playwright e2e.',
    link: { label: 'live site', url: 'https://invoicely-roan.vercel.app' },
    workflow: { file: 'ci.yml', label: 'CI' },
    pipeline: {
      stages: [
        { name: 'lint · unit · db' },
        { name: 'Playwright e2e' },
        { name: 'Neon + Vercel', on: 'build' },
      ],
    },
  },
  {
    name: 'kubernetes-learning-lab',
    repo: 'Jaival/kubernetes-learning-lab',
    kind: 'course',
    stack: ['kind', 'kubectl', 'Helm', 'Prometheus', 'Argo CD'],
    summary:
      'Fourteen hands-on modules on a local three-node kind cluster, from Pods and Gateway API to GitOps.',
    fallbackStatus: { label: 'in progress', state: 'wip' },
    pipeline: {
      planned: true,
      stages: [{ name: 'GitHub Actions' }, { name: 'Argo CD · capstone' }],
    },
  },
];

// Fallback posts used only if jaivalsaija.dev/blog/rss.xml cannot be reached.
export const FALLBACK_POSTS = [
  {
    date: '2026-11-24',
    kind: 'release',
    title: 'jobhunt-agent v2.0.0: ATS keywords, and daily runs that carry less',
    link: `${SITE_URL}/blog/jobhunt-agent-v2-0-0`,
  },
  {
    date: '2026-11-07',
    kind: 'post',
    title: 'Dockerizing Invoicely: a 3.74 GB image down to 453 MB',
    link: `${SITE_URL}/blog/dockerizing-invoicely`,
  },
  {
    date: '2026-10-26',
    kind: 'post',
    title: 'Publishing to npm with no token: trusted publishing over OIDC',
    link: `${SITE_URL}/blog/npm-trusted-publishing`,
  },
  {
    date: '2026-10-22',
    kind: 'post',
    title: 'Building this blog without a database',
    link: `${SITE_URL}/blog/building-this-blog`,
  },
];

export const STORY = [
  {
    ref: '2017–2021',
    where: 'Ganpat University',
    summary:
      'B.Tech CSE (Cloud-Based Applications), CGPA 8.67 (top 10%). Handled infra, CI/CD, and DBs on final-year projects.',
  },
  {
    ref: '2021–2022',
    where: 'Maven Infosoft',
    summary:
      'Junior DevOps Engineer running AWS (7 EC2 servers across Dev/Stage/Prod). Resolved 50+ incidents in 6 months, cut RDS storage cost ~90% (io1 → gp2 → Aurora Serverless), cut onboarding 30% with runbooks.',
  },
  {
    ref: '2023–now',
    where: 'RPTU Kaiserslautern',
    summary:
      'M.Sc. Computer Science (Distributed Systems & Network Security, expected 09/2027).',
  },
  {
    ref: 'HEAD → main',
    where: 'Now',
    summary:
      'Shipping projects with automated CI, guarded LLM workflows, and a 14-module Kubernetes lab on a local kind cluster.',
  },
];

export const STACK = [
  ['Cloud', 'AWS (EC2, S3, IAM, VPC, CloudWatch) · Firebase · Vercel'],
  ['CI/CD & IaC', 'GitHub Actions (OIDC, CodeQL, release automation) · Git · Terraform (basics)'],
  ['Containers & K8s', 'Docker (multi-stage, Compose) · kind, kubectl *(learning: Helm, Prometheus, Grafana, Argo CD)*'],
  ['Linux & Scripting', 'Linux administration · Bash · Python · cron'],
  ['Network & Security', 'VPC segmentation · least-privilege IAM · subnetting · routing'],
  ['Code & Data', 'TypeScript · Python · Node.js · React / Next.js · Rust (Tauri) · PostgreSQL · MySQL'],
  ['Certifications', 'AWS Cloud Quest: Generative AI Practitioner · AWS Academy Cloud Foundations · GCP Fundamentals · Cisco CCNA (Intro)'],
];
