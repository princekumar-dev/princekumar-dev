/* Shared pixel design system — one place where the pixel theme is defined,
 * so the header, the gallery, the cards and the divider cannot drift apart.
 *
 * Everything this kit emits obeys four rules:
 *   1. shapes sit on a 2px grid; corners are staircases, never radii;
 *   2. colour comes from the theme tokens + the seven-stop warm ramp —
 *      the same ramp the banner portrait is quantised against;
 *   3. every animated element's base state is *visible* (fill:both starts at
 *      opacity 1 only if the keyframe says so — ours starts at 0 but the
 *      class is applied only when motion is allowed... see revealCSS), so a
 *      static renderer shows the finished artwork, not an empty box;
 *   4. builds are deterministic: one seeded RNG per file, byte-identical
 *      output across runs, reviewable diffs.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ABOUT, ANALYTICS, EXPERIENCE, HEADER, PROJECTS, STACK } from "./copy.mjs";
import { FONT_CSS as CARD_FONT_CSS } from "./font-data-cards.mjs";
import { assertClean, esc } from "./svg-check.mjs";

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, "..");
export const ASSETS = join(ROOT, "assets");

/* ------------------------------------------------------------------ *
 * Themes — the two README worlds. Cards are self-contained SVGs, so
 * every colour they need is a token here rather than an inherited one.
 *
 * The palette is strictly achromatic: every value is R=G=B, so hierarchy
 * is carried by tone alone. `accent` is the strongest mark in each theme
 * (near-black on paper, near-white on ink) and `onAccent` is what sits on
 * top of it — primary buttons, the flagship badge, glyphs — so a solid
 * accent fill never has to guess what colour its label is.
 * ------------------------------------------------------------------ */
export const THEMES = {
  light: {
    key: "light",
    card: "#FCFCFC",
    cardEdge: "#DEDEDE",
    panel: "#F1F1F1",
    panelEdge: "#DEDEDE",
    tile: "#F3F3F3",          // icon tiles: light in both themes
    ink: "#121212",
    text: "#4C4C4C",
    muted: "#7A7A7A",
    faint: "#ABABAB",
    rule: "#E9E9E9",
    accent: "#161616",
    accentText: "#3F3F3F",
    onAccent: "#FAFAFA",
    accentEdge: "#000000",
    shadow: ["#4A4A4A", ".16"],
    ramp: ["#111111", "#333333", "#5C5C5C", "#878787", "#B0B0B0", "#D6D6D6", "#F2F2F2"],
    gamma: 1,
    desc: "pixel-art light",
  },
  dark: {
    key: "dark",
    card: "#171717",
    cardEdge: "#333333",
    panel: "#1E1E1E",
    panelEdge: "#333333",
    tile: "#F2F2F2",
    ink: "#F4F4F4",
    text: "#C6C6C6",
    muted: "#8A8A8A",
    faint: "#646464",
    rule: "#292929",
    accent: "#EDEDED",
    accentText: "#BDBDBD",
    onAccent: "#141414",
    accentEdge: "#C4C4C4",
    shadow: ["#000000", ".40"],
    ramp: ["#0E0E0E", "#242424", "#3F3F3F", "#636363", "#878787", "#ABABAB", "#CFCFCF"],
    gamma: 1.3,
    desc: "pixel-art dark",
  },
};

/* perceived luminance of a #rrggbb, 0..1 — enough to place a colour on a
   monotone warm ramp without pulling in a colour-managed pipeline */
export const lumOf = (hex) =>
  (0.2126 * parseInt(hex.slice(1, 3), 16) +
    0.7152 * parseInt(hex.slice(3, 5), 16) +
    0.0722 * parseInt(hex.slice(5, 7), 16)) / 255;

/* one seeded clock per file: byte-identical output, reviewable diffs */
export const makeRng = (seed = 0x9e3779b9) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/* ------------------------------------------------------------------ *
 * Motion — CSS drives the pixel reveal because SMIL cannot stagger
 * per-element delays; SMIL is left alone for ambient glows. `fill:both`
 * holds each element at the keyframe's `from` state until its delay
 * elapses, then plays once. When the animation is absent entirely —
 * prefers-reduced-motion, or a renderer that strips CSS — the base state
 * is simply visible, so the artwork always resolves to its finished form.
 * ------------------------------------------------------------------ */
export const revealCSS = () => `
      @keyframes px-in{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}
      .px{animation:px-in .28s cubic-bezier(.22,1,.36,1) both}
      @media (prefers-reduced-motion:reduce){.px{animation:none}}`;

/* ------------------------------------------------------------------ *
 * Geometry — staircases, not radii.
 * ------------------------------------------------------------------ */
