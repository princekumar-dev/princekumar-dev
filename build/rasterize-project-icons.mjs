/* Rasterize LogiPilot & BusyBot app-icon tiles onto a 2x1 128x128 sheet
 * so pixelate-project-icons.py can convert them + mseclogo.png into 16x16
 * pixel-art logos for build/pixel-projects.mjs.
 *
 *   node build/rasterize-project-icons.mjs
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const LOGIPILOT = `<svg viewBox="0 0 128 128" width="128" height="128" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCE8E4"/><stop offset="1" stop-color="#F6C6BE"/></linearGradient></defs>
  <rect width="128" height="128" fill="url(#g1)"/>
  <g transform="translate(16 16) scale(4)" fill="none" stroke="#DD5F55" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 2.9 4.6 5.7v6.1c0 4.4 3.1 8.1 7.4 9.8 4.3-1.7 7.4-5.4 7.4-9.8V5.7L12 2.9Z"/>
    <path d="M8.8 8.7v6.4h3.1"/>
    <path d="M13.7 15.1V8.7h2.1a2.25 2.25 0 0 1 0 4.5h-2.1"/>
  </g>
</svg>`;

const BUSYBOT = `<svg viewBox="0 0 128 128" width="128" height="128" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FE39B"/><stop offset="1" stop-color="#2BB65C"/></linearGradient></defs>
  <rect width="128" height="128" fill="url(#g2)"/>
  <g transform="translate(16 16) scale(4)" fill="none" stroke="#0E1F16" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <rect x="4.3" y="8.7" width="15.4" height="11.2" rx="3.2"/>
    <path d="M12 5.6v3.1"/>
    <circle cx="12" cy="4.2" r="1.5"/>
    <circle cx="9.4" cy="13.7" r="1.25" fill="#0E1F16" stroke="none"/>
    <circle cx="14.6" cy="13.7" r="1.25" fill="#0E1F16" stroke="none"/>
    <path d="M9.9 17.2h4.2"/>
  </g>
</svg>`;

const html = `<!doctype html><meta charset="utf-8">
<style>body{margin:0;display:flex;width:256px;height:128px}</style>
${LOGIPILOT}${BUSYBOT}`;

const htmlPath = join(HERE, "_proj_icons.html");
const pngPath = join(HERE, "_proj_icons.png");
writeFileSync(htmlPath, html);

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
      "--window-size=256,128",
      "--virtual-time-budget=1200",
      pathToFileURL(htmlPath).href,
    ],
    { stdio: "ignore" },
  ).on("exit", res);
});
console.log("_proj_icons.png written (256x128)");
