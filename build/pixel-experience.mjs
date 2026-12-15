/* Experience timeline — high-clarity, colored, animated pixel-art quest log
 * matching header.svg and about.svg: pixel briefcase badge, terracotta corner
 * brackets, animated timeline spine pulse, per-role colored pixel icons, and
 * pixel-stepped tech chips.
 *
 *   node build/pixel-experience.mjs
 */
import {
  EXPERIENCE,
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

const SPINE_X = L + 10;
const CX0 = L + 44;
const STEP = 160;
const TOP = 128;

const GREEN = "#5DB872";
const GREEN_INK = "#102416";
const ROLE_COLORS = ["#CC785C", "#5DB872", "#60A5FA", "#E8A55A"];

const ADV = { body: 0.52, strong: 0.6 };

function wrap(text, size, max) {
  const space = size * ADV.body;
  const lines = [];
  let cur = [];
  let curW = 0;
  for (const word of text.split(/\s+/)) {
    const ww = word.length * size * ADV.body;
    if (cur.length && curW + space + ww > max) {
      lines.push(cur.join(" "));
      cur = [];
      curW = 0;
    }
    if (cur.length) curW += space;
    cur.push(word);
    curW += ww;
  }
  if (cur.length) lines.push(cur.join(" "));
  return lines;
}

const textW = (s, size) => s.length * size * 0.6;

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

/* 16x16 colored pixel briefcase / quest-log badge for top-left */
function expBadge(x, y, t) {
  const rows = [
    "................",
    ".....BBBBBB.....",
    "....BCCCCCCB....",
    "..BBBBBBBBBBBB..",
    ".BRRRRRRRRRRRRB.",
    ".BRRRRRRRRRRRRB.",
    ".BRRRRYYYYRRRRB.",
    ".BBBBBYGGYBBBBB.",
    ".BDDDDYYYYDDDDB.",
    ".BDDDDDDDDDDDDB.",
    ".BDDDDDDDDDDDDB.",
    ".BDDDDDDDDDDDDB.",
    ".BDDDDDDDDDDDDB.",
    "..BBBBBBBBBBBB..",
    "................",
    "................",
  ];
  const pal = {
    B: t.key === "dark" ? "#3A352E" : "#2B2823",
    C: "#8E8B82",
    R: "#CC785C",
    D: "#9E533B",
    Y: "#E8A55A",
    G: "#FDE68A",
  };
  return (
    `<path d="${framePath(x, y, 52, 52, 1, 2)}" fill="${t.panelEdge}"/>` +
    `<path d="${framePath(x + 1, y + 1, 50, 50, 1, 2)}" fill="${t.panel}"/>` +
    sprite(rows, pal, x + 2, y + 2, 3)
  );
}

/* 10x10 colored pixel icons for each of the 4 roles */
const ROLE_ICONS = [
  // 0: Microsoft AI Club (4-pane AI window)
  {
    rows: [
      "RRRR.GGGG.",
      "RRRR.GGGG.",
      "RRRR.GGGG.",
      "RRRR.GGGG.",
      "..........",
      "BBBB.YYYY.",
      "BBBB.YYYY.",
      "BBBB.YYYY.",
      "BBBB.YYYY.",
      "..........",
    ],
    pal: { R: "#CC785C", G: "#5DB872", B: "#60A5FA", Y: "#E8A55A" },
  },
  // 1: Elevate Labs (ML growth chart)
  {
    rows: [
      ".......GG.",
      "......GGG.",
      "....G.GGG.",
      "...GG.GGG.",
      "..GGG.GGG.",
      ".GGGG.GGG.",
      "GGGGG.GGG.",
      "RRRRRRRRRR",
      "..........",
      "..........",
    ],
    pal: { G: "#5DB872", R: "#CC785C" },
  },
  // 2: Zeptoware Systems (AI/data chip)
  {
    rows: [
      "..B..B..B.",
      ".CCCCCCCC.",
      "BCBBBBBBCB",
      ".CBYYYYBC.",
      "BCBYGGYBCB",
      ".CBYYYYBC.",
      "BCBBBBBBCB",
      ".CCCCCCCC.",
      "..B..B..B.",
      "..........",
    ],
    pal: { B: "#60A5FA", C: "#3B82F6", Y: "#E8A55A", G: "#FDE68A" },
  },
  // 3: Empower Software Hub (Web dev code brackets)
  {
    rows: [
      "..........",
      "..YY..YY..",
      ".YY....YY.",
      "YY..RR..YY",
      ".YY.RR.YY.",
      "..YY..YY..",
      "..........",
      "YYYYYYYYYY",
      "..........",
      "..........",
    ],
    pal: { Y: "#E8A55A", R: "#CC785C" },
  },
];

let t;

function entry(x0, y0, e, i, grid, accentCol) {
  const out = [];
  const company = grid.texts[`x${i}`];
  const icon = ROLE_ICONS[i % ROLE_ICONS.length];
  const baseDelay = (0.08 * i).toFixed(2);

  /* Colored 10x10 pixel icon + rasterised company headline */
  out.push(
    `<g class="px" style="animation-delay:${baseDelay}s">${sprite(icon.rows, icon.pal, x0, y0 + 2, 2.2)}</g>`,
    gridRects(company, x0 + 30, y0 + 2, 2, t.ink, { delay: (c, r) => 0.08 * i + (c + r) * 0.005 }),
  );

  /* Duration chip, right-aligned */
  const dw = Math.round(textW(e.duration, 9.5) + (e.current ? 30 : 20));
  const dx = R - 14 - dw;
  out.push(
    `<path d="${framePath(dx, y0, dw, 22, 1, 2)}" fill="${accentCol}" opacity="${t.key === "dark" ? "0.22" : "0.14"}"/>`,
  );
  if (e.current) {
    out.push(
      `<rect x="${dx + 9}" y="${y0 + 8}" width="6" height="6" fill="${GREEN}">` +
        `<animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></rect>`,
      `<text class="k" x="${dx + 19 + (dw - 22) / 2}" y="${y0 + 14.5}" text-anchor="middle" font-size="9.5" letter-spacing="0.5" fill="${t.key === "dark" ? "#F4F1EA" : accentCol}">${esc(e.duration)}</text>`,
    );
  } else {
    out.push(
      `<text class="k" x="${dx + dw / 2}" y="${y0 + 14.5}" text-anchor="middle" font-size="9.5" letter-spacing="0.5" fill="${t.key === "dark" ? "#F4F1EA" : accentCol}">${esc(e.duration)}</text>`,
    );
  }

  /* Role title */
  out.push(
    `<text class="k" x="${x0}" y="${y0 + 39}" font-size="12.5" letter-spacing="0.2" fill="${t.key === "dark" ? "#E5A183" : accentCol}">${esc(e.position)}</text>`,
  );

  /* Award badge with pixel star */
  if (e.award) {
    const lbl = e.award.toUpperCase();
    const aw = Math.round(textW(lbl, 9) + 38);
    const ax = R - 14 - aw;
    out.push(
      `<path d="${framePath(ax, y0 + 26, aw, 20, 1, 2)}" fill="${GREEN}" opacity="0.92"/>`,
      `<rect x="${ax + 9}" y="${y0 + 33}" width="6" height="6" fill="#FDE68A"/>`,
      `<text class="k" x="${ax + 20 + (aw - 24) / 2}" y="${y0 + 39}" text-anchor="middle" font-size="9" letter-spacing="0.6" fill="${GREEN_INK}">${esc(lbl)}</text>`,
    );
  }

  /* Description */
  const descLines = wrap(e.desc, 12.5, USABLE - 80);
  descLines.forEach((ln, n) =>
    out.push(`<text class="b" x="${x0}" y="${y0 + 61 + n * 18}" font-size="12.5" fill="${t.text}">${esc(ln)}</text>`),
  );

  /* Pixel-stepped tool chips with colored pip */
  let cx = x0;
  const cy = y0 + 70 + descLines.length * 18;
  for (const label of e.tech) {
    const w = Math.round(textW(label, 9) + 26);
    out.push(
      `<path d="${framePath(cx, cy, w, 21, 1, 2)}" fill="${t.panelEdge}"/>`,
      `<path d="${framePath(cx + 1, cy + 1, w - 2, 19, 1, 2)}" fill="${t.card}"/>`,
      `<rect x="${cx + 8}" y="${cy + 8.5}" width="4" height="4" fill="${accentCol}"/>`,
      `<text class="k" x="${cx + 16 + (w - 20) / 2}" y="${cy + 13.5}" text-anchor="middle" font-size="9" letter-spacing="0.4" fill="${t.ink}">${esc(label)}</text>`,
    );
    cx += w + 8;
  }

  return { out, bottom: cy + 22 };
}

function card(theme) {
  t = theme;
  const g = ensureGrid();
  const parts = [];

  /* Header: pixel briefcase badge + rasterised title + kicker + pixel chip */
  parts.push(
    expBadge(L, 26, t),
    gridRects(g.texts.experience, L + 66, 26, 3, t.ink, { delay: (c, r) => (c + r) * 0.005 }),
    `<rect x="${L + 66}" y="78" width="7" height="7" fill="${t.accent}">` +
      `<animate attributeName="opacity" values="1;.4;1" dur="2.8s" repeatCount="indefinite"/></rect>`,
    `<text class="k" x="${L + 80}" y="85" font-size="9.5" letter-spacing="1.2" fill="${t.accentText}">ROLES &amp; INTERNSHIPS · QUEST LOG</text>`,
  );

  const tag = `${EXPERIENCE.length} ROLES`;
  const tw = Math.round(textW(tag, 9.5) + 32);
  parts.push(
    `<path d="${framePath(R - tw, 30, tw, 26, 1, 2)}" fill="${t.panelEdge}"/>`,
    `<path d="${framePath(R - tw + 1, 31, tw - 2, 24, 1, 2)}" fill="${t.panel}"/>`,
    `<rect x="${R - tw + 10}" y="40" width="6" height="6" fill="${t.accent}"/>`,
    `<text class="k" x="${R - tw + 22 + (tw - 26) / 2}" y="46.5" text-anchor="middle" font-size="9.5" letter-spacing="0.8" fill="${t.ink}">${tag}</text>`,
  );

  parts.push(pixelRule(t, L, 102, USABLE));

  /* Animated pixel timeline spine */
  const firstY = TOP + 16;
  const lastY = TOP + (EXPERIENCE.length - 1) * STEP + 16;
  let idx = 0;
  for (let y = firstY; y <= lastY; y += 12) {
    const phase = (idx * 0.12).toFixed(2);
    parts.push(
      `<rect x="${SPINE_X}" y="${y}" width="3" height="7" fill="${t.accent}" opacity="0.25">` +
        `<animate attributeName="opacity" values="0.22;0.85;0.22" dur="2.8s" begin="${phase}s" repeatCount="indefinite"/>` +
        `</rect>`,
    );
    idx++;
  }

  const bottoms = [];
  EXPERIENCE.forEach((e, i) => {
    const y0 = TOP + i * STEP;
    const nodeY = y0 + 14;
    const col = ROLE_COLORS[i % ROLE_COLORS.length];

    if (e.current) {
      parts.push(
        `<rect x="${SPINE_X - 10}" y="${nodeY - 4}" width="23" height="23" fill="${col}" opacity=".20">` +
          `<animate attributeName="opacity" values="0.10;0.38;0.10" dur="2.2s" repeatCount="indefinite"/></rect>`,
      );
    }
    parts.push(
      `<path d="${framePath(SPINE_X - 6, nodeY, 15, 15, 1, 2)}" fill="${col}"/>`,
      `<path d="${framePath(SPINE_X - 2, nodeY + 4, 7, 7, 1, 2)}" fill="${t.card}"/>`,
    );

    const res = entry(CX0 + 16, y0 + 12, e, i, g, col);
    const boxH = res.bottom - y0 + 10;
    const delay = (0.06 * i).toFixed(2);

    parts.push(
      `<g class="px" style="animation-delay:${delay}s">`,
      panelBox(t, CX0 - 4, y0 - 2, R - (CX0 - 4), boxH),
      `<rect x="${CX0 - 2}" y="${y0 + 4}" width="4" height="${boxH - 12}" fill="${col}"/>`,
      ...res.out,
      `</g>`,
    );
    bottoms.push(y0 + boxH);
  });

  const H = Math.round(Math.max(...bottoms) + 28);

  const brackets =
    `<path d="M12 22V12H22M${W - 22} 12H${W - 12}V22M12 ${H - 22}V${H - 12}H22M${W - 22} ${H - 12}H${W - 12}V${H - 22}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  const desc = EXPERIENCE.map((e) => `${e.company} — ${e.position}, ${e.duration}. ${e.desc}`).join(" ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tex dex">
  <title id="tex">Experience</title>
  <desc id="dex">${esc(desc)}</desc>
  <defs>
    <radialGradient id="ex-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 60) scale(240 160)">
      <stop offset="0" stop-color="${t.accent}" stop-opacity="${t.key === "dark" ? ".14" : ".08"}"/>
      <stop offset="1" stop-color="${t.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="url(#ex-glow)"/>
  ${brackets}
  ${parts.join("\n  ")}
</svg>
`;
}

dualWrite("experience", card);

spliceREADME(
  "<!-- experience:begin -->",
  "<!-- experience:end -->",
  `<!-- experience:begin -->\n` +
    `<div align="center">\n\n` +
    `  <picture>\n` +
    `    <source media="(prefers-color-scheme: dark)" srcset="./assets/experience.svg" />\n` +
    `    <img src="./assets/experience.light.svg" width="100%" alt="${esc(
      "Experience timeline — " +
        EXPERIENCE.map((e) => `${e.position} at ${e.company} (${e.duration})`).join("; "),
    )}" />\n` +
    `  </picture>\n\n` +
    `</div>\n` +
    `<!-- experience:end -->`,
);
console.log("README experience section spliced");
