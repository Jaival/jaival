// Zero-dependency SVG builders for the dual-theme (dark/light) Ice Editorial README assets.
// All text is XML-escaped and uses deterministic sizing so chips and columns never overlap.

import { HERO } from './data.mjs';

const SANS =
  "ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO =
  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace";

export function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(Math.round(Number(n) || 0));
}

// Monospace text width estimator tuned for SF Mono / Consolas / Menlo (~0.58em).
function monoWidth(text, fontSize = 11.5) {
  return Math.ceil(String(text).length * fontSize * 0.58);
}

/**
 * Hero card: terminal prompt chrome + Editorial two-line headline + cat status facts rail.
 */
export function renderHeroSvg(p) {
  const W = 860;
  const H = 352;

  // Compute cursor x safely past `jaival@github:~/Jaival$` across macOS/Win/Linux mono fonts
  const promptText = `${HERO.promptUser}@${HERO.promptHost}:${HERO.promptPath}$`;
  const cursorX = 28 + Math.round(promptText.length * 13.5 * 0.62) + 6;

  const deckSvg = HERO.deckLines
    .map(
      (line, i) =>
        `<text x="28" y="${220 + i * 22}" font-family="${SANS}" font-size="14" fill="${p.muted}">${escapeXml(line)}</text>`,
    )
    .join('\n  ');

  const factsSvg = HERO.statusFacts
    .map(([label, value], i) => {
      const y = 240 + i * 23;
      return [
        `<text x="518" y="${y}" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${p.fg}">${escapeXml(label.toLowerCase())}</text>`,
        `<text x="578" y="${y}" font-family="${MONO}" font-size="11.5" fill="${p.muted}">${escapeXml(value)}</text>`,
      ].join('\n  ');
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Jaival Saija — Push to main. Let the pipeline ship it.</title>
  <desc id="hero-desc">DevOps engineer and M.Sc. Computer Science student at RPTU Kaiserslautern. Open to working student or junior DevOps and cloud roles in Germany.</desc>
  <style>
    @keyframes blink { 50% { opacity: 0; } }
    .cursor { animation: blink 1.1s steps(1) infinite; }
    @media (prefers-reduced-motion: reduce) { .cursor { animation: none; } }
  </style>

  <!-- Frame -->
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" fill="${p.bg}" stroke="${p.border}" />

  <!-- Terminal top bar -->
  <line x1="1" y1="46" x2="${W - 1}" y2="46" stroke="${p.border}" />
  <text x="28" y="28" font-family="${MONO}" font-size="13.5">
    <tspan font-weight="700" fill="${p.primary}">${escapeXml(HERO.promptUser)}</tspan><tspan fill="${p.muted}">@</tspan><tspan font-weight="700" fill="${p.primary}">${escapeXml(HERO.promptHost)}</tspan><tspan fill="${p.muted}">:</tspan><tspan fill="${p.fg}">${escapeXml(HERO.promptPath)}</tspan><tspan fill="${p.muted}">$</tspan>
  </text>
  <rect class="cursor" x="${cursorX}" y="16" width="8" height="15" rx="1" fill="${p.primary}" />

  <circle cx="696" cy="24" r="3.5" fill="${p.success}" />
  <text x="708" y="28" font-family="${MONO}" font-size="12" fill="${p.muted}">open to work · DE</text>

  <!-- Editorial kicker & two-line headline -->
  <text x="28" y="79" font-family="${MONO}" font-size="11.5" letter-spacing="1.3" fill="${p.muted}">${escapeXml(HERO.kicker)}</text>

  <text x="28" y="127" font-family="${SANS}" font-size="40" font-weight="700" letter-spacing="-1.2" fill="${p.fg}">${escapeXml(HERO.headline[0])}</text>
  <text x="28" y="173" font-family="${SANS}" font-size="40" font-weight="700" letter-spacing="-1.2" fill="${p.primary}">${escapeXml(HERO.headline[1])}</text>

  <!-- Left column: deck + site anchor -->
  ${deckSvg}
  <line x1="28" y1="296" x2="472" y2="296" stroke="${p.border}" />
  <text x="28" y="318" font-family="${MONO}" font-size="11.5" fill="${p.subtle}">
    <tspan fill="${p.primary}">$</tspan> echo &quot;jaivalsaija.dev · Kaiserslautern, Germany&quot;
  </text>

  <!-- Right column: cat status -->
  <line x1="502" y1="202" x2="502" y2="324" stroke="${p.border}" />
  <text x="518" y="216" font-family="${MONO}" font-size="12" fill="${p.muted}">
    <tspan fill="${p.primary}">$</tspan> cat status
  </text>
  ${factsSvg}
</svg>
`;
}

/**
 * Pipeline board: numbered ruled rows showing how each tracked repo builds, tests and ships,
 * matching the PipelineStrip aesthetic from jaivalsaija.dev/projects.
 */
export function renderPipelinesSvg(p, liveProjects) {
  const W = 860;
  const headerH = 48;
  const rowH = 70;
  const padBottom = 10;
  const H = headerH + liveProjects.length * rowH + padBottom;

  const ciTracked = liveProjects.filter((item) => item.ci);
  const ciPassing = ciTracked.filter((item) => item.ci.passing).length;
  const summaryColor =
    ciTracked.length === 0
      ? p.muted
      : ciPassing === ciTracked.length
        ? p.success
        : p.fail;
  const summaryMark =
    ciTracked.length === 0 ? '○' : ciPassing === ciTracked.length ? '✓' : '✗';
  const summaryText =
    ciTracked.length > 0
      ? `${summaryMark} ${ciPassing} / ${ciTracked.length} ci passing on main`
      : '○ ci synced via github actions';

  const rowsSvg = liveProjects
    .map((item, idx) => {
      const top = headerH + idx * rowH;
      const num = String(idx + 1).padStart(2, '0');
      const { name, kind, pipeline } = item;

      // Right-aligned live status text
      const status = item.status;
      const statusMark =
        status.state === 'ok' ? '✓' : status.state === 'fail' ? '✗' : '○';
      const statusColor =
        status.state === 'ok'
          ? p.success
          : status.state === 'fail'
            ? p.fail
            : p.muted;
      const shaSuffix = item.ci?.sha ? ` · ${item.ci.sha}` : '';

      // Horizontal pipeline strip chips
      let cursor = 56;
      const chipY = top + 36;
      const chipH = 22;
      const parts = [];

      pipeline.stages.forEach((stage, sIdx) => {
        if (sIdx > 0) {
          const arrowText = stage.on ? `→ ${stage.on} →` : '→';
          const aw = monoWidth(arrowText, 11) + 14;
          parts.push(
            `<text x="${Math.round(cursor + aw / 2)}" y="${chipY + 15}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${p.subtle}">${escapeXml(arrowText)}</text>`,
          );
          cursor += aw;
        }

        const isShipped = !pipeline.planned && sIdx === pipeline.stages.length - 1;
        const label = stage.name;
        const chipW = monoWidth(label, 11) + 18;

        const fill = pipeline.planned
          ? 'none'
          : isShipped
            ? p.primarySoft
            : p.surface;
        const stroke = isShipped ? p.primary : p.border;
        const textFill = pipeline.planned
          ? p.muted
          : isShipped
            ? p.primary
            : p.fg;
        const dashAttr = pipeline.planned ? ' stroke-dasharray="4 3"' : '';

        parts.push(
          `<rect x="${cursor}" y="${chipY}" width="${chipW}" height="${chipH}" rx="4" fill="${fill}" stroke="${stroke}"${dashAttr} />`,
        );
        parts.push(
          `<text x="${Math.round(cursor + chipW / 2)}" y="${chipY + 15}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${textFill}">${escapeXml(label)}</text>`,
        );
        cursor += chipW + 2;
      });

      if (pipeline.planned) {
        parts.push(
          `<text x="${cursor + 8}" y="${chipY + 15}" font-family="${MONO}" font-size="11" fill="${p.subtle}">planned</text>`,
        );
      }

      return `  <!-- Row ${num}: ${escapeXml(name)} -->
  <line x1="1" y1="${top}" x2="${W - 1}" y2="${top}" stroke="${p.border}" />
  <text x="28" y="${top + 24}" font-family="${MONO}" font-size="12" font-weight="600" fill="${p.primary}">${num}</text>
  <text x="56" y="${top + 24}"><tspan font-family="${SANS}" font-size="14.5" font-weight="600" fill="${p.fg}">${escapeXml(name)}</tspan><tspan font-family="${MONO}" font-size="11.5" fill="${p.muted}">  ·  ${escapeXml(kind)}</tspan></text>
  <text x="${W - 28}" y="${top + 24}" text-anchor="end" font-family="${MONO}" font-size="12">
    <tspan fill="${statusColor}">${statusMark} ${escapeXml(status.label)}</tspan><tspan fill="${p.subtle}">${escapeXml(shaSuffix)}</tspan>
  </text>
  ${parts.join('\n  ')}`;
    })
    .join('\n\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="pipe-title pipe-desc">
  <title id="pipe-title">Jaival Saija — Repository CI and release pipelines</title>
  <desc id="pipe-desc">Build, test, and release pipeline stages across seven GitHub repositories with live CI status.</desc>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" fill="${p.bg}" stroke="${p.border}" />

  <!-- Top bar -->
  <text x="28" y="30" font-family="${MONO}" font-size="12.5" fill="${p.muted}">
    <tspan fill="${p.primary}">$</tspan> gh run list --pipelines
  </text>
  <text x="${W - 28}" y="30" text-anchor="end" font-family="${MONO}" font-size="12" fill="${summaryColor}">${escapeXml(summaryText)}</text>

${rowsSvg}
</svg>
`;
}

/**
 * Telemetry card: flat Ice terminal metrics + 16-week contribution cadence + language breakdown.
 */
export function renderTelemetrySvg(p, telemetry) {
  const W = 860;
  const H = 256;

  const kpis = [
    {
      value: formatNumber(telemetry.totalContributions),
      label: 'CONTRIBUTIONS (12M)',
      color: p.fg,
    },
    {
      value: formatNumber(telemetry.totalCommits),
      label: 'COMMITS (12M)',
      color: p.fg,
    },
    {
      value: formatNumber(telemetry.totalPRs),
      label: 'PULL REQUESTS',
      color: p.fg,
    },
    {
      value: telemetry.ciSummary,
      label: 'TRACKED CI ON MAIN',
      color: telemetry.allCiPassing ? p.success : p.primary,
    },
  ];

  const colW = (W - 56) / 4;
  const kpiSvg = kpis
    .map((kpi, i) => {
      const x = 28 + i * colW;
      const divider =
        i > 0
          ? `<line x1="${Math.round(x - 14)}" y1="60" x2="${Math.round(x - 14)}" y2="112" stroke="${p.border}" />`
          : '';
      return `${divider}
  <text x="${Math.round(x)}" y="88" font-family="${SANS}" font-size="27" font-weight="700" letter-spacing="-0.6" fill="${kpi.color}">${escapeXml(kpi.value)}</text>
  <text x="${Math.round(x)}" y="109" font-family="${MONO}" font-size="10.5" letter-spacing="0.8" fill="${p.muted}">${escapeXml(kpi.label)}</text>`;
    })
    .join('\n');

  // 16-week commit cadence bar chart (left panel: x=28..476)
  const weeks = telemetry.weeklyCounts.slice(-16);
  const maxWeek = Math.max(1, ...weeks.map((w) => w.count));
  const chartX = 28;
  const chartBottom = 228;
  const chartMaxH = 52;
  const barGap = 6;
  const barW = Math.floor((446 - barGap * (weeks.length - 1)) / weeks.length);

  const barsSvg = weeks
    .map((week, i) => {
      const bx = chartX + i * (barW + barGap);
      const ratio = week.count / maxWeek;
      const bh = week.count > 0 ? Math.max(4, Math.round(ratio * chartMaxH)) : 2;
      const by = chartBottom - bh;
      const fill =
        week.count === 0
          ? p.barTrack
          : ratio >= 0.65
            ? p.primary
            : ratio >= 0.25
              ? p.langPalette[1]
              : p.subtle;
      return `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="2" fill="${fill}" />`;
    })
    .join('\n  ');

  const firstWeekLabel = weeks[0]?.start ?? '';
  const lastWeekLabel = weeks[weeks.length - 1]?.start ?? '';

  // Language bar + 2-column legend (right panel: x=518..832)
  const langs = telemetry.languages.slice(0, 5);
  const langBarX = 518;
  const langBarW = 314;
  const segGap = 2;
  const usableBarW = Math.max(0, langBarW - Math.max(0, langs.length - 1) * segGap);
  const totalPct = Math.max(
    1,
    langs.reduce((sum, l) => sum + l.pct, 0),
  );
  let lx = langBarX;
  const langSegments = langs
    .map((lang, i) => {
      const remaining = langBarX + langBarW - lx;
      const segW =
        i === langs.length - 1
          ? Math.max(4, remaining)
          : Math.max(6, Math.min(remaining - 4, Math.round((lang.pct / totalPct) * usableBarW)));
      const color = p.langPalette[i % p.langPalette.length];
      const rx = i === 0 || i === langs.length - 1 ? 2 : 0;
      const seg = `<rect x="${lx}" y="170" width="${segW}" height="8" rx="${rx}" fill="${color}" />`;
      lx += segW + segGap;
      return seg;
    })
    .join('\n  ');

  const langLegend = langs
    .map((lang, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ex = 518 + col * 166;
      const ey = 200 + row * 19;
      const color = p.langPalette[i % p.langPalette.length];
      return `<rect x="${ex}" y="${ey - 8}" width="8" height="8" rx="2" fill="${color}" />
  <text x="${ex + 14}" y="${ey}" font-family="${MONO}" font-size="11.5" fill="${p.fg}">${escapeXml(lang.name)}</text>
  <text x="${ex + 148}" y="${ey}" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${p.muted}">${lang.pct}%</text>`;
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tel-title tel-desc">
  <title id="tel-title">Jaival Saija — GitHub activity telemetry</title>
  <desc id="tel-desc">${escapeXml(formatNumber(telemetry.totalContributions))} contributions in the last 12 months across ${escapeXml(telemetry.publicRepos)} public repositories.</desc>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" fill="${p.bg}" stroke="${p.border}" />

  <!-- Top bar -->
  <line x1="1" y1="46" x2="${W - 1}" y2="46" stroke="${p.border}" />
  <text x="28" y="29" font-family="${MONO}" font-size="12.5" fill="${p.muted}">
    <tspan fill="${p.primary}">$</tspan> gh api /users/Jaival --telemetry
  </text>
  <text x="${W - 28}" y="29" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${p.subtle}">12-month window · ${escapeXml(telemetry.publicRepos)} public repos</text>

  <!-- 4 KPI columns -->
  ${kpiSvg}

  <!-- Lower split -->
  <line x1="1" y1="128" x2="${W - 1}" y2="128" stroke="${p.border}" />
  <line x1="498" y1="128" x2="498" y2="${H - 1}" stroke="${p.border}" />

  <!-- Left: 16-week cadence -->
  <text x="28" y="152" font-family="${MONO}" font-size="11.5" fill="${p.muted}">
    <tspan fill="${p.primary}">$</tspan> git log --since=&quot;16w&quot; --weekly
  </text>
  <text x="474" y="152" text-anchor="end" font-family="${MONO}" font-size="11" fill="${p.subtle}">peak ${formatNumber(maxWeek)}/wk</text>

  <line x1="28" y1="${chartBottom + 1}" x2="474" y2="${chartBottom + 1}" stroke="${p.border}" />
  ${barsSvg}
  <text x="28" y="244" font-family="${MONO}" font-size="10.5" fill="${p.subtle}">${escapeXml(firstWeekLabel)}</text>
  <text x="474" y="244" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="${p.subtle}">${escapeXml(lastWeekLabel)}</text>

  <!-- Right: Languages -->
  <text x="518" y="152" font-family="${MONO}" font-size="11.5" fill="${p.muted}">
    <tspan fill="${p.primary}">$</tspan> ls --languages
  </text>
  <text x="832" y="152" text-anchor="end" font-family="${MONO}" font-size="11" fill="${p.subtle}">by source repos</text>

  ${langSegments}
  ${langLegend}
</svg>
`;
}
