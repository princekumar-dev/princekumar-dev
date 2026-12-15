/* About card — high-resolution, colored pixel-art bio card matching the
 * header's warm terracotta & obsidian/cream palette, with a pixel terminal
 * badge, colored pixel micro-icons, staircase panels, and corner brackets.
 *
 *   node build/pixel-about.mjs
 */
import {
  ABOUT,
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

const W = 864;
const L = 34;
const R = W - 34;
const USABLE = R - L;
const GUTTER = 24;
const COL_W = (USABLE - GUTTER) / 2;

const LEAD_SIZE = 20;
const LEAD_LH = 29;
const BODY_SIZE = 15;
const BODY_LH = 23;
const ITEM_SIZE = 14;
const ITEM_LH = 20;
const ITEM_GAP = 12;

const TITLE_CELL = 3;
const ADV = { display: 0.5, body: 0.52, strong: 0.555 };

const runs = (s) =>
  s
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((r) =>
      r.startsWith("**") && r.endsWith("**") ? { t: r.slice(2, -2), bold: true } : { t: r, bold: false },
    );

function wrap(runsIn, size, kind, max) {
  const unit = (b) => size * (kind === "display" ? ADV.display : b ? ADV.strong : ADV.body);
  const space = size * ADV.body;
  const lines = [];
  let cur = [];
  let curW = 0;
  for (const r of runsIn) {
    for (const word of r.t.split(/\s+/)) {
      if (!word) continue;
      const ww = word.length * unit(r.bold);
      if (cur.length && curW + space + ww > max) {
        lines.push(cur);
        cur = [];
        curW = 0;
      }
      if (cur.length) curW += space;
      cur.push({ t: word, bold: r.bold });
      curW += ww;
    }
  }
  if (cur.length) lines.push(cur);
  return lines;
}

function line(x, y, words, size, fill, cls = "b") {
  const spans = words
    .map((w, i) => `<tspan${w.bold ? ` font-weight="700" fill="${t.ink}"` : ""}>${i ? " " : ""}${esc(w.t)}</tspan>`)
    .join("");
  return `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" fill="${fill}" xml:space="preserve">${spans}</text>`;
}

/* Render a small pixel-art sprite from string rows + palette map */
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

/* Colored 16x16 pixel terminal/profile badge for the top-left */
function terminalBadge(x, y) {
  const rows = [
    "................",
    ".BBBBBBBBBBBBBB.",
    ".BSSSSSSSSSSSSB.",
    ".BSR.A.GSSSSSSB.",
    ".BSSSSSSSSSSSSB.",
    ".BCCCCCCCCCCCCB.",
    ".BSGGSSSSSSSSSB.",
    ".BSSGGSSSSCCSSB.",
    ".BSGGSSSSSSSSSB.",
    ".BSSSSSSSSSSSSB.",
    ".BSSCCCCCCCCSSB.",
    ".BSSSSSSSSSSSSB.",
    ".BBBBBBBBBBBBBB.",
    "..BBBBBBBBBBBB..",
    ".....BBBBBB.....",
    "...BBBBBBBBBB...",
  ];
  const pal = {
    B: t.key === "dark" ? "#3A352E" : "#2B2823",
    S: "#16181D",
    R: "#CC785C",
    A: "#E8A55A",
    G: "#5DB872",
    C: "#60A5FA",
  };
  return (
    `<path d="${framePath(x, y, 52, 52, 1, 2)}" fill="${t.panelEdge}"/>` +
    `<path d="${framePath(x + 1, y + 1, 50, 50, 1, 2)}" fill="${t.panel}"/>` +
    sprite(rows, pal, x + 2, y + 2, 3) +
    `<rect x="${x + 2 + 5 * 3}" y="${y + 2 + 8 * 3}" width="6" height="3" fill="#CC785C">` +
    `<animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.1s" repeatCount="indefinite"/>` +
    `</rect>`
  );
}

/* Panel header 8x8 pixel icons */
const HEADER_ICONS = {
  0: {
    rows: [
      ".BBBBBB.",
      "BCCCCCCB",
      "BCGGCCCB",
      "BCCCCCCB",
      ".BBBBBB.",
      "BBBBBBBB",
      "BGGGGGG.",
      "........",
    ],
    pal: { B: "#3A352E", C: "#181A1F", G: "#5DB872" },
  },
  1: {
    rows: [
      ".YYYYYY.",
      "YYGGGGYY",
      "Y.YYYY.Y",
      "..YYYY..",
      "...YY...",
      "...YY...",
      ".BBBBBB.",
      "........",
    ],
    pal: { Y: "#E8A55A", G: "#FDE68A", B: "#755233" },
  },
};

/* Bullet 5x5 colored pixel micro-icons */
const BULLET_ICONS = [
  // 0: AI Club (blue/coral spark)
  { rows: ["..B..", ".BCB.", "BCRCB", ".BCB.", "..B.."], pal: { B: "#60A5FA", C: "#E5A183", R: "#CC785C" } },
  // 1: Full-stack (coral browser)
  { rows: ["RRRRR", "R...R", "RGGGR", "RRRRR", "....."], pal: { R: "#CC785C", G: "#5DB872" } },
  // 2: LLMs (amber/coral node)
  { rows: ["A...A", ".R.R.", "..A..", ".R.R.", "A...A"], pal: { A: "#E8A55A", R: "#CC785C" } },
  // 3: ML (emerald chart)
  { rows: ["....G", "..G.G", "G.G.G", "G.G.G", "RRRRR"], pal: { G: "#5DB872", R: "#CC785C" } },
  // 4: Hackathons (gold trophy)
  { rows: ["YYYYY", "YGGGY", ".YYY.", "..Y..", ".BBB."], pal: { Y: "#E8A55A", G: "#FDE68A", B: "#8C6242" } },
  // 5: Open source (emerald branch)
  { rows: ["G...G", "G..G.", "G.G..", "GG...", "G...."], pal: { G: "#5DB872" } },
  // 6: Always up for (coral bolt)
  { rows: ["..RR.", ".RR..", "RRRR.", "..RR.", ".R..."], pal: { R: "#CC785C" } },
];

let t;

function column(x, y, group, colIdx, iconOffset) {
  const icon = HEADER_ICONS[colIdx];
  const out = [
    sprite(icon.rows, icon.pal, x, y - 12, 2),
    `<text class="k" x="${x + 22}" y="${y}" font-size="10" font-weight="700" letter-spacing="1.2" fill="${t.ink}">${esc(group.label)}</text>`,
  ];
  let cy = y + 28;
  group.items.forEach((item, idx) => {
    const bIcon = BULLET_ICONS[(iconOffset + idx) % BULLET_ICONS.length];
    out.push(sprite(bIcon.rows, bIcon.pal, x, cy - 10, 2));
    const lines = wrap(runs(item), ITEM_SIZE, "body", COL_W - 56);
    lines.forEach((ln, i) => out.push(line(x + 18, cy + i * ITEM_LH, ln, ITEM_SIZE, t.text)));
    cy += lines.length * ITEM_LH + ITEM_GAP;
  });
  return { out, bottom: cy - ITEM_GAP };
}

function card(theme) {
  t = theme;
  const g = ensureGrid();
  const title = g.texts.about;
  const parts = [];

  /* Header: pixel terminal badge + rasterised title + kicker + pixel chips */
  parts.push(
    terminalBadge(L, 28),
    gridRects(title, L + 66, 26, TITLE_CELL, t.ink, { delay: (c, r) => (c + r) * 0.005 }),
    `<rect x="${L + 66}" y="78" width="7" height="7" fill="${t.accent}">` +
      `<animate attributeName="opacity" values="1;.4;1" dur="2.8s" repeatCount="indefinite"/></rect>`,
    `<text class="k" x="${L + 80}" y="85" font-size="9.5" letter-spacing="1.2" fill="${t.accentText}">WHO I AM · DEVELOPER PROFILE</text>`,
  );

  let cx = R;
  [...ABOUT.chips].reverse().forEach((label, idx) => {
    const isOpen = idx === 0;
    const pipColor = isOpen ? "#5DB872" : t.accent;
    const w = Math.round(label.length * 6.2 + 32);
    cx -= w;
    parts.push(
      `<path d="${framePath(cx, 30, w, 26, 1, 2)}" fill="${t.panelEdge}"/>`,
      `<path d="${framePath(cx + 1, 31, w - 2, 24, 1, 2)}" fill="${t.panel}"/>`,
      `<rect x="${cx + 10}" y="40" width="6" height="6" fill="${pipColor}"/>`,
      `<text class="k" x="${cx + 22 + (w - 26) / 2}" y="46.5" text-anchor="middle" font-size="9" letter-spacing="0.8" fill="${t.ink}">${esc(label)}</text>`,
    );
    cx -= 8;
  });

  parts.push(pixelRule(t, L, 102, USABLE));

  /* Hero bio callout panel */
  const bioY = 118;
  const leadLines = wrap(runs(ABOUT.lead), LEAD_SIZE, "display", USABLE - 44);
  const bodyLines = wrap(runs(ABOUT.body), BODY_SIZE, "body", USABLE - 44);
  const bioH = leadLines.length * LEAD_LH + 12 + bodyLines.length * BODY_LH + 34;

  parts.push(
    panelBox(t, L, bioY, USABLE, bioH),
    `<rect x="${L + 2}" y="${bioY + 6}" width="4" height="${bioH - 12}" fill="${t.accent}"/>`,
  );

  /* Subtle dithered pixel accent in top-right corner of bio box */
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      if ((dr + dc) % 2 === 0) {
        parts.push(
          `<rect x="${R - 22 + dc * 4}" y="${bioY + 12 + dr * 4}" width="3" height="3" fill="${t.accent}" opacity="0.35"/>`,
        );
      }
    }
  }

  let ty = bioY + 34;
  leadLines.forEach((ln, i) => parts.push(line(L + 22, ty + i * LEAD_LH, ln, LEAD_SIZE, t.ink, "l")));
  ty += leadLines.length * LEAD_LH + 10;
  bodyLines.forEach((ln, i) => parts.push(line(L + 22, ty + i * BODY_LH, ln, BODY_SIZE, t.text)));

  /* Two colored pixel panels */
  const y = bioY + bioH + 20;
  const [a, b] = ABOUT.groups;
  const padX = 18;
  const padY = 26;
  const left = column(L + padX, y + padY, a, 0, 0);
  const right = column(L + COL_W + GUTTER + padX, y + padY, b, 1, a.items.length);
  const boxH = Math.round(Math.max(left.bottom, right.bottom) - y + 20);

  parts.push(
    panelBox(t, L, y, COL_W, boxH),
    `<rect x="${L + 8}" y="${y + 2}" width="${COL_W - 16}" height="3" fill="${t.accent}" opacity="0.9"/>`,
    panelBox(t, L + COL_W + GUTTER, y, COL_W, boxH),
    `<rect x="${L + COL_W + GUTTER + 8}" y="${y + 2}" width="${COL_W - 16}" height="3" fill="#5DB872" opacity="0.9"/>`,
    ...left.out,
    ...right.out,
  );

  const H = Math.round(y + boxH + 28);

  /* Terracotta pixel corner brackets matching header */
  const brackets =
    `<path d="M12 22V12H22M${W - 22} 12H${W - 12}V22M12 ${H - 22}V${H - 12}H22M${W - 22} ${H - 12}H${W - 12}V${H - 22}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tab dab">
  <title id="tab">About Prince R</title>
  <desc id="dab">${esc(
    `${ABOUT.lead} ${ABOUT.body} ` + ABOUT.groups.map((gr) => `${gr.label}: ${gr.items.join(". ")}`).join(" "),
  )}</desc>
  <defs>
    <radialGradient id="ab-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 60) scale(240 160)">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="${t.key === "dark" ? ".14" : ".08"}"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#ab-glow)"/>
  ${brackets}
  ${parts.join("\n  ")}
</svg>
`;
}

dualWrite("about", card);

spliceREADME(
  "<!-- about:begin -->",
  "<!-- about:end -->",
  `<!-- about:begin -->\n` +
    `<picture>\n` +
    `  <source media="(prefers-color-scheme: dark)" srcset="./assets/about.svg" />\n` +
    `  <img src="./assets/about.light.svg" width="100%" alt="${esc(`${ABOUT.lead} ${ABOUT.body}`)}" />\n` +
    `</picture>\n` +
    `<!-- about:end -->`,
);
console.log("README about section spliced");
