/* One-shot: rewrite every #rrggbb in the pixel generators as the grey with
 * the same perceived luminance. Contrast relationships are preserved exactly,
 * so the artwork keeps its structure — only the hue is removed.
 *   node build/_mono.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const lum = (r, g, b) => Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);

const toGrey = (hex) => {
  const n = parseInt(hex, 16);
  const v = lum((n >> 16) & 255, (n >> 8) & 255, n & 255);
  const s = v.toString(16).toUpperCase().padStart(2, "0");
  return `#${s}${s}${s}`;
};

const files = process.argv.slice(2);
let changed = 0;
for (const f of files) {
  const path = join(HERE, f);
  const src = readFileSync(path, "utf8");
  let hits = 0;
  const out = src.replace(/#([0-9a-fA-F]{6})\b/g, (m, hex) => {
    const g = toGrey(hex);
    if (g.toLowerCase() !== m.toLowerCase()) hits++;
    return g;
  });
  if (out !== src) {
    writeFileSync(path, out);
    changed++;
  }
  console.log(`${f}: ${hits} colour(s) neutralised`);
}
console.log(`${changed} file(s) written`);
