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
    pal: { B: "#6C665C", W: "#FAF8F3" },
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
    pal: { R: "#CC785C" },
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
    pal: { C: "#8E8B82", W: "#CC785C" },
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
    pal: { R: "#8E8B82", Y: "#B9B2A6", W: "#FAF8F3" },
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

const NAV_TABS = [
  { slug: "nav-about", label: "01 ABOUT" },
  { slug: "nav-projects", label: "02 PROJECTS" },
  { slug: "nav-stack", label: "03 STACK" },
  { slug: "nav-experience", label: "04 EXPERIENCE" },
  { slug: "nav-analytics", label: "05 ANALYTICS" },
  { slug: "nav-connect", label: "06 CONNECT" },
];

function buildNavTab(t, tab) {
  const H = 24;
  const W = Math.round(tab.label.length * 7.2 + 28);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tab.label)}">
  <style>
${cardStyle()}
  </style>
  <path d="${framePath(0, 0, W, H, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(1, 1, W - 2, H - 2, 1, 2)}" fill="${t.panel}"/>
  <rect x="8" y="10" width="4" height="4" fill="${t.accent}"/>
  <text class="k" x="17" y="15.5" font-size="9" letter-spacing="0.4" fill="${t.ink}">${esc(tab.label)}</text>
</svg>
`;
}

for (const tab of NAV_TABS) {
  dualWrite(tab.slug, (t) => buildNavTab(t, tab));
}
