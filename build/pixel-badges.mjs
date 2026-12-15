/* Custom pixel-art link buttons — replaces plain shields.io pills with
 * dual-theme (dark + light) staircase pixel buttons featuring custom
 * 8x8 pixel icons and Silkscreen typography.
 *
 *   node build/pixel-badges.mjs
 */
import {
  cardStyle,
  dualWrite,
  esc,
  framePath,
} from "./pixel-kit.mjs";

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

const ICONS = {
  portfolio: {
    rows: [
      "...WW...",
      "..WWWW..",
      "..WWWW..",
      ".WWWWWW.",
      ".WWWWWW.",
      "WWWWWWWW",
      "WWWWWWWW",
      "........",
    ],
    pal: { W: "#FAF8F3" },
  },
  github: {
    rows: [
      ".W....W.",
      ".WWWWWW.",
      "WW.WW.WW",
      "WWWWWWWW",
      ".WWWWWW.",
      "..WWWW..",
      ".W.WW.W.",
      "........",
    ],
    pal: { W: "#FAF8F3" },
  },
  linkedin: {
    rows: [
      "BBBBBBBB",
      "BWBBBBBB",
      "BBBBBBBB",
      "BW.BWWB.",
      "BW.BW.WB",
      "BW.BW.WB",
      "BW.BW.WB",
      "BBBBBBBB",
    ],
    pal: { B: "#3B82F6", W: "#FFFFFF" },
  },
  email: {
    rows: [
      "........",
      "RRRRRRRR",
      "RRWWWWWR",
      "RWRWWWRW",
      "RWWWRWWR",
      "RWWWWWW.",
      "RRRRRRRR",
      "........",
    ],
    pal: { R: "#CC785C", W: "#FAF8F3" },
  },
  sponsor: {
    rows: [
      "........",
      ".RR..RR.",
      "RRRRRRRR",
      "RRRRRRRR",
      ".RRRRRR.",
      "..RRRR..",
      "...RR...",
      "........",
    ],
    pal: { R: "#E11D48" },
  },
  coffee: {
    rows: [
      "..W..W..",
      "........",
      ".CCCCCC.",
      ".CCCCCC.",
      ".CCCCCCW",
      ".CCCCCCW",
      ".CCCCCC.",
      "........",
    ],
    pal: { C: "#E8A55A", W: "#CC785C" },
  },
  instagram: {
    rows: [
      ".RRRRRR.",
      "RYYYYYYR",
      "RYWWWWYR",
      "RYW..WYR",
      "RYWWWWYR",
      "RYYYYYYR",
      ".RRRRRR.",
      "........",
    ],
    pal: { R: "#CC785C", Y: "#E8A55A", W: "#FAF8F3" },
  },
};

const BUTTONS = [
  { slug: "btn-portfolio", label: "PORTFOLIO", icon: "portfolio", primary: true },
  { slug: "btn-github", label: "GITHUB", icon: "github", primary: true },
  { slug: "btn-linkedin", label: "LINKEDIN", icon: "linkedin" },
  { slug: "btn-email", label: "EMAIL", icon: "email" },
  { slug: "btn-sponsor", label: "SPONSOR", icon: "sponsor" },
  { slug: "btn-coffee", label: "COFFEE", icon: "coffee" },
  { slug: "btn-buymeacoffee", label: "BUY ME A COFFEE", icon: "coffee" },
  { slug: "btn-instagram", label: "INSTAGRAM", icon: "instagram" },
];

function buildButton(t, b) {
  const H = 34;
  const labelW = Math.round(b.label.length * 7.6);
  const W = 12 + 16 + 8 + labelW + 14;
  const fill = b.primary ? t.accent : t.panel;
  const edge = b.primary ? "#A9583E" : t.panelEdge;
  const textCol = b.primary ? "#FAF8F3" : t.ink;
  const iconSpec = ICONS[b.icon];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.label)}">
  <style>
${cardStyle()}
  </style>
  <path d="${framePath(2, 3, W - 2, H - 3, 1, 2)}" fill="${t.shadow[0]}" opacity="${t.shadow[1]}"/>
  <path d="${framePath(0, 0, W - 2, H - 3, 1, 2)}" fill="${edge}"/>
  <path d="${framePath(2, 2, W - 6, H - 7, 1, 2)}" fill="${fill}"/>
  ${sprite(iconSpec.rows, iconSpec.pal, 11, 8, 2)}
  <text class="k" x="${11 + 16 + 8}" y="20" font-size="10.5" letter-spacing="0.4" fill="${textCol}">${esc(b.label)}</text>
</svg>
`;
}

for (const b of BUTTONS) {
  dualWrite(b.slug, (t) => buildButton(t, b));
}