/** Rectangle whose corners are n t-step staircases (default 3×2px = 6px cut).
 *  Returned as an SVG path `d`. */
export function framePath(x, y, w, h, t = 2, n = 3) {
  const c = t * n;
  const p = [];
  const stair = (ax, ay, bx, by) => {
    const dx = Math.sign(bx - ax);
    const dy = Math.sign(by - ay);
    for (let i = 1; i <= n; i++) {
      p.push(`${ax + dx * t * i},${ay + dy * t * (i - 1)}`);
      p.push(`${ax + dx * t * i},${ay + dy * t * i}`);
    }
  };
  p.push(`${x + c},${y}`);
  p.push(`${x + w - c},${y}`);
  stair(x + w - c, y, x + w, y + c);
  p.push(`${x + w},${y + h - c}`);
  stair(x + w, y + h - c, x + w - c, y + h);
  p.push(`${x + c},${y + h}`);
  stair(x + c, y + h, x, y + h - c);
  p.push(`${x},${y + c}`);
  stair(x, y + c, x + c, y);
  return `M${p.join("L")}Z`;
}

/* ------------------------------------------------------------------ *
 * Card chrome — every card is the same three-layer sandwich: a hard
 * block shadow offset down-right, a 2px staircase border, then the
 * face inset by that border. No strokes, no radii, no filters: the
 * shadow is a shape, which is what keeps it crisp at any zoom.
 * ------------------------------------------------------------------ */
export function cardChrome(t, W, H, off = 5) {
  return (
    `<path d="${framePath(3, off, W, H)}" fill="${t.shadow[0]}" opacity="${t.shadow[1]}"/>` +
    `<path d="${framePath(0, 0, W, H)}" fill="${t.cardEdge}"/>` +
    `<path d="${framePath(2, 2, W - 4, H - 4)}" fill="${t.card}"/>`
  );
}

/** an inset surface (stat panel, chart well) in the same staircase grammar */
export function panelBox(t, x, y, w, h) {
  return (
    `<path d="${framePath(x, y, w, h)}" fill="${t.panelEdge}"/>` +
    `<path d="${framePath(x + 2, y + 2, w - 4, h - 4)}" fill="${t.panel}"/>`
  );
}

/** a chip: the same staircase at 2px scale, for counters and tags */
export function chip(t, x, y, w, h, fill, opacity) {
  return (
    `<path d="${framePath(x, y, w, h, 1, 2)}" fill="${fill}"` +
    (opacity !== undefined ? ` opacity="${opacity}"` : "") +
    `/>`
  );
}

/** a rule made of pixels: dashes that thin out toward the ends, so the
 *  divider reads as something assembled rather than drawn */
export function pixelRule(t, x, y, w) {
  const out = [];
  const mid = x + w / 2;
  for (let cx = x; cx < x + w; cx += 14) {
    const seg = Math.min(10, x + w - cx);
    const d = Math.abs(cx + seg / 2 - mid) / (w / 2);
    const op = Math.max(0.18, 1 - d * 0.9).toFixed(2);
    out.push(`<rect x="${cx}" y="${y}" width="${seg}" height="2" fill="${t.faint}" opacity="${op}"/>`);
  }
  return out.join("");
}

/** the square pip that opens every eyebrow on every card */
export function eyebrow(t, x, y, label, fill) {
  return (
    `<rect x="${x}" y="${y - 7}" width="7" height="7" fill="${fill ?? t.accent}"/>` +
    `<text class="k" x="${x + 14}" y="${y}" font-size="9.5" font-weight="600" ` +
    `letter-spacing="1.15" fill="${t.muted}">${esc(label)}</text>`
  );
}

/** the standard card <style>: embedded pixel faces + the pixel reveal */
export const cardStyle = () =>
  `  ${CARD_FONT_CSS}` +
  `\n  .k{font-family:'Silkscreen','Pixelify Sans',monospace;font-weight:400}` +
  `\n  .b{font-family:'Pixelify Sans','Silkscreen',monospace;font-weight:400}` +
  `\n  .l{font-family:'Pixelify Sans','Silkscreen',monospace;font-weight:600}` +
  `\n${revealCSS()}`;

/** write a card in both themes under the header's naming convention:
 *  `name.svg` is dark, `name.light.svg` is light. */
