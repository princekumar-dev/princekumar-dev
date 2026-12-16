/* Pixel divider — the rule between sections, drawn once for both themes.
 *
 * The old divider was a smooth gradient swoosh; this one is a staircase:
 * a coral diamond at the centre with wings that taper from three cells to
 * one as they fade outward, plus two loose sparks so the line reads as
 * something that *settled* rather than something printed. Every colour is
 * mid-warm, so the same file works on cream and on near-black — which is
 * why the README still references a single divider.svg five times over.
 *
 *   node build/pixel-divider.mjs
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ASSETS, assertClean } from "./pixel-kit.mjs";

const W = 1200;
const H = 24;
const CELL = 4;
const CX = W / 2;

const ACCENT = "#6E6E6E";
const SPARK = "#ADADAD";
const WING = "#959595";

/* the centre mark: a five-cell diamond, its heart one stop lighter */
const DIAMOND = ["..#..", ".###.", "#####", ".###.", "..#.."];

function diamond(x0, y0) {
  const out = [];
  DIAMOND.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch !== "#") return;
      const fill = r === 2 && c === 2 ? SPARK : ACCENT;
      out.push(`<rect x="${x0 + c * CELL}" y="${y0 + r * CELL}" width="${CELL}" height="${CELL}" fill="${fill}"/>`);
    });
  });
  return out.join("");
}

/* one wing: segments of six cells, pitch eight, height stepping down from
   three cells to one, opacity stepping down with it */
function wing(dir) {
  const out = [];
  const start = CX + dir * 14; // 14px clear of the diamond
  for (let i = 0; i < 15; i++) {
    const h = i < 4 ? 3 : i < 9 ? 2 : 1;
    const x = start + dir * (i * 8 * CELL) - (dir < 0 ? 6 * CELL : 0);
    const y = H / 2 - (h * CELL) / 2;
    const fill = i < 2 ? ACCENT : WING;
    const op = Math.max(0.16, 0.92 - i * 0.1).toFixed(2);
    out.push(
      `<rect x="${x}" y="${y}" width="${6 * CELL}" height="${h * CELL}" fill="${fill}" fill-opacity="${op}"/>`,
    );
  }
  return out.join("");
}

/* two loose sparks, mirrored — the detail that makes the rule feel placed */
const sparks =
  `<rect x="${CX - 4 * 8 * CELL + 2}" y="3" width="${CELL}" height="${CELL}" fill="${SPARK}" fill-opacity=".85"/>` +
  `<rect x="${CX + 4 * 8 * CELL + 14}" y="${H - 7}" width="${CELL}" height="${CELL}" fill="${SPARK}" fill-opacity=".7"/>`;

const svg = assertClean(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="presentation" aria-hidden="true">
  <rect x="${CX - 14 - 15 * 8 * CELL - 8}" y="0" width="1" height="0" fill="none"/>
  ${wing(-1)}
  ${wing(1)}
  ${diamond(CX - (5 * CELL) / 2, H / 2 - (5 * CELL) / 2)}
  ${sparks}
</svg>
`,
  "divider.svg",
);

writeFileSync(join(ASSETS, "divider.svg"), svg);
console.log(`divider.svg: ${svg.length} bytes`);
