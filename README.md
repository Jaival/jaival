<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg">
  <img alt="Jaival Saija — Push to main. Let the pipeline ship it." src="./assets/hero-dark.svg" width="100%">
</picture>

<p align="center">
  <a href="https://www.jaivalsaija.dev"><code>jaivalsaija.dev</code></a> &nbsp;·&nbsp;
  <a href="https://www.jaivalsaija.dev/cv.pdf"><code>cv.pdf</code></a> &nbsp;·&nbsp;
  <a href="https://www.jaivalsaija.dev/projects"><code>projects</code></a> &nbsp;·&nbsp;
  <a href="https://www.jaivalsaija.dev/blog"><code>blog</code></a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/jaivalsaija/"><code>linkedin</code></a> &nbsp;·&nbsp;
  <a href="mailto:saijajaival@gmail.com"><code>saijajaival@gmail.com</code></a>
</p>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/pipelines-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/pipelines-light.svg">
  <img alt="Repository CI and release pipelines" src="./assets/pipelines-dark.svg" width="100%">
</picture>

<br>

| Repository | What it does | CI |
| :--- | :--- | :--- |
| [**jobhunt-agent**](https://github.com/Jaival/jobhunt-agent) · [setup guide](https://www.jaivalsaija.dev/blog/jobhunt-agent-setup)<br><sub>Claude Code · MCP · Python</sub> | Daily job-search agent with untrusted-input guardrails and a Python builder that enforces CV/letter rules. | [![tests](https://github.com/Jaival/jobhunt-agent/actions/workflows/tests.yml/badge.svg)](https://github.com/Jaival/jobhunt-agent/actions/workflows/tests.yml) |
| [**mdgloss**](https://github.com/Jaival/mdgloss)<br><sub>Tauri 2 · Rust · React · TypeScript</sub> | Reader-first markdown app: highlight, comment, and bookmark without modifying the underlying files. | [![CI](https://github.com/Jaival/mdgloss/actions/workflows/ci.yml/badge.svg)](https://github.com/Jaival/mdgloss/actions/workflows/ci.yml) |
| [**react-rough-notation**](https://github.com/Jaival/react-rough-notation) · [npm](https://www.npmjs.com/package/@jaivalsaija/react-rough-notation)<br><sub>React · TypeScript · GitHub Actions · OIDC</sub> | Maintained React wrapper for Rough Notation. Published to npm via OIDC trusted publishing — zero stored tokens. | [![CI](https://github.com/Jaival/react-rough-notation/actions/workflows/ci.yml/badge.svg)](https://github.com/Jaival/react-rough-notation/actions/workflows/ci.yml) |
| [**jaivalsaija.dev**](https://github.com/Jaival/jaivalsaija) · [how it ships](https://www.jaivalsaija.dev/site)<br><sub>Next.js 16 · TypeScript · MDX · Vercel</sub> | Portfolio and database-free MDX blog. Four WCAG-tested colour families, light and dark, shipped on git push. | [![CI](https://github.com/Jaival/jaivalsaija/actions/workflows/ci.yml/badge.svg)](https://github.com/Jaival/jaivalsaija/actions/workflows/ci.yml) |
| [**NextGleis**](https://github.com/Jaival/NextGleis)<br><sub>Expo · React Native · TypeScript · Vercel</sub> | Android departure board for German transit with a serverless proxy turning DB XML into JSON. | [![CI](https://github.com/Jaival/NextGleis/actions/workflows/ci.yml/badge.svg)](https://github.com/Jaival/NextGleis/actions/workflows/ci.yml) |
| [**payably**](https://github.com/Jaival/payably) · [live site](https://invoicely-roan.vercel.app)<br><sub>Next.js · Postgres (Neon) · Drizzle · Docker</sub> | Invoicing SaaS for freelancers (formerly Invoicely) with multi-stage Docker, schema checks, and Playwright e2e. | [![CI](https://github.com/Jaival/payably/actions/workflows/ci.yml/badge.svg)](https://github.com/Jaival/payably/actions/workflows/ci.yml) |
| [**kubernetes-learning-lab**](https://github.com/Jaival/kubernetes-learning-lab)<br><sub>kind · kubectl · Helm · Prometheus · Argo CD</sub> | Fourteen hands-on modules on a local three-node kind cluster, from Pods and Gateway API to GitOps. | `planned` |

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/telemetry-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/telemetry-light.svg">
  <img alt="GitHub contribution telemetry and language breakdown" src="./assets/telemetry-dark.svg" width="100%">
</picture>

---

### `$ git log --reverse story.md`

| Commit | Where | Note |
| :--- | :--- | :--- |
| `2017–2021` | **Ganpat University** | B.Tech CSE (Cloud-Based Applications), CGPA 8.67 (top 10%). Handled infra, CI/CD, and DBs on final-year projects. |
| `2021–2022` | **Maven Infosoft** | Junior DevOps Engineer running AWS (7 EC2 servers across Dev/Stage/Prod). Resolved 50+ incidents in 6 months, cut RDS storage cost ~90% (io1 → gp2 → Aurora Serverless), cut onboarding 30% with runbooks. |
| `2023–now` | **RPTU Kaiserslautern** | M.Sc. Computer Science (Distributed Systems & Network Security, expected 09/2027). |
| `HEAD → main` | **Now** | Shipping projects with automated CI, guarded LLM workflows, and a 14-module Kubernetes lab on a local kind cluster. |

---

### `$ git log --oneline -4 blog/`

| Date | Kind | Entry |
| :--- | :--- | :--- |
| `2026-12-30` | `post` | [A false alarm in jobhunt-agent, and the three security bugs behind it](https://www.jaivalsaija.dev/blog/jobhunt-agent-security-hardening) |
| `2026-11-07` | `post` | [Dockerizing Invoicely: a 3.74 GB image down to 453 MB](https://www.jaivalsaija.dev/blog/dockerizing-invoicely) |
| `2026-10-26` | `post` | [Publishing to npm with no token: trusted publishing over OIDC](https://www.jaivalsaija.dev/blog/npm-trusted-publishing) |
| `2026-10-22` | `post` | [Setting up jobhunt-agent, my daily job-search routine](https://www.jaivalsaija.dev/blog/jobhunt-agent-setup) |

<sub>More writing on <a href="https://www.jaivalsaija.dev/blog">jaivalsaija.dev/blog</a> · <a href="https://www.jaivalsaija.dev/blog/rss.xml">RSS</a></sub>

---

### `$ cat stack.env`

| Area | Tools |
| :--- | :--- |
| **Cloud** | AWS (EC2, S3, IAM, VPC, CloudWatch) · Firebase · Vercel |
| **CI/CD & IaC** | GitHub Actions (OIDC, CodeQL, release automation) · Git · Terraform (basics) |
| **Containers & K8s** | Docker (multi-stage, Compose) · kind, kubectl *(learning: Helm, Prometheus, Grafana, Argo CD)* |
| **Linux & Scripting** | Linux administration · Bash · Python · cron |
| **Network & Security** | VPC segmentation · least-privilege IAM · subnetting · routing |
| **Code & Data** | TypeScript · Python · Node.js · React / Next.js · Rust (Tauri) · PostgreSQL · MySQL |
| **Certifications** | AWS Cloud Quest: Generative AI Practitioner · AWS Academy Cloud Foundations · GCP Fundamentals · Cisco CCNA (Intro) |

---

<sub><code>~/.build</code> · auto-synced via GitHub Actions · theme mirrors <a href="https://www.jaivalsaija.dev">jaivalsaija.dev</a> (Ice light &amp; dark) · <a href="https://www.jaivalsaija.dev/cv">full CV</a></sub>
