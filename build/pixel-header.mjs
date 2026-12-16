/* The pixel banner: assets/header.svg (dark) + assets/header.light.svg.
 *
 * High-resolution (92x100) greyscale pixel-art portrait on the left with
 * theme-aware studio backdrop (neutral light in light, deep near-black with
 * a soft rim-glow in dark), and PRINCE R assembling from scattered pixels
 * on the right, framed with pixel-stepped staircase chips.
 *
 *   python build/pixelate.py
 *   node build/pixel-header.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FONT_CSS } from "./font-data.mjs";
import { HEADER } from "./copy.mjs";
import { framePath } from "./pixel-kit.mjs";
import { assertClean } from "./svg-check.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const W = 1200;
const H = 420;
const M = 76;

const GRID = join(HERE, "pixel-grid.json");
const SRC = join(ROOT, "me.jpeg");
const newer = (a, b) => statSync(a).mtimeMs > statSync(b).mtimeMs;
if (!existsSync(GRID) || newer(SRC, GRID) || newer(join(HERE, "pixelate.py"), GRID)) {
  execFileSync("python", [join(HERE, "pixelate.py")], { stdio: "inherit" });
}
const { photo, name } = JSON.parse(readFileSync(GRID, "utf8"));

const THEMES = {
  dark: {
    bg: ["#121212", "#191919", "#111111"],
    page: "#141414",
    name: "#F4F4F4",
    ink: "#C8C8C8",
    muted: "#8E8E8E",
    hair: "#3A3A3A",
    lit: "#EDEDED",
    litHi: "#FFFFFF",
    glow: "#EDEDED",
    ember: [".24", ".07"],
    emberWarm: ".07",
    chipFill: "#1E1E1E",
    chipEdge: "#3A3A3A",
    stroke: ["#FFFFFF", ".09"],
    frame: ["#3A3A3A", "1"],
    grain: ".025",
    border: ["#FFFFFF", ".085"],
    // Zone palettes: 0=bg, 1=hair/glasses, 2=skin, 3=shirt
    bgInner: "#232323",
    bgOuter: "#141414",
    hairRamp: ["#0E0E0E", "#1A1A1A", "#2A2A2A"],
    skinRamp: ["#383838", "#575757", "#787878", "#999999", "#B9B9B9"],
    shirtRamp: ["#676767", "#919191", "#C1C1C1"],
    desc:
      "Monochrome dark banner: a high-resolution greyscale pixel-art portrait on the left and PRINCE R assembling " +
      "from scattered pixels on the right, above the eyebrow, tagline and pixel stack chips",
  },
  light: {
    bg: ["#F4F4F4", "#FAFAFA", "#EDEDED"],
    page: "#F9F9F9",
    name: "#111111",
    ink: "#3D3D3D",
    muted: "#6A6A6A",
    hair: "#D6D6D6",
    lit: "#161616",
    litHi: "#000000",
    glow: "#9A9A9A",
    ember: [".10", ".04"],
    emberWarm: ".05",
    chipFill: "#F1F1F1",
    chipEdge: "#DCDCDC",
    stroke: ["#141414", ".10"],
    frame: ["#D0D0D0", "1"],
    grain: ".03",
    border: ["#141414", ".10"],
    bgInner: "#E5E5E5",
    bgOuter: "#F4F4F4",
    hairRamp: ["#131313", "#212121", "#323232"],
    skinRamp: ["#3A3A3A", "#595959", "#7B7B7B", "#9C9C9C", "#BCBCBC"],
    shirtRamp: ["#B9B9B9", "#D8D8D8", "#F1F1F1"],
    desc:
      "Monochrome light banner: a high-resolution greyscale pixel-art portrait on the left and PRINCE R assembling " +
      "from scattered pixels on the right, above the eyebrow, tagline and pixel stack chips",
  },
};

const PC = 3;                                   // 92x100 grid = 276x300 panel
const NC = 8;                                   // name cell
const photoW = photo.cols * PC;                 // 276
const photoH = photo.rows * PC;                 // 300
const photoX = M;
const RX = M + photoW + 48;                     // 400

const EYEBROW_Y = 82;
const nameY = 128;
const nameH = name.rows * NC;                   // 112
const tagY = nameY + nameH + 30;                // 270
const chipsY = tagY + 22;                       // 292
const chipsH = 30;
const photoY = Math.round((EYEBROW_Y + chipsY + chipsH) / 2 - photoH / 2);

if (RX + name.cols * NC > W - M) {
  throw new Error(`wordmark overruns the margin: ${RX + name.cols * NC} > ${W - M}`);
}

const chipBoxes = (() => {
  let x = RX;
  return HEADER.CHIPS.map((label) => {
    const w = Math.round(label.length * 7.6 + 38);
    const box = { x, w };
    x += w + 10;
    return box;
  });
})();
const EYEBROW_W = 36 + HEADER.EYEBROW_PLAIN.length * 9.75 + 24;

let seed = 0x9e3779b9;
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

/* Map a cell's zone + luminance to a concrete hex color */
function cellColor(T, c, r, lum, zone) {
  if (zone === 0) {
    // Radial studio backdrop with subtle ordered dither
    const dx = (c - photo.cols * 0.5) / (photo.cols * 0.55);
    const dy = (r - photo.rows * 0.42) / (photo.rows * 0.55);
    const dist = Math.hypot(dx, dy);
    const bayer = ((c & 1) ^ (r & 1)) * 0.14 - 0.07;
    return dist + bayer < 0.72 ? T.bgInner : T.bgOuter;
  }
  const t = Math.max(0, Math.min(1, lum / 255));
  const ramp = zone === 1 ? T.hairRamp : zone === 2 ? T.skinRamp : T.shirtRamp;
  // Normalize within each zone's typical luminance range for richer contrast
  const lo = zone === 1 ? 0.04 : zone === 2 ? 0.24 : 0.48;
  const hi = zone === 1 ? 0.30 : zone === 2 ? 0.76 : 0.92;
  const norm = Math.max(0, Math.min(1, (t - lo) / (hi - lo)));
  const idx = Math.min(ramp.length - 1, Math.floor(norm * (ramp.length - 0.001)));
  return ramp[idx];
}

