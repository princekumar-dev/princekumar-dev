/* Render all cached devicon SVGs onto a 5x4 128x128 sprite sheet PNG
 * so pixelate-icons.py can downsample them into crisp 16x16 pixel-art logos.
 *
 *   node build/rasterize-icons.mjs
 */
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { STACK } from "./copy.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CELL = 128;
const COLS = 5;

const items = STACK.groups.flatMap((g) => g.items).filter((i) => !i.custom);
const ROWS = Math.ceil(items.length / COLS);

const cells = items
  .map((item, idx) => {
    const slug = item.devicon || item.slug;
    let svg = readFileSync(join(HERE, "icons", `${slug}.svg`), "utf8");
    // Scope IDs so gradients don't collide across icons
    svg = svg
      .replace(/\sid="([^"]+)"/g, (_, id) => ` id="i${idx}-${id}"`)
      .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#i${idx}-${id})`)
      .replace(/href="#([^"]+)"/g, (_, id) => `href="#i${idx}-${id}"`);
    return `<div class="cell" data-slug="${item.slug}">${svg}</div>`;
  })
  .join("\n");

const html = `<!doctype html><meta charset="utf-8">
<style>
  body { margin: 0; background: #F7F3EC; }
  .grid { display: grid; grid-template-columns: repeat(${COLS}, ${CELL}px); width: ${COLS * CELL}px; }
  .cell { width: ${CELL}px; height: ${CELL}px; display: flex; align-items: center; justify-content: center; background: #F7F3EC; }
  .cell svg { width: 96px; height: 96px; display: block; }
</style>
<div class="grid">${cells}</div>`;

const htmlPath = join(HERE, "_icons_sheet.html");
const pngPath = join(HERE, "_icons_sheet.png");
writeFileSync(htmlPath, html);
writeFileSync(join(HERE, "_icons_order.json"), JSON.stringify(items.map((i) => i.slug)));

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
await new Promise((res) => {
  spawn(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--hide-scrollbars",
      `--screenshot=${pngPath}`,
      `--window-size=${COLS * CELL},${ROWS * CELL}`,
      "--virtual-time-budget=1500",
      pathToFileURL(htmlPath).href,
    ],
    { stdio: "ignore" },
  ).on("exit", res);
});
console.log(`_icons_sheet.png written (${items.length} icons, ${COLS * CELL}x${ROWS * CELL})`);
