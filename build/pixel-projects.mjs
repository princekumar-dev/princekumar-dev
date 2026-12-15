/* Pixel-art project cards — six dual-theme (dark + light) staircase cards
 * with custom colored pixel-art icons, accent corner brackets, subtle radial
 * glows, and animated live status chips.
 *
 *   node build/pixel-projects.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ASSETS,
  HERE,
  PROJECTS,
  THEMES,
  assertClean,
  cardChrome,
  cardStyle,
  ensureGrid,
  esc,
  framePath,
  gridRects,
  pixelRule,
  spliceREADME,
} from "./pixel-kit.mjs";

const OUT = join(ASSETS, "projects");
mkdirSync(OUT, { recursive: true });

const W = 296;
const H = 198;
const L = 18;
const R = W - 18;
const USABLE = R - L;

const { icons: PROJ_ICONS } = JSON.parse(readFileSync(join(HERE, "pixel-project-icons.json"), "utf8"));

function renderPixelIcon(byCol, x0, y0, cell = 2) {
  return Object.entries(byCol)
    .map(([col, coords]) => {
      const d = coords.map(([c, r]) => `M${x0 + c * cell} ${y0 + r * cell}h${cell}v${cell}h${-cell}Z`).join("");
      return `<path d="${d}" fill="${col}"/>`;
    })
    .join("");
}

const wrap = (text, max = 40) => {
  const out = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (!line) line = word;
    else if (`${line} ${word}`.length <= max) line += ` ${word}`;
    else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  return out;
};

const chipW = (label, size = 9.5) => Math.round(label.length * size * 0.72 + 28);

function renderCard(t, p, i, grid) {
  const a = t.accent;
  const parts = [];
  const iconData = p.logo ? PROJ_ICONS.msec : PROJ_ICONS[p.slug];
  const tileBg = p.logo ? t.tile : t.panel;
  const isLive = p.status.toLowerCase() === "live";

  /* Top 2px soft monochrome/terracotta accent strip */
  parts.push(`<rect x="10" y="2" width="${W - 20}" height="2" fill="${isLive ? a : t.faint}" opacity="0.85"/>`);

  /* 36x36 pixel-framed actual project logo (16x16 @ 2px = 32x32) */
  parts.push(
    `<path d="${framePath(L, 18, 36, 36, 1, 2)}" fill="${t.panelEdge}"/>`,
    `<path d="${framePath(L + 1, 19, 34, 34, 1, 2)}" fill="${tileBg}"/>`,
    `<g class="px" style="animation-delay:${(0.04 * i).toFixed(2)}s">${renderPixelIcon(iconData, L + 2, 20, 2)}</g>`,
  );

  /* Pixel-rasterized project title (auto-scaled to never overlap the 01..06 box) + kicker + index chip */
  const titleGrid = grid.texts[p.slug];
  const titleX = L + 46;
  const isFlagship = i === 0;
  const badgeW = isFlagship ? 66 : 28;
  const badgeText = isFlagship ? "★ 01" : String(i + 1).padStart(2, "0");
  const maxTitleW = R - badgeW - 8 - titleX;
  const titleCell = Math.min(2, Math.floor((maxTitleW / titleGrid.cols) * 20) / 20);
  const titleY = 18 + Math.round((20 - titleGrid.rows * titleCell) / 2);
  parts.push(
    gridRects(titleGrid, titleX, titleY, titleCell, t.ink, { delay: (c, r) => 0.03 * i + (c + r) * 0.005 }),
    `<text class="k" x="${titleX}" y="52" font-size="9" letter-spacing="1.05" fill="${t.accentText}">${esc(p.kicker)}</text>`,
    `<path d="${framePath(R - badgeW, 18, badgeW, 20, 1, 2)}" fill="${isFlagship ? a : t.panelEdge}"/>`,
    `<path d="${framePath(R - badgeW + 1, 19, badgeW - 2, 18, 1, 2)}" fill="${isFlagship ? a : t.panel}" opacity="${isFlagship ? (t.key === "dark" ? "0.28" : "0.14") : "1"}"/>`,
    `<text class="k" x="${R - badgeW / 2}" y="31" text-anchor="middle" font-size="9" letter-spacing="0.8" fill="${isFlagship ? t.accentText : t.muted}">${badgeText}</text>`,
  );

  parts.push(pixelRule(t, L, 68, USABLE));

  wrap(p.desc, 41).forEach((ln, n) => {
    parts.push(`<text class="b" x="${L}" y="${90 + n * 16}" font-size="11.5" fill="${t.text}">${esc(ln)}</text>`);
  });

  /* Bottom pixel-stepped chips */
  const cy = 152;
  const w1 = chipW(p.lang);
  const statusLbl = `${p.status} ->`;
  const w2 = chipW(statusLbl) + (isLive ? 6 : 0);

  parts.push(
    `<path d="${framePath(L, cy, w1, 24, 1, 2)}" fill="${t.panelEdge}"/>`,
    `<path d="${framePath(L + 1, cy + 1, w1 - 2, 22, 1, 2)}" fill="${t.panel}"/>`,
    `<rect x="${L + 8}" y="${cy + 10}" width="4" height="4" fill="${t.muted}"/>`,
    `<text class="k" x="${L + 14 + (w1 - 16) / 2}" y="${cy + 15.5}" text-anchor="middle" font-size="9.5" fill="${t.ink}">${esc(p.lang)}</text>`,

    `<path d="${framePath(L + w1 + 8, cy, w2, 24, 1, 2)}" fill="${isLive ? a : t.panelEdge}" opacity="${isLive ? (t.key === "dark" ? "0.26" : "0.14") : "1"}"/>`,
    ...(isLive
      ? [
          `<rect x="${L + w1 + 16}" y="${cy + 9}" width="5" height="5" fill="${a}">` +
            `<animate attributeName="opacity" values="1;.3;1" dur="2.2s" repeatCount="indefinite"/></rect>`,
        ]
      : [
          `<path d="${framePath(L + w1 + 9, cy + 1, w2 - 2, 22, 1, 2)}" fill="${t.panel}"/>`,
          `<rect x="${L + w1 + 16}" y="${cy + 9}" width="5" height="5" fill="${t.muted}"/>`,
        ]),
    `<text class="k" x="${L + w1 + 24 + (w2 - 20) / 2}" y="${cy + 15.5}" text-anchor="middle" font-size="9.5" fill="${isLive ? t.accentText : t.muted}">${esc(statusLbl)}</text>`,
  );

  const brackets =
    `<path d="M8 16V8H16M${W - 16} 8H${W - 8}V16M8 ${H - 18}V${H - 10}H16M${W - 16} ${H - 10}H${W - 8}V${H - 18}" ` +
    `stroke="${t.faint}" stroke-width="1.5" stroke-linecap="square" fill="none" opacity="0.75"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tp${i} dp${i}">
  <title id="tp${i}">${esc(p.name)} — ${esc(p.kicker.toLowerCase())}</title>
  <desc id="dp${i}">${esc(p.alt)}</desc>
  <defs>
    <radialGradient id="pg-${t.key}-${i}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(46 36) scale(90 70)">
      <stop offset="0" stop-color="${a}" stop-opacity="${t.key === "dark" ? ".18" : ".10"}"/>
      <stop offset="1" stop-color="${a}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H, 4)}
  <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#pg-${t.key}-${i})"/>
  ${brackets}
  ${parts.join("\n  ")}
</svg>
`;
}

