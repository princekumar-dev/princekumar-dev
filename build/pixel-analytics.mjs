/* Pixel-art GitHub Analytics card — flagship dual-theme (dark + light)
 * telemetry card with a colored pixel chart badge, terracotta corner brackets,
 * colored stat panels with pixel numerals, heat-colored segmented bar chart,
 * and brand-colored segmented language meters.
 *
 *   node build/pixel-analytics.mjs
 */
import { ANALYTICS, VIEWS_FALLBACK } from "./copy.mjs";
import {
  cardChrome,
  cardStyle,
  digitRects,
  dualWrite,
  ensureGrid,
  esc,
  eyebrow,
  framePath,
  gridRects,
  panelBox,
  pixelRule,
  spliceREADME,
} from "./pixel-kit.mjs";

const W = 640;
const H = 352;
const L = 24;
const R = W - 24;
const USABLE = R - L;
const GAP = 14;

const BAND1_Y = 114;
const BAND1_H = 96;
const BAND2_Y = 224;
const BAND2_H = 104;

const STAT_COLORS = ["#CC785C", "#8E8B82", "#8E8B82", "#8E8B82"];

function sprite(rows, pal, x0, y0, cell = 2) {
  const out = [];
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === "." || !pal[ch]) return;
      out.push(`<rect x="${x0 + c * cell}" y="${y0 + r * cell}" width="${cell}" height="${cell}" fill="${pal[ch]}"/>`);
    });
  });
  return out.join("");
}

/* 16x16 colored pixel telemetry / bar-chart badge for top-left */
function analyticsBadge(x, y, t) {
  const rows = [
    "................",
    ".GGGGGGGGGGGGGG.",
    ".GCCCCCCCCCCCCG.",
    ".GC..........CG.",
    ".GC.......YY.CG.",
    ".GC.......YY.CG.",
    ".GC....GG.YY.CG.",
    ".GC....GG.YY.CG.",
    ".GC.BB.GG.RR.CG.",
    ".GC.BB.GG.RR.CG.",
    ".GC.BB.GG.RR.CG.",
    ".GC.RRRRRRRR.CG.",
    ".GCCCCCCCCCCCCG.",
    ".GGGGGGGGGGGGGG.",
    "................",
    "................",
  ];
  const pal = {
    G: t.key === "dark" ? "#3A352E" : "#2B2823",
    C: "#16181D",
    B: "#8E8B82",
    R: "#CC785C",
    Y: "#E5A183",
  };
  return (
    `<path d="${framePath(x, y, 52, 52, 1, 2)}" fill="${t.panelEdge}"/>` +
    `<path d="${framePath(x + 1, y + 1, 50, 50, 1, 2)}" fill="${t.panel}"/>` +
    sprite(rows, pal, x + 2, y + 2, 3)
  );
}

async function viewCount() {
  try {
    const res = await fetch("https://komarev.com/ghpvc/?username=princekumar-dev", {
      headers: { "User-Agent": "readme-build" },
    });
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    const n = [...text.matchAll(/>([\d][\d,]*)</g)].map((m) => m[1]);
    if (!n.length) throw new Error("no count in response");
    console.log(`  profile views: ${n[0]} (live)`);
    return n[0];
  } catch (e) {
    console.log(`  profile views: ${VIEWS_FALLBACK} (komarev unreachable — ${e.message})`);
    return VIEWS_FALLBACK;
  }
}

const views = await viewCount();
const stats = [
  ...ANALYTICS.stats,
  { label: "PROFILE VIEWS", value: views, sub: "counted by komarev" },
];