export function dualWrite(name, build) {
  mkdirSync(ASSETS, { recursive: true });
  let bytes = 0;
  for (const key of ["dark", "light"]) {
    const t = THEMES[key];
    const svg = assertClean(build(t), key === "dark" ? `${name}.svg` : `${name}.light.svg`);
    const file = join(ASSETS, key === "dark" ? `${name}.svg` : `${name}.light.svg`);
    writeFileSync(file, svg);
    bytes += svg.length;
  }
  console.log(`${name}: ${THEMES.dark.desc} + ${THEMES.light.desc}, ${Math.round(bytes / 1024)} KB total`);
  return bytes;
}

/* ------------------------------------------------------------------ *
 * Pixel grids → rects. Horizontal runs cap at `cap` cells so the reveal
 * reads as pixels landing rather than as stripes wiping across (the same
 * reason the banner caps photo runs at four).
 * ------------------------------------------------------------------ */
export function gridRects(grid, x, y, cell, fill, opts = {}) {
  const { cap = 4, delay = () => 0, cls = "px", opacity = null, bucket = 0.06 } = opts;
  const { cols, rows, ink } = grid;
  const lit = new Set(ink.map(([c, r]) => r * cols + c));

  /* collect runs, then batch them by reveal step: one <path> with a subpath
     per run instead of one <rect> per run. A rasterised headline is several
     hundred cells; as rects that is 40 KB of the README's image budget, as
     bucketed paths it is a fifth of that and the stagger still reads. */
  const batches = new Map();
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (!lit.has(r * cols + c)) { c++; continue; }
      let run = 1;
      while (c + run < cols && lit.has(r * cols + c + run) && run < cap) run++;
      const key = Math.round((+delay(c, r) || 0) / bucket);
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(`M${x + c * cell} ${y + r * cell}h${run * cell}v${cell}h${-run * cell}Z`);
      c += run;
    }
  }

  return [...batches.keys()]
    .sort((a, b) => a - b)
    .map((key) => {
      const d = (key * bucket).toFixed(2);
      return (
        `<path d="${batches.get(key).join("")}" fill="${fill}" class="${cls}" ` +
        `style="animation-delay:${d}s"` +
        (opacity !== null ? ` opacity="${opacity}"` : "") +
        `/>`
      );
    })
    .join("");
}

/** Width a grid occupies at `cell` px per cell. */
export const gridWidth = (grid, cell, gap = 0) => grid.cols * cell + gap;

/** Big numbers composed from the digit grids — monospaced by construction,
 *  so a live counter (profile views) can be set in pixels too. */
export function digitRects(digits, value, x, y, cell, fill, opts = {}) {
  const gap = opts.gap ?? cell;
  const parts = [];
  let cx = x;
  for (const ch of String(value)) {
    if (ch < "0" || ch > "9") { cx += cell * 2; continue; }
    const g = digits[+ch];
    parts.push(gridRects(g, cx, y, cell, fill, opts));
    cx += g.cols * cell + gap;
  }
  return { parts: parts.join(""), width: cx - gap - x };
}

/* ------------------------------------------------------------------ *
 * Grids — photo, wordmark, card titles and digits all come from
 * pixelate.py (PIL rasterises; Python owns everything image-shaped).
 * The manifest keeps copy.mjs the single source of truth for strings.
 * ------------------------------------------------------------------ */
export function ensureGrid() {
  const manifest = {
    texts: {
      about: { text: "About Me", rows: 12 },
      experience: { text: "Experience", rows: 12 },
      stack: { text: STACK.title, rows: 12 },
      analytics: { text: ANALYTICS.title, rows: 12 },
      /* project titles sit in a 296px card at cell 2 → 20px tall */
      ...Object.fromEntries(PROJECTS.map((p) => [p.slug, { text: p.name, rows: 10 }])),
      /* role headlines on the experience timeline: cell 2 → 20px */
      ...Object.fromEntries(EXPERIENCE.map((x, i) => [`x${i}`, { text: x.company, rows: 10 }])),
    },
  };
  const mjson = JSON.stringify(manifest);
  const mpath = join(HERE, "_text-manifest.json");
  const gpath = join(HERE, "pixel-grid.json");
  const src = join(ROOT, "me.jpeg");
  const py = join(HERE, "pixelate.py");

  const stale =
    !existsSync(gpath) ||
    !existsSync(mpath) ||
    readFileSync(mpath, "utf8") !== mjson ||
    statSync(src).mtimeMs > statSync(gpath).mtimeMs ||
    statSync(py).mtimeMs > statSync(gpath).mtimeMs ||
    (existsSync(mpath) && statSync(mpath).mtimeMs > statSync(gpath).mtimeMs);

  if (stale) {
    writeFileSync(mpath, mjson);
    execFileSync("python", [py, mpath], { stdio: "inherit" });
  }
  return JSON.parse(readFileSync(gpath, "utf8"));
}

