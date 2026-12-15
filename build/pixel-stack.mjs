/* Tech stack card — twenty-one brand marks in four colored pixel-stepped
 * category wells, matching header.svg, about.svg, and experience.svg.
 *
 *   node build/pixel-stack.mjs
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  HERE,
  STACK,
  cardChrome,
  cardStyle,
  dualWrite,
  ensureGrid,
  esc,
  framePath,
  gridRects,
  panelBox,
  pixelRule,
  spliceREADME,
} from "./pixel-kit.mjs";

const W = 640;
const L = 28;
const R = W - 28;
const USABLE = R - L;

const PANEL_X = 20;
const PANEL_W = W - 40;
const PANEL_H = 82;
const TOP = 124;
const STEP = 92;

const TILE = 50;
const ICON = 28;
const GAP = 12;
const ICONS_X = 148;

const CAT_COLORS = ["#CC785C", "#5DB872", "#60A5FA", "#E8A55A"];

const textW = (s, size) => s.length * size * 0.62;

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

/* 16x16 colored pixel toolbox / circuit badge for top-left */
function stackBadge(x, y, t) {
  const rows = [
    "................",
    "..B..B....B..B..",
    ".GGGGGGGGGGGGGG.",
    ".GCCCCCCCCCCCCG.",
    "BGCRRRCCCCYYCCGB",
    "BGCRRRCCCCYYCCGB",
    ".GCCCCCCCCCCCCG.",
    "BGCCGGGGGGGGCCGB",
    "BGCCGCCCCCCGCCGB",
    ".GCCGCCCCCCGCCG.",
    "BGCCGGGGGGGGCCGB",
    ".GCCCCCCCCCCCCG.",
    ".GGGGGGGGGGGGGG.",
    "..B..B....B..B..",
    "................",
    "................",
  ];
  const pal = {
    B: "#60A5FA",
    G: t.key === "dark" ? "#3A352E" : "#2B2823",
    C: "#16181D",
    R: "#CC785C",
    Y: "#E8A55A",
  };
  return (
    `<path d="${framePath(x, y, 52, 52, 1, 2)}" fill="${t.panelEdge}"/>` +
    `<path d="${framePath(x + 1, y + 1, 50, 50, 1, 2)}" fill="${t.panel}"/>` +
    sprite(rows, pal, x + 2, y + 2, 3)
  );
}

/* 6x6 colored pixel category icons */
const CAT_ICONS = [
  // FRONTEND: coral browser
  { rows: ["RRRRRR", "R....R", "R.CC.R", "R....R", "RRRRRR", "......"], pal: { R: "#CC785C", C: "#E5A183" } },
  // BACKEND: emerald server stack
  { rows: ["GGGGGG", "G.YY.G", "GGGGGG", "......", "GGGGGG", "G.YY.G"], pal: { G: "#5DB872", Y: "#FDE68A" } },
  // DATABASES: blue cylinder
  { rows: [".BBBB.", "BCCCCB", "BBBBBB", "BCCCCB", ".BBBB.", "......"], pal: { B: "#60A5FA", C: "#BFDBFE" } },
  // TOOLS: amber wrench/gear
  { rows: ["..YY..", ".YYYY.", "YY..YY", "YY..YY", ".YYYY.", "..YY.."], pal: { Y: "#E8A55A" } },
];

const { icons: PIXEL_ICONS } = JSON.parse(readFileSync(join(HERE, "pixel-icons.json"), "utf8"));

/* 16x16 pixel-art REST APIs `< >` glyph */
const REST_PIXEL_ICON = {
  "#403B33": [
    [5, 4], [4, 5], [3, 6], [2, 7], [2, 8], [3, 9], [4, 10], [5, 11],
    [10, 4], [11, 5], [12, 6], [13, 7], [13, 8], [12, 9], [11, 10], [10, 11],
  ],
  "#CC785C": [[8, 5], [8, 6], [7, 7], [7, 8], [7, 9], [6, 10], [6, 11]],
};

function renderPixelIcon(byCol, x0, y0, cell = 2) {
  return Object.entries(byCol)
    .map(([col, coords]) => {
      const d = coords.map(([c, r]) => `M${x0 + c * cell} ${y0 + r * cell}h${cell}v${cell}h${-cell}Z`).join("");
      return `<path d="${d}" fill="${col}"/>`;
    })
    .join("");
}

let t;