/* Batch photo cells into <path> elements grouped by (color, delayBucket)
   to keep the 9,200-cell portrait crisp, fast, and compact. */
function photoRects(T) {
  const cols = photo.cols;
  const rows = photo.rows;
  const zones = photo.zone || new Array(cols * rows).fill(2);
  const colors = new Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    colors[i] = cellColor(T, c, r, photo.lum[i], zones[i]);
  }

  const bucket = 0.06;
  const batches = new Map(); // key: `${color}|${b}` -> subpaths[]

  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const col = colors[r * cols + c];
      let run = 1;
      while (c + run < cols && colors[r * cols + c + run] === col && run < 4) run++;
      const d = 0.04 + (c / cols) * 0.48 + rnd() * 0.34;
      const b = Math.round(d / bucket);
      const key = `${col}|${b}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(`M${photoX + c * PC} ${photoY + r * PC}h${run * PC}v${PC}h${-run * PC}Z`);
      c += run;
    }
  }

  return [...batches.entries()]
    .sort((a, b) => Number(a[0].split("|")[1]) - Number(b[0].split("|")[1]))
    .map(([key, paths]) => {
      const [col, b] = key.split("|");
      const delay = (Number(b) * bucket).toFixed(2);
      return `<path d="${paths.join("")}" fill="${col}" class="px" style="animation-delay:${delay}s"/>`;
    })
    .join("\n      ");
}

function nameRects(T) {
  const bucket = 0.05;
  const batches = new Map();
  for (const [c, r] of name.ink) {
    const d = 0.65 + rnd() * 0.85 + (c / name.cols) * 0.2;
    const b = Math.round(d / bucket);
    if (!batches.has(b)) batches.set(b, []);
    batches.get(b).push(`M${RX + c * NC} ${nameY + r * NC}h${NC}v${NC}h${-NC}Z`);
  }
  return [...batches.keys()]
    .sort((a, b) => a - b)
    .map((b) => {
      const delay = (b * bucket).toFixed(2);
      return `<path d="${batches.get(b).join("")}" fill="${T.name}" class="px" style="animation-delay:${delay}s"/>`;
    })
    .join("\n      ");
}

function pixelRule(T, x, y, w) {
  const out = [];
  const mid = x + w / 2;
  for (let cx = x; cx < x + w; cx += 14) {
    const seg = Math.min(10, x + w - cx);
    const d = Math.abs(cx + seg / 2 - mid) / (w / 2);
    const isCenter = d < 0.08;
    const op = isCenter ? "0.90" : Math.max(0.18, 0.85 - d * 0.72).toFixed(2);
    const fill = isCenter ? T.lit : T.hair;
    out.push(`<rect x="${cx}" y="${y}" width="${seg}" height="2" fill="${fill}" opacity="${op}"/>`);
  }
  return out.join("");
}

const FONT_CSS_SLIM = FONT_CSS.split("@font-face")
  .filter((s) => s.includes("'Inter'"))
  .map((s) => "@font-face" + s)
  .join("");

const PIXEL_CSS = `
      @keyframes px-in{from{opacity:0}to{opacity:1}}
      .px{animation:px-in .18s ease-out both}
      @media (prefers-reduced-motion:reduce){.px{animation:none}}`;

function build(theme) {
  const T = THEMES[theme];
  const [g0, g1, g2] = T.bg;
  const [e0, e1] = T.ember;
  const [fr, fro] = T.frame;
  const [bd, bdo] = T.border;

  const cursorX = RX + name.cols * NC + 14;
  const cursorY = nameY + nameH - 12;

  /* 4 terracotta pixel corner brackets around portrait */
  const px0 = photoX - 4;
  const py0 = photoY - 4;
  const pw0 = photoW + 8;
  const ph0 = photoH + 8;
  const brackets =
    `<path d="M${px0} ${py0 + 12}V${py0}H${px0 + 12}M${px0 + pw0 - 12} ${py0}H${px0 + pw0}V${py0 + 12}` +
    `M${px0} ${py0 + ph0 - 12}V${py0 + ph0}H${px0 + 12}M${px0 + pw0 - 12} ${py0 + ph0}H${px0 + pw0}V${py0 + ph0 - 12}" ` +
    `stroke="${T.lit}" stroke-width="2.5" stroke-linecap="square" fill="none"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" role="img" aria-labelledby="ttl dsc">
  <title id="ttl">Prince R — B.Tech in Artificial Intelligence &amp; Data Science</title>
  <desc id="dsc">${T.desc}</desc>

  <defs>
    <style>
      ${FONT_CSS_SLIM}
      .b{font-family:Inter, ui-sans-serif, system-ui, sans-serif;font-kerning:normal;text-rendering:optimizeLegibility}${PIXEL_CSS}
    </style>

    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="420" gradientUnits="userSpaceOnUse">
      <stop offset="0"   stop-color="${g0}"/>
      <stop offset=".5"  stop-color="${g1}"/>
      <stop offset="1"   stop-color="${g2}"/>
    </linearGradient>

    <radialGradient id="ember" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"
                    gradientTransform="translate(948 208) scale(330 300)">
      <stop offset="0"   stop-color="${T.glow}" stop-opacity="${e0}"/>
      <stop offset=".46" stop-color="${T.glow}" stop-opacity="${e1}"/>
      <stop offset="1"   stop-color="${T.glow}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="emberWarm" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"
                    gradientTransform="translate(300 380) scale(420 210)">
      <stop offset="0"   stop-color="#AEAEAE" stop-opacity="${T.emberWarm}"/>
      <stop offset="1"   stop-color="#AEAEAE" stop-opacity="0"/>
    </radialGradient>

    <filter id="soft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="34"/>
    </filter>

    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>

    <clipPath id="frame"><path d="${framePath(0, 0, W, H, 4, 4)}"/></clipPath>
    <clipPath id="portraitClip"><rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}"/></clipPath>
  </defs>

  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>

    <g filter="url(#soft)">
      <rect width="${W}" height="${H}" fill="url(#ember)">
        <animate attributeName="opacity" values=".62;.95;.62" dur="13s" repeatCount="indefinite"/>
      </rect>
      <rect width="${W}" height="${H}" fill="url(#emberWarm)"/>
    </g>

    <!-- high-res colored pixel portrait -->
    <g>
      <rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" fill="${T.bgOuter}"/>
      <g clip-path="url(#portraitClip)">
        ${photoRects(T)}
      </g>
      <rect x="${photoX - 1}" y="${photoY - 1}" width="${photoW + 2}" height="${photoH + 2}" fill="none" stroke="${fr}" stroke-opacity="${fro}" stroke-width="2"/>
      ${brackets}
    </g>

    <!-- pixel-stepped eyebrow -->
    <g>
      <path d="${framePath(RX, EYEBROW_Y, Math.round(EYEBROW_W), 30, 1, 2)}" fill="${T.chipEdge}"/>
      <path d="${framePath(RX + 1, EYEBROW_Y + 1, Math.round(EYEBROW_W) - 2, 28, 1, 2)}" fill="${T.chipFill}"/>
      <rect x="${RX + 14}" y="${EYEBROW_Y + 11}" width="8" height="8" fill="${T.lit}">
        <animate attributeName="opacity" values="1;.35;1" dur="2.8s" repeatCount="indefinite"/>
      </rect>
      <text class="b" x="${RX + 32}" y="${EYEBROW_Y + 19.5}" font-size="11.5" font-weight="600" letter-spacing="2.0" fill="${T.muted}">${HEADER.EYEBROW}</text>
    </g>

    <!-- wordmark, assembling + blinking pixel cursor -->
    <g>
      ${nameRects(T)}
      <rect x="${cursorX}" y="${cursorY}" width="12" height="10" fill="${T.lit}">
        <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.1s" repeatCount="indefinite"/>
      </rect>
    </g>

    <!-- punchline -->
    <text class="b" x="${RX}" y="${tagY}" font-size="18.5" font-weight="400" fill="${T.muted}" letter-spacing=".15">
      ${HEADER.TAGLINE}
    </text>

    <!-- pixel-stepped stack chips -->
    <g class="b" font-size="12" font-weight="500" letter-spacing=".4">
      ${chipBoxes
      .map(
        (b) =>
          `<path d="${framePath(b.x, chipsY, b.w, chipsH, 1, 2)}" fill="${T.chipEdge}"/>` +
          `<path d="${framePath(b.x + 1, chipsY + 1, b.w - 2, chipsH - 2, 1, 2)}" fill="${T.chipFill}"/>` +
          `<rect x="${b.x + 11}" y="${chipsY + 13}" width="4" height="4" fill="${T.lit}"/>`,
      )
      .join("\n      ")}
      ${HEADER.CHIPS.map(
        (label, i) =>
          `<text x="${chipBoxes[i].x + 22 + (chipBoxes[i].w - 26) / 2}" y="${chipsY + 19.5}" text-anchor="middle" fill="${T.ink}">${label}</text>`,
      ).join("\n      ")}
    </g>

    <!-- pixel-dashed bottom rule -->
    <g>${pixelRule(T, M, 368, W - M * 2)}</g>

    <rect width="${W}" height="${H}" filter="url(#grain)" opacity="${T.grain}"/>
  </g>

  <path d="${framePath(1, 1, W - 2, H - 2, 4, 4)}" fill="none" stroke="${bd}" stroke-opacity="${bdo}" stroke-width="1.5"/>
</svg>
`;
  return svg;
}

for (const theme of ["dark", "light"]) {
  const svg = build(theme);
  const file = theme === "light" ? "header.light.svg" : "header.svg";
  writeFileSync(join(ROOT, "assets", file), assertClean(svg, file));
  console.log(`${file} bytes:`, svg.length);
}
