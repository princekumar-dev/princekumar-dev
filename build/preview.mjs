/* Header preview shooter: freezes BOTH clocks — SMIL via setCurrentTime, CSS
 * via the Web Animations API — so the screenshot lands on a chosen frame of
 * the pixel reveal instead of a random one.
 *   node build/preview.mjs <dark|light> <out.png> [atMs] [width]
 * atMs 0 shows the pre-reveal state, ~600 mid-photo, 2500 fully formed. */
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const [theme = "light", out = "preview.png", atMs = "3000", width = "0", fileArg = ""] = process.argv.slice(2);
if (!["dark", "light"].includes(theme)) {
  console.error("usage: node build/preview.mjs <dark|light> <out.png> [atMs] [width] [asset.svg]");
  process.exit(1);
}
const file = fileArg || (theme === "dark" ? "header.svg" : "header.light.svg");
const svg = readFileSync(join(ROOT, "assets", file), "utf8");

/* intrinsic size, so any asset lands at its own aspect unless width is forced */
const vb = /\bviewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
const IW = vb ? Number(vb[1]) : 1200;
const IH = vb ? Number(vb[2]) : 420;
const w = Number(width);
const PW = w || Math.min(IW, 1200);
const PH = Math.round((PW * IH) / IW);
const html = `<!doctype html><meta charset="utf-8">
<style>body{margin:0;background:${theme === "dark" ? "#181715" : "#FAF9F5"}}
svg{display:block;width:${PW}px;height:${PH}px}</style>
${svg}
<script>
const AT = ${Number(atMs)};
const apply = () => {
  document.querySelectorAll("svg").forEach(s => {
    try { s.pauseAnimations(); s.setCurrentTime(AT / 1000); } catch (e) {}
  });
  document.getAnimations().forEach(a => {
    try { a.currentTime = AT; a.pause(); } catch (e) {}
  });
};
apply();
addEventListener("load", apply);
</script>`;
const htmlPath = join(HERE, "_preview.html");
writeFileSync(htmlPath, html);

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const png = join(HERE, out);
await new Promise((res) => {
  spawn(CHROME, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
    `--screenshot=${png}`, `--window-size=${PW + 20},${PH + 20}`,
    "--virtual-time-budget=2500",
    pathToFileURL(htmlPath).href,
  ], { stdio: "ignore" }).on("exit", res);
});
console.log(`${out} written (${PW}x${PH} @ ${atMs}ms)`);
