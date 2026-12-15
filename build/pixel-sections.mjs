/* Pixelated README section headers + Let's Connect card — ensures every
 * visible heading, subtitle, and prose block in README.md renders in crisp,
 * readable pixel typography (Silkscreen + Pixelify Sans) in both themes.
 *
 *   node build/pixel-sections.mjs
 */
import {
  cardChrome,
  cardStyle,
  dualWrite,
  esc,
  framePath,
  pixelRule,
} from "./pixel-kit.mjs";

const SECTIONS = [
  {
    slug: "sec-about",
    title: "01 · ABOUT",
    sub: "Third year, still curious, already shipping.",
    color: "#CC785C",
  },
  {
    slug: "sec-projects",
    title: "02 · FEATURED PROJECTS",
    sub: "Things I built for campus and beyond — five of them live.",
    color: "#CC785C",
  },
  {
    slug: "sec-stack",
    title: "03 · TECH STACK",
    sub: "What I'm learning on — chosen for shipping, not for resumes.",
    color: "#CC785C",
  },
  {
    slug: "sec-experience",
    title: "04 · EXPERIENCE",
    sub: "Four roles, three internships, one club — newest first.",
    color: "#CC785C",
  },
  {
    slug: "sec-analytics",
    title: "05 · GITHUB ANALYTICS",
    sub: "The graph doesn't lie.",
    color: "#CC785C",
  },
  {
    slug: "sec-connect",
    title: "06 · LET'S CONNECT",
    sub: "Open to internships, collaborations, and strong opinions about tabs vs. spaces.",
    color: "#CC785C",
  },
];

function buildSection(t, s) {
  const W = 864;
  const H = 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${s.title} — ${s.sub}`)}">
  <style>
${cardStyle()}
  </style>
  <rect x="4" y="10" width="8" height="8" fill="${s.color}"/>
  <rect x="4" y="20" width="8" height="8" fill="${s.color}" opacity="0.45"/>
  <text class="k" x="22" y="25" font-size="16" letter-spacing="1.4" fill="${t.ink}">${esc(s.title)}</text>
  <text class="b" x="22" y="48" font-size="13.5" fill="${t.muted}">${esc(s.sub)}</text>
  ${pixelRule(t, 4, 58, W - 8)}
</svg>
`;
}

for (const s of SECTIONS) {
  dualWrite(s.slug, (t) => buildSection(t, s));
}

function buildConnect(t) {
  const W = 640;
  const H = 148;
  const L = 28;
  const R = W - 28;
  const brackets =
    `<path d="M10 20V10H20M${W - 20} 10H${W - 10}V20M10 ${H - 20}V${H - 10}H20M${W - 20} ${H - 10}H${W - 10}V${H - 20}" ` +
    `stroke="${t.accent}" stroke-width="2" stroke-linecap="square" fill="none" opacity="0.85"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Write to prince55833kumar@gmail.com — Open to internships and collaborations">
  <style>
${cardStyle()}
  </style>
  ${cardChrome(t, W, H)}
  ${brackets}
  <rect x="${L}" y="26" width="8" height="8" fill="${t.accent}"/>
  <text class="k" x="${L + 16}" y="34" font-size="11" letter-spacing="1.1" fill="${t.ink}">WRITE TO ME: PRINCE55833KUMAR@GMAIL.COM</text>
  <path d="${framePath(R - 118, 22, 118, 22, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(R - 117, 23, 116, 20, 1, 2)}" fill="${t.panel}"/>
  <rect x="${R - 109}" y="30" width="6" height="6" fill="${t.accent}"/>
  <text class="k" x="${R - 53}" y="36.5" text-anchor="middle" font-size="8.5" fill="${t.ink}">OPEN TO WORK</text>
  ${pixelRule(t, L, 52, W - L * 2)}
  <text class="b" x="${W / 2}" y="82" text-anchor="middle" font-size="14" fill="${t.text}">Open to internships and collaborations — anything that puts data</text>
  <text class="b" x="${W / 2}" y="102" text-anchor="middle" font-size="14" fill="${t.text}">or LLMs to real use. If that's your project, say hello.</text>
  <text class="k" x="${W / 2}" y="128" text-anchor="middle" font-size="9" letter-spacing="1" fill="${t.muted}">BUILT WITH CARE BY PRINCE R · THANKS FOR VISITING</text>
</svg>
`;
}

dualWrite("connect", buildConnect);

function buildStatus(t) {
  const W = 864;
  const H = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Status: President at Microsoft AI Club, building LLM and data apps, open to 2026 internships">
  <style>
${cardStyle()}
  </style>
  <path d="${framePath(2, 3, W - 2, H - 3, 1, 2)}" fill="${t.shadow[0]}" opacity="${t.shadow[1]}"/>
  <path d="${framePath(0, 0, W - 2, H - 3, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(2, 2, W - 6, H - 7, 1, 2)}" fill="${t.panel}"/>
  <rect x="16" y="17" width="8" height="8" fill="${t.accent}">
    <animate attributeName="opacity" values="1;.25;1" dur="2.2s" repeatCount="indefinite"/>
  </rect>
  <text class="k" x="34" y="25" font-size="10" letter-spacing="1" fill="${t.accentText}">NOW:</text>
  <text class="b" x="78" y="25.5" font-size="13" fill="${t.ink}">President @ Microsoft AI Club · Building LLM &amp; data apps · Open to 2026 internships</text>
  <rect x="652" y="16" width="7" height="11" fill="${t.accent}">
    <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
}

dualWrite("status", buildStatus);

function buildIntro(t) {
  const W = 864;
  const H = 38;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="princekumar-dev profile — AI and Data Science, Full-Stack Engineer">
  <style>
${cardStyle()}
  </style>
  <path d="${framePath(0, 0, W, H, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(1, 1, W - 2, H - 2, 1, 2)}" fill="${t.panel}"/>
  <rect x="14" y="15" width="7" height="7" fill="${t.accent}">
    <animate attributeName="opacity" values="1;.3;1" dur="2.4s" repeatCount="indefinite"/>
  </rect>
  <text class="k" x="30" y="22.5" font-size="10" letter-spacing="1" fill="${t.ink}">PRINCEKUMAR-DEV / PROFILE</text>
  <text class="b" x="260" y="23" font-size="12" fill="${t.muted}">AI &amp; Data Science · Full-Stack Builder</text>
  <text class="k" x="${W - 18}" y="22.5" text-anchor="end" font-size="9.5" letter-spacing="0.8" fill="${t.accentText}">[ READY ]</text>
</svg>
`;
}

dualWrite("intro", buildIntro);