function buildCard(t) {
  const g = ensureGrid();
  const parts = [];

  /* Header: pixel telemetry badge + pixel title + kicker + pixel chip */
  parts.push(
    analyticsBadge(L, 22, t),
    gridRects(g.texts.analytics, L + 64, 24, 2.5, t.ink, { delay: (c, r) => (c + r) * 0.005 }),
    `<rect x="${L + 64}" y="70" width="7" height="7" fill="${t.accent}">` +
      `<animate attributeName="opacity" values="1;.4;1" dur="2.8s" repeatCount="indefinite"/></rect>`,
    `<text class="k" x="${L + 78}" y="77" font-size="9.5" letter-spacing="1.1" fill="${t.accentText}">${esc(ANALYTICS.kicker)}</text>`,
  );

  const cw = Math.round(ANALYTICS.count.length * 6.5 + 30);
  parts.push(
    `<path d="${framePath(R - cw, 24, cw, 24, 1, 2)}" fill="${t.panelEdge}"/>`,
    `<path d="${framePath(R - cw + 1, 25, cw - 2, 22, 1, 2)}" fill="${t.panel}"/>`,
    `<rect x="${R - cw + 9}" y="33" width="6" height="6" fill="${t.accent}"/>`,
    `<text class="k" x="${R - cw + 20 + (cw - 24) / 2}" y="39.5" text-anchor="middle" font-size="9.5" letter-spacing="0.8" fill="${t.ink}">${esc(ANALYTICS.count)}</text>`,
    `<text class="k" x="${R}" y="77" text-anchor="end" font-size="8.5" letter-spacing="0.9" fill="${t.muted}">AS OF ${esc(ANALYTICS.asOf)}</text>`,
  );

  parts.push(pixelRule(t, L, 94, USABLE));

  /* Band 1: 4 colored stat panels with pixel numerals */
  const usable = USABLE - GAP * (stats.length - 1);
  const base = Math.floor(usable / stats.length);
  let x = L;
  stats.forEach((s, i) => {
    const pw = base + (i === stats.length - 1 ? usable - base * stats.length : 0);
    const col = STAT_COLORS[i % STAT_COLORS.length];
    parts.push(
      panelBox(t, x, BAND1_Y, pw, BAND1_H),
      `<rect x="${x + 8}" y="${BAND1_Y + 2}" width="${pw - 16}" height="3" fill="${col}" opacity="0.9"/>`,
      ...(i === 0
        ? [
            `<rect x="${x + 12}" y="${BAND1_Y + 16}" width="7" height="7" fill="${t.accent}">` +
              `<animate attributeName="opacity" values="1;0.2;1" dur="1.8s" repeatCount="indefinite"/></rect>` +
              `<text class="k" x="${x + 26}" y="${BAND1_Y + 23}" font-size="9.5" letter-spacing="1.15" fill="${t.muted}">${esc(s.label)}</text>`,
          ]
        : [eyebrow(t, x + 12, BAND1_Y + 23, s.label, col)]),
    );
    const num = digitRects(g.digits, s.value, x + 12, BAND1_Y + 35, 2.2, t.ink, {
      gap: 3,
      delay: (c, r) => 0.06 * i + (c + r) * 0.01,
    });
    parts.push(
      num.parts,
      `<text class="k" x="${x + 12}" y="${BAND1_Y + BAND1_H - 11}" font-size="7.5" letter-spacing="0.2" fill="${t.muted}">${esc(s.sub)}</text>`,
    );
    x += pw + GAP;
  });

  /* Band 2: 12-month heat-colored segmented pixel bar chart + Top Languages */
  const CHART_W = 362;
  const LANG_W = USABLE - CHART_W - GAP;

  parts.push(
    panelBox(t, L, BAND2_Y, CHART_W, BAND2_H),
    eyebrow(t, L + 14, BAND2_Y + 20, "LAST 12 MONTHS"),
  );

  const months = ANALYTICS.months;
  const peak = Math.max(...months.map((m) => m.value));
  const inner = CHART_W - 28;
  const step = inner / months.length;
  const barW = 14;
  const baseY = BAND2_Y + BAND2_H - 18;
  const segH = 4;
  const segGap = 2;
  const maxSegs = 8;

  months.forEach((m, i) => {
    const bx = Math.round(L + 14 + i * step + (step - barW) / 2);
    const segs = m.value === 0 ? 0 : Math.max(1, Math.round((m.value / peak) * maxSegs));
    const isPeak = m.value === peak;

    if (segs === 0) {
      parts.push(`<rect x="${bx}" y="${baseY - 2}" width="${barW}" height="2" fill="${t.faint}" opacity="0.4"/>`);
    } else {
      for (let s = 0; s < segs; s++) {
        const sy = baseY - (s + 1) * segH - s * segGap;
        const fill = isPeak ? t.accent : t.muted;
        const op = isPeak ? (0.65 + 0.35 * (s / maxSegs)).toFixed(2) : (0.35 + 0.45 * (m.value / peak)).toFixed(2);
        const delay = (0.04 * i + 0.03 * s).toFixed(2);
        const pulse = isPeak
          ? `<animate attributeName="opacity" values="0.95;0.35;0.95" dur="2.0s" begin="${(s * 0.14).toFixed(2)}s" repeatCount="indefinite"/>`
          : "";
        parts.push(
          `<rect x="${bx}" y="${sy}" width="${barW}" height="${segH}" fill="${fill}" opacity="${op}" class="px" style="animation-delay:${delay}s">${pulse}</rect>`,
        );
      }
    }
    parts.push(
      `<text class="k" x="${bx + barW / 2}" y="${baseY + 11}" text-anchor="middle" font-size="7.5" letter-spacing="0.4" fill="${isPeak ? t.ink : t.muted}">${esc(m.label)}</text>`,
    );
    if (isPeak) {
      const topY = baseY - segs * (segH + segGap) - 3;
      parts.push(
        `<text class="k" x="${bx + barW / 2}" y="${topY}" text-anchor="middle" font-size="8.5" fill="${t.accentText}">${m.value}</text>`,
      );
    }
  });

  /* Top Languages with warm monochrome + terracotta segmented pixel bars */
  const langX = L + CHART_W + GAP;
  parts.push(
    panelBox(t, langX, BAND2_Y, LANG_W, BAND2_H),
    eyebrow(t, langX + 14, BAND2_Y + 20, "TOP LANGUAGES", t.accent),
  );

  const langPeak = Math.max(...ANALYTICS.languages.map((l) => l.value));
  const nameX = langX + 24;
  const trackX = langX + 96;
  const segsTotal = 10;
  const lSegW = 5;
  const lSegGap = 2;
  const countX = langX + LANG_W - 14;
  const rowY = BAND2_Y + 40;
  const rowStep = 14;

  ANALYTICS.languages.forEach((l, i) => {
    const y = rowY + i * rowStep;
    const col = i === 0 ? t.accent : t.muted;
    const filled = Math.max(1, Math.round((l.value / langPeak) * segsTotal));
    parts.push(
      `<rect x="${langX + 14}" y="${y - 5.5}" width="5" height="5" fill="${col}"/>`,
      `<text class="k" x="${nameX}" y="${y}" font-size="9" text-rendering="geometricPrecision" fill="${t.ink}">${esc(l.name)}</text>`,
    );
    for (let s = 0; s < segsTotal; s++) {
      const sx = trackX + s * (lSegW + lSegGap);
      const active = s < filled;
      const delay = (0.06 * i + 0.02 * s).toFixed(2);
      parts.push(
        `<rect x="${sx}" y="${y - 6}" width="${lSegW}" height="6" fill="${active ? col : t.rule}" opacity="${active ? "0.88" : "1"}"` +
          (active ? ` class="px" style="animation-delay:${delay}s"` : "") +
          `/>`,
      );
    }
    parts.push(`<text class="k" x="${countX}" y="${y}" text-anchor="end" font-size="9" fill="${t.muted}">${l.value}</text>`);
  });

  const brackets =
    `<path d="M10 20V10H20M${W - 20} 10H${W - 10}V20M10 ${H - 20}V${H - 10}H20M${W - 20} ${H - 10}H${W - 10}V${H - 20}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tan dan">
  <title id="tan">${esc(ANALYTICS.title)} — ${esc(ANALYTICS.kicker.toLowerCase())}</title>
  <desc id="dan">${esc(ANALYTICS.alt)}</desc>
  <defs>
    <radialGradient id="an-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 60) scale(220 150)">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="${t.key === "dark" ? ".14" : ".08"}"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#an-glow)"/>
  ${brackets}
  ${parts.join("\n  ")}
</svg>
`;
}

dualWrite("analytics", buildCard);

spliceREADME(
  "<!-- analytics:begin -->",
  "<!-- analytics:end -->",
  `<!-- analytics:begin -->\n` +
    `<div align="center">\n\n` +
    `  <picture>\n` +
    `    <source media="(prefers-color-scheme: dark)" srcset="./assets/analytics.svg?v=6" />\n` +
    `    <img src="./assets/analytics.light.svg?v=6" width="760" alt="${esc(ANALYTICS.alt)}" />\n` +
    `  </picture>\n\n` +
    `</div>\n` +
    `<!-- analytics:end -->`,
);
console.log("README analytics section spliced");