/* ------------------------------------------------------------------ *
 * Icons — vendored devicon marks, unwrapped into scoped <g>s (ids are
 * document-global; nested <svg> clips its viewport). Placement happens
 * in the caller by wrapping this in a translate.
 * ------------------------------------------------------------------ */
const SOURCES = (slug) => {
  const base = `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}`;
  if (slug === "flask") {
    return [`${base}/flask-original.svg`, "https://cdn.simpleicons.org/flask/9A948A"];
  }
  /* devicon's penguin is 193 KB of hand-traced detail — at 40px on a tile
     none of it survives, so linux takes the single-path monochrome mark
     instead, the same treatment the GitHub octocat already gets */
  if (slug === "linux") return ["https://cdn.simpleicons.org/linux/2B2822"];
  /* most marks ship as `-original`; a few (AWS) only exist as a wordmark */
  const names =
    slug === "amazonwebservices"
      ? ["amazonwebservices-original-wordmark", "amazonwebservices-plain-wordmark", "amazonwebservices-original"]
      : [`${slug}-original`, `${slug}-plain`];
  return names.map((n) => `${base}/${n}.svg`);
};

/* devicon files arrive with comments and one-tag-per-line formatting; none of
   it survives into the card, and it is the difference between a 55 KB and a
   90 KB stack section */
const minify = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

const ICONS = join(HERE, "icons");

export async function grabIcon(slug) {
  const cached = join(ICONS, `${slug}.svg`);
  try {
    const text = readFileSync(cached, "utf8").trim();
    if (/^<svg[\s>]/.test(text)) return text;
  } catch { /* not cached — fetch */ }
  for (const url of SOURCES(slug)) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "readme-build" } });
      if (!res.ok) continue;
      const text = minify(await res.text());
      if (!/^<svg[\s>]/.test(text)) continue;
      writeFileSync(cached, text + "\n");
      console.log(`  cached ${slug}.svg`);
      return text;
    } catch { /* next source */ }
  }
  throw new Error(`could not fetch an icon for "${slug}"`);
}

/** Optical-fit multipliers: devicon shares one 128 grid but not one optical
 *  size — squares come down, padded marks go up (measured on the contact
 *  sheet the original stack card used). */
const FIT = {
  typescript: 0.90, javascript: 0.90, python: 1.04, java: 1.02, react: 1.12,
  nextjs: 0.92, tailwindcss: 1.12, html5: 0.96, css3: 0.96, nodejs: 0.96,
  mongodb: 0.96, express: 1.00, postgresql: 0.96, mysql: 0.98, firebase: 0.96,
  git: 0.96, github: 0.94, docker: 0.98, linux: 0.94, aws: 0.92,
  amazonwebservices: 0.92,
};

export function groupIcon(src, slug, size, tileSize = size) {
  const inner = src
    .replace(/^[\s\S]*?<svg\b[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/\sid="([^"]+)"/g, (_, id) => ` id="${slug}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${slug}-${id})`)
    .replace(/href="#([^"]+)"/g, (_, id) => `href="#${slug}-${id}"`);

  const box = /\sviewBox="([^"]*)"/.exec(src)?.[1];
  const [vx = 0, vy = 0, vw = 128, vh = 128] = box ? box.trim().split(/[\s,]+/).map(Number) : [];
  const k = ((size / Math.max(vw, vh)) * (FIT[slug] ?? 1)).toFixed(4);
  return (
    `<g transform="translate(${tileSize / 2} ${tileSize / 2}) scale(${k}) translate(${-vw / 2 - vx} ${-vh / 2 - vy})">` +
    inner + `</g>`
  );
}

/* no devicon exists for a REST API: a pair of pixel chevrons instead */
export const CUSTOM_ICON = {
  rest: (color) =>
    `<path d="M11 7 5.5 12 11 17M19 7l5.5 5L19 17" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="square"/>`,
};

/* ------------------------------------------------------------------ *
 * README splicing — the section between the markers is owned by the
 * generator that writes it, so a re-run replaces its own block only.
 * ------------------------------------------------------------------ */
export function spliceREADME(begin, end, section) {
  const path = join(ROOT, "README.md");
  let md = readFileSync(path, "utf8");
  if (!md.includes(begin) || !md.includes(end)) {
    throw new Error(`markers ${begin} missing from README.md`);
  }
  const a = md.indexOf(begin);
  const b = md.indexOf(end) + end.length;
  writeFileSync(path, md.slice(0, a) + section + md.slice(b));
}

export { ABOUT, ANALYTICS, EXPERIENCE, HEADER, PROJECTS, STACK, assertClean, esc };