function row(group, y0, idx) {
  const col = CAT_COLORS[idx % CAT_COLORS.length];
  const icon = CAT_ICONS[idx % CAT_ICONS.length];
  const out = [
    panelBox(t, PANEL_X, y0, PANEL_W, PANEL_H),
    `<rect x="${PANEL_X + 2}" y="${y0 + 6}" width="4" height="${PANEL_H - 12}" fill="${col}"/>`,
  ];

  /* Category icon + label + item count */
  out.push(
    sprite(icon.rows, icon.pal, PANEL_X + 16, y0 + 27, 2),
    `<text class="k" x="${PANEL_X + 34}" y="${y0 + 36}" font-size="9.5" letter-spacing="1.05" fill="${t.ink}">${esc(group.label)}</text>`,
    `<text class="k" x="${PANEL_X + 34}" y="${y0 + 50}" font-size="8.5" letter-spacing="0.6" fill="${t.muted}">${group.items.length} TOOLS</text>`,
  );

  group.items.forEach((item, i) => {
    const x = ICONS_X + i * (TILE + GAP);
    const ty = y0 + 10;
    const delay = (0.04 * idx + 0.03 * i).toFixed(2);

    out.push(`<g class="px" style="animation-delay:${delay}s">`);
    out.push(
      `<path d="${framePath(x + 1, ty + 2, TILE, TILE, 1, 3)}" fill="${t.shadow[0]}" opacity="0.14"/>`,
      `<path d="${framePath(x, ty, TILE, TILE, 1, 3)}" fill="${t.panelEdge}"/>`,
      `<path d="${framePath(x + 2, ty + 2, TILE - 4, TILE - 4, 1, 3)}" fill="${t.tile}"/>`,
      `<rect x="${x + 5}" y="${ty + 2}" width="${TILE - 10}" height="1.5" fill="#FFFFFF" opacity="0.8"/>`,
    );
    out.push(
      item.custom
        ? renderPixelIcon(REST_PIXEL_ICON, x + 9, ty + 9, 2)
        : renderPixelIcon(PIXEL_ICONS[item.slug], x + 9, ty + 9, 2),
    );
    out.push(
      `<text class="b" x="${x + TILE / 2}" y="${ty + TILE + 14}" text-anchor="middle" font-size="9.5" ` +
        `text-rendering="geometricPrecision" fill="${t.text}">${esc(item.name)}</text>`,
      `</g>`,
    );
  });

  return out;
}

function card(theme) {
  t = theme;
  const g = ensureGrid();
  const parts = [];

  /* Header: pixel circuit badge + title + kicker + pixel chip */
  parts.push(
    stackBadge(L, 26, t),
    gridRects(g.texts.stack, L + 66, 26, 3, t.ink, { delay: (c, r) => (c + r) * 0.005 }),
    `<rect x="${L + 66}" y="78" width="7" height="7" fill="${t.accent}">` +
      `<animate attributeName="opacity" values="1;.4;1" dur="2.8s" repeatCount="indefinite"/></rect>`,
    `<text class="k" x="${L + 80}" y="85" font-size="9.5" letter-spacing="1.15" fill="${t.accentText}">${esc(STACK.kicker)}</text>`,
  );

  const tw = Math.round(textW(STACK.count, 9.5) + 32);
  parts.push(
    `<path d="${framePath(R - tw, 30, tw, 26, 1, 2)}" fill="${t.panelEdge}"/>`,
    `<path d="${framePath(R - tw + 1, 31, tw - 2, 24, 1, 2)}" fill="${t.panel}"/>`,
    `<rect x="${R - tw + 10}" y="40" width="6" height="6" fill="${t.accent}"/>`,
    `<text class="k" x="${R - tw + 22 + (tw - 26) / 2}" y="46.5" text-anchor="middle" font-size="9.5" letter-spacing="0.8" fill="${t.ink}">${esc(STACK.count)}</text>`,
  );

  parts.push(pixelRule(t, L, 102, USABLE));

  STACK.groups.forEach((group, i) => parts.push(...row(group, TOP + i * STEP, i)));

  const H = TOP + (STACK.groups.length - 1) * STEP + PANEL_H + 28;

  const brackets =
    `<path d="M10 20V10H20M${W - 20} 10H${W - 10}V20M10 ${H - 20}V${H - 10}H20M${W - 20} ${H - 10}H${W - 10}V${H - 20}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  const alt = STACK.groups.map((gr) => `${gr.label}: ${gr.items.map((i) => i.name).join(", ")}`).join(". ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tst dst">
  <title id="tst">${esc(STACK.title)}</title>
  <desc id="dst">${esc(alt)}</desc>
  <defs>
    <radialGradient id="st-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 60) scale(220 150)">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="${t.key === "dark" ? ".14" : ".08"}"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#st-glow)"/>
  ${brackets}
  ${parts.join("\n  ")}
</svg>
`;
}

dualWrite("stack", card);

spliceREADME(
  "<!-- stack:begin -->",
  "<!-- stack:end -->",
  `<!-- stack:begin -->\n` +
    `<div align="center">\n\n` +
    `  <picture>\n` +
    `    <source media="(prefers-color-scheme: dark)" srcset="./assets/stack.svg" />\n` +
    `    <img src="./assets/stack.light.svg" width="${W}" alt="${esc(
      STACK.groups.map((gr) => `${gr.label}: ${gr.items.map((i) => i.name).join(", ")}`).join(". "),
    )}" />\n` +
    `  </picture>\n\n` +
    `</div>\n` +
    `<!-- stack:end -->`,
);
console.log("README stack section spliced");
