/* Full-page screencapped in viewport-sized chunks: headless Chrome's
 * --screenshot only captures the window, and a README page is far taller
 * than the 7000px it will give us. We scroll by wrapping the page in a
 * fixed container and translating it, one screenshot per step.
 *   node build/chunks.mjs <page.html> <outPrefix> [chunkHeight] [width] */
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const [page = "page_light.html", prefix = "chunk", hS = "1600", wS = "960", scheme = "dark"] = process.argv.slice(2);
let src = readFileSync(join(HERE, page), "utf8");
/* force a colour scheme: GitHub's <picture> picks the variant from
   prefers-color-scheme, which headless Chrome will not move for us — so for
   a light sheet we simply drop the dark <source> and let the <img> stand */
if (scheme === "light") src = src.replace(/<source media="\(prefers-color-scheme: dark\)"[^>]*>\s*/g, "");
const H = Number(hS), W = Number(wS);

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

/* measure real height first: append a script to the page itself that writes
   the scrollHeight into <title>, then dump the DOM and read it back */
const measure = src.includes("</body>")
  ? src.replace("</body>", "<script>document.title=document.documentElement.scrollHeight</script></body>")
  : src + "<script>document.title=document.documentElement.scrollHeight</script>";
writeFileSync(join(HERE, "_measure.html"), measure);
const dom = await new Promise((res) => {
  const p = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run",
    "--virtual-time-budget=5000", "--dump-dom", pathToFileURL(join(HERE, "_measure.html")).href],
    { stdio: ["ignore", "pipe", "ignore"] });
  let out = "";
  p.stdout.on("data", (d) => (out += d));
  p.on("exit", () => res(out));
});
/* images inside GitHub's rendered HTML have no intrinsic height until they
   decode, so a DOM dump taken early reports a collapsed page — floor the
   measurement and let trailing blank chunks fall where they may */
const height = Math.max(Number(/<title>(\d+)<\/title>/.exec(dom)?.[1] || 0), 13500);
console.log(`page height ~${height}px (floored — images may not have been counted)`);

const steps = Math.ceil(height / H);
for (let i = 0; i < steps; i++) {
  const off = i * H;
  const html = `<!doctype html><meta charset="utf-8">
<style>html,body{margin:0;overflow:hidden}
#win{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden}
#shift{transform:translateY(${-off}px)}</style>
<div id="win"><div id="shift">${src}</div></div>
<script>
const AT = 6000;
document.querySelectorAll("svg").forEach(s => {
  try { s.pauseAnimations(); s.setCurrentTime(AT / 1000); } catch (e) {}
});
document.getAnimations().forEach(a => { try { a.currentTime = AT; a.pause(); } catch (e) {} });
addEventListener("load", () => {
  document.querySelectorAll("svg").forEach(s => {
    try { s.pauseAnimations(); s.setCurrentTime(AT / 1000); } catch (e) {}
  });
  document.getAnimations().forEach(a => { try { a.currentTime = AT; a.pause(); } catch (e) {} });
});
</script>`;
  writeFileSync(join(HERE, "_chunk.html"), html);
  const out = join(HERE, `${prefix}_${String(i).padStart(2, "0")}.png`);
  await new Promise((res) => {
    spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
      "--disable-lcd-text", "--force-color-profile=srgb", "--force-prefers-reduced-motion",
      `--screenshot=${out}`, `--window-size=${W},${H}`, "--virtual-time-budget=9000",
      pathToFileURL(join(HERE, "_chunk.html")).href], { stdio: "ignore" }).on("exit", res);
  });
  console.log(`${prefix}_${String(i).padStart(2, "0")}.png  (y=${off})`);
}