const grid = ensureGrid();
let bytes = 0;
PROJECTS.forEach((p, i) => {
  for (const key of ["dark", "light"]) {
    const t = THEMES[key];
    const fname = key === "dark" ? `${p.slug}.svg` : `${p.slug}.light.svg`;
    const svg = assertClean(renderCard(t, p, i, grid), fname);
    writeFileSync(join(OUT, fname), svg);
    bytes += svg.length;
  }
});
console.log(`projects: ${PROJECTS.length} x 2 themes, ${Math.round(bytes / 1024)} KB total`);

const cell = (p) =>
  `<a href="${p.live}"><picture>` +
  `<source media="(prefers-color-scheme: dark)" srcset="./assets/projects/${p.slug}.svg" />` +
  `<img src="./assets/projects/${p.slug}.light.svg" width="32%" alt="${esc(p.alt)}" />` +
  `</picture></a>`;

const row = (idx) => idx.map((i) => cell(PROJECTS[i])).join(" ");

spliceREADME(
  "<!-- projects:begin -->",
  "<!-- projects:end -->",
  `<!-- projects:begin -->\n` +
    `<picture>\n` +
    `  <source media="(prefers-color-scheme: dark)" srcset="./assets/sec-projects.svg" />\n` +
    `  <img src="./assets/sec-projects.light.svg" width="100%" alt="04 · FEATURED PROJECTS — Things I built for campus and beyond — five of them live." />\n` +
    `</picture>\n\n` +
    `<div align="center">\n\n` +
    `  ${row([0, 1, 2])}\n\n` +
    `  ${row([3, 4, 5])}\n\n` +
    `</div>\n` +
    `<!-- projects:end -->`,
);
console.log("README projects section spliced");
