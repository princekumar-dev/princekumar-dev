/* Pixelated Journey Map Crest — converts build/journey-map.jpg into a
 * 156x104 full-color animated pixel-art SVG (crest.svg + crest.light.svg)
 * with staggered pixel-materialize reveal, an animated pixel traveler
 * moving along the S-curve path from START to FINISH, and pulsing sparks.
 *
 *   python build/pixelate-crest.py
 *   node build/pixel-crest.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  HERE,
  cardChrome,
  cardStyle,
  esc,
  spliceREADME,
  dualWrite,
} from "./pixel-kit.mjs";

const GRID = join(HERE, "crest-grid.json");
const SRC = join(HERE, "journey-map.jpg");
const PY = join(HERE, "pixelate-crest.py");

const newer = (a, b) => statSync(a).mtimeMs > statSync(b).mtimeMs;
if (!existsSync(GRID) || newer(SRC, GRID) || newer(PY, GRID)) {
  execFileSync("python", [PY], { stdio: "inherit" });
}

const { cols, rows, palette, bgMask, cells } = JSON.parse(readFileSync(GRID, "utf8"));

const P = 4; // 4px per pixel cell -> 624 x 416 inner artwork
const PAD = 8;
const W = cols * P + PAD * 2; // 640
const H = rows * P + PAD * 2; // 432

let seed = 0x517cc1b7;
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

function mapColor(cellPos, idx, t) {
  if (t.key === "dark" && bgMask[cellPos]) {
    const hex = palette[idx];
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    return r - g > 8 ? "#1F1F1F" : "#181818";
  }
  return palette[idx];
}

function pixelArtPaths(t) {
  const bucket = 0.06;
  const batches = new Map();

  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const pos = r * cols + c;
      const col = mapColor(pos, cells[pos], t);
      let run = 1;
      while (c + run < cols && mapColor(r * cols + c + run, cells[r * cols + c + run], t) === col && run < 6) run++;
      const d = 0.04 + (c / cols) * 0.55 + rnd() * 0.32;
      const b = Math.round(d / bucket);
      const key = `${col}|${b}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(`M${PAD + c * P} ${PAD + r * P}h${run * P}v${P}h${-run * P}Z`);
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
    .join("\n    ");
}

function buildCrest(t) {
  /* S-curve waypoints from START (top-left) to FINISH (bottom-right) */
  const pathPoints = [
    [98, 148],
    [145, 168],
    [196, 162], // Monitor
    [255, 142],
    [320, 122],
    [388, 118], // Server stack
    [438, 140],
    [432, 185],
    [372, 206],
    [322, 212], // AI Cloud
    [262, 224],
    [206, 260],
    [192, 310],
    [232, 352],
    [310, 366],
    [392, 344], // Trophy
    [462, 336],
    [522, 354], // Rocket FINISH
  ];
  const animValues = pathPoints.map(([x, y]) => `${x} ${y}`).join(";");

  const traveler =
    `<g>` +
    `<animateTransform attributeName="transform" type="translate" values="${animValues}" dur="8s" repeatCount="indefinite" calcMode="linear"/>` +
    `<rect x="-8" y="-8" width="16" height="16" fill="#6E6E6E" opacity="0.35">` +
    `<animate attributeName="opacity" values="0.2;0.55;0.2" dur="1.2s" repeatCount="indefinite"/></rect>` +
    `<rect x="-5" y="-5" width="10" height="10" fill="#171717"/>` +
    `<rect x="-3" y="-3" width="6" height="6" fill="#E4E4E4"/>` +
    `</g>`;

  /* Rocket exhaust & trophy pixel sparkles */
  const sparks =
    `<rect x="516" y="366" width="8" height="6" fill="#A6A6A6" opacity="0.85">` +
    `<animate attributeName="opacity" values="0.9;0.25;0.9" dur="0.7s" repeatCount="indefinite"/></rect>` +
    `<rect x="524" y="368" width="6" height="6" fill="#6E6E6E" opacity="0.85">` +
    `<animate attributeName="opacity" values="0.3;0.95;0.3" dur="0.7s" repeatCount="indefinite"/></rect>` +
    `<rect x="366" y="294" width="4" height="4" fill="#E4E4E4">` +
    `<animate attributeName="opacity" values="1;0.15;1" dur="1.8s" repeatCount="indefinite"/></rect>` +
    `<rect x="416" y="286" width="4" height="4" fill="#E4E4E4">` +
    `<animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite"/></rect>`;

  const brackets =
    `<path d="M12 22V12H22M${W - 22} 12H${W - 12}V22M12 ${H - 22}V${H - 12}H22M${W - 22} ${H - 12}H${W - 12}V${H - 22}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tcr dcr">
  <title id="tcr">Pixelated Technical Journey Map — Prince R</title>
  <desc id="dcr">${esc("Pixel-art S-curve technical journey map from START to FINISH with a developer character, code monitor, bug obstacles, servers, AI cloud, trophy, and launch rocket with an animated pixel traveler")}</desc>
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  <g>
    ${pixelArtPaths(t)}
    ${sparks}
    ${traveler}
  </g>
  ${brackets}
</svg>
`;
}

dualWrite("crest", buildCrest);

spliceREADME(
  "<!-- crest:begin -->",
  "<!-- crest:end -->",
  `<!-- crest:begin -->\n` +
    `<div align="center">\n` +
    `  <picture>\n` +
    `    <source media="(prefers-color-scheme: dark)" srcset="./assets/crest.svg" />\n` +
    `    <img src="./assets/crest.light.svg" width="640" alt="Animated pixel-art technical journey map from START to FINISH — Prince R" />\n` +
    `  </picture>\n` +
    `</div>\n` +
    `<!-- crest:end -->`,
);
console.log("README crest section spliced");
