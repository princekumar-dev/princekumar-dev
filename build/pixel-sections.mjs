/* Terminal-log based pixel-art README chrome:
 *   - intro.svg/.light.svg: 3-line boot console with character-stepped typing
 *   - sec-*.svg/.light.svg: command-prompt + [OK] output log headers per section
 *   - status.svg/.light.svg: live tail-style status stream
 *   - connect.svg/.light.svg: terminal-styled Let's Connect card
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
    cmd: "cat ./01_about.md",
    tag: "[OK]",
    sub: "Third year, still curious, already shipping.",
  },
  {
    slug: "sec-projects",
    cmd: "ls -la ./02_projects/ --featured",
    tag: "[OK]",
    sub: "6 builds · 5 live · flagship: campus-serve",
  },
  {
    slug: "sec-stack",
    cmd: "pkg --list ./03_stack.json",
    tag: "[OK]",
    sub: "21 pixel modules · chosen for shipping, not resumes.",
  },
  {
    slug: "sec-experience",
    cmd: "git log --oneline ./04_experience",
    tag: "[OK]",
    sub: "4 roles · 3 internships · 1 club — newest first.",
  },
  {
    slug: "sec-analytics",
    cmd: "gh stats --year=2026 ./05_analytics",
    tag: "[OK]",
    sub: "887 contributions · 95 active days · peak AUG (179).",
  },
  {
    slug: "sec-connect",
    cmd: "ping prince55833kumar@gmail.com",
    tag: "[OPEN]",
    sub: "Open to internships, collaborations & tabs vs. spaces.",
  },
];

/* CSS clip-path typing animation helper (steps-based, falls back visible) */
const TYPE_CSS = `
      @keyframes type-w{from{transform:scaleX(0)}to{transform:scaleX(1)}}
      .tw{transform-box:fill-box;transform-origin:left center;animation:type-w var(--dur,1s) steps(var(--steps,24),end) var(--del,0s) both}
      @media (prefers-reduced-motion:reduce){.tw{animation:none}}`;

function buildIntro(t) {
  const W = 864;
  const H = 104;
  const promptCol = t.accentText;
  const okCol = t.accent;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Terminal boot sequence for Prince R portfolio">
  <defs>
    <clipPath id="in-l1-${t.key}"><rect class="tw" style="--dur:.75s;--steps:38;--del:.05s" x="18" y="34" width="660" height="20"/></clipPath>
    <clipPath id="in-l2-${t.key}"><rect class="tw" style="--dur:.55s;--steps:34;--del:.85s" x="18" y="56" width="760" height="20"/></clipPath>
    <clipPath id="in-l3-${t.key}"><rect class="tw" style="--dur:.55s;--steps:30;--del:1.45s" x="18" y="78" width="760" height="20"/></clipPath>
  </defs>
  <style>
${cardStyle()}
${TYPE_CSS}
  </style>
  <path d="${framePath(2, 3, W - 2, H - 3, 1, 2)}" fill="${t.shadow[0]}" opacity="${t.shadow[1]}"/>
  <path d="${framePath(0, 0, W - 2, H - 3, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(2, 2, W - 6, H - 7, 1, 2)}" fill="${t.card}"/>

  <!-- Terminal title bar -->
  <rect x="4" y="4" width="${W - 10}" height="22" fill="${t.panel}"/>
  <rect x="4" y="25" width="${W - 10}" height="1" fill="${t.panelEdge}"/>
  <rect x="14" y="12" width="6" height="6" fill="${t.accent}"/>
  <rect x="24" y="12" width="6" height="6" fill="${t.muted}" opacity="0.65"/>
  <rect x="34" y="12" width="6" height="6" fill="${t.faint}" opacity="0.75"/>
  <text class="k" x="50" y="18.5" font-size="9" letter-spacing="0.8" fill="${t.muted}">prince@dev:~/portfolio — zsh</text>
  <text class="k" x="${W - 18}" y="18.5" text-anchor="end" font-size="8.5" letter-spacing="0.8" fill="${t.accentText}">[ BOOT OK ]</text>

  <!-- Line 1: command typed -->
  <g clip-path="url(#in-l1-${t.key})">
    <text class="k" x="18" y="48" font-size="10" fill="${promptCol}">$&gt;</text>
    <text class="b" x="38" y="48" font-size="13" fill="${t.ink}">./init-profile.sh --user="Prince R" --theme=pixel-mono</text>
  </g>

  <!-- Line 2: modules loaded -->
  <g clip-path="url(#in-l2-${t.key})">
    <text class="k" x="18" y="69" font-size="9.5" fill="${okCol}">[OK]</text>
    <text class="b" x="52" y="69" font-size="12.5" fill="${t.text}">loaded avatar_92x100.px · modules: [about, projects, stack, exp, analytics]</text>
  </g>

  <!-- Line 3: ready + cursor -->
  <g clip-path="url(#in-l3-${t.key})">
    <text class="k" x="18" y="90" font-size="9.5" fill="${okCol}">[READY]</text>
    <text class="b" x="76" y="90" font-size="12.5" fill="${t.muted}">streaming interactive portfolio below...</text>
  </g>
  <rect x="328" y="80" width="7" height="11" fill="${t.accent}" class="px" style="animation-delay:1.95s">
    <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
}

function buildSection(t, s) {
  const W = 864;
  const H = 70;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${s.cmd} — ${s.sub}`)}">
  <defs>
    <clipPath id="${s.slug}-c-${t.key}"><rect class="tw" style="--dur:.65s;--steps:28;--del:.05s" x="4" y="6" width="${W - 12}" height="24"/></clipPath>
    <clipPath id="${s.slug}-o-${t.key}"><rect class="tw" style="--dur:.45s;--steps:24;--del:.72s" x="4" y="32" width="${W - 12}" height="22"/></clipPath>
  </defs>
  <style>
${cardStyle()}
${TYPE_CSS}
  </style>
  <rect x="4" y="13" width="8" height="8" fill="${t.accent}">
    <animate attributeName="opacity" values="1;.35;1" dur="2.6s" repeatCount="indefinite"/>
  </rect>
  <g clip-path="url(#${s.slug}-c-${t.key})">
    <text class="k" x="20" y="22" font-size="11.5" letter-spacing="0.4" fill="${t.accentText}">prince@dev:~$</text>
    <text class="k" x="148" y="22" font-size="12.5" letter-spacing="0.5" fill="${t.ink}">${esc(s.cmd)}</text>
  </g>
  <g clip-path="url(#${s.slug}-o-${t.key})">
    <text class="b" x="20" y="47" font-size="13" fill="${t.muted}"><tspan class="k" font-size="9.5" fill="${t.accent}">${esc(s.tag)}</tspan><tspan dx="10">${esc(s.sub)}</tspan></text>
  </g>
  ${pixelRule(t, 4, 62, W - 8)}
</svg>
`;
}

function buildStatus(t) {
  const W = 864;
  const H = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Status: President at Microsoft AI Club, building LLM and data apps, open to 2026 internships">
  <defs>
    <clipPath id="st-c-${t.key}"><rect class="tw" style="--dur:.85s;--steps:44;--del:.15s" x="80" y="10" width="600" height="24"/></clipPath>
  </defs>
  <style>
${cardStyle()}
${TYPE_CSS}
  </style>
  <path d="${framePath(2, 3, W - 2, H - 3, 1, 2)}" fill="${t.shadow[0]}" opacity="${t.shadow[1]}"/>
  <path d="${framePath(0, 0, W - 2, H - 3, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(2, 2, W - 6, H - 7, 1, 2)}" fill="${t.panel}"/>
  <rect x="16" y="17" width="8" height="8" fill="${t.accent}">
    <animate attributeName="opacity" values="1;.25;1" dur="2.2s" repeatCount="indefinite"/>
  </rect>
  <text class="k" x="34" y="25" font-size="9.5" letter-spacing="0.8" fill="${t.accentText}">LOG:</text>
  <g clip-path="url(#st-c-${t.key})">
    <text class="b" x="82" y="25.5" font-size="13" fill="${t.ink}">President @ Microsoft AI Club · Building LLM &amp; data apps · Open to 2026 internships</text>
  </g>
  <rect x="656" y="16" width="7" height="11" fill="${t.accent}" class="px" style="animation-delay:1.05s">
    <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.1s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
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
  <text class="k" x="${L + 16}" y="34" font-size="11" letter-spacing="1.1" fill="${t.ink}">MAILTO: PRINCE55833KUMAR@GMAIL.COM</text>
  <path d="${framePath(R - 118, 22, 118, 22, 1, 2)}" fill="${t.panelEdge}"/>
  <path d="${framePath(R - 117, 23, 116, 20, 1, 2)}" fill="${t.panel}"/>
  <rect x="${R - 109}" y="30" width="6" height="6" fill="${t.accent}"/>
  <text class="k" x="${R - 53}" y="36.5" text-anchor="middle" font-size="8.5" fill="${t.ink}">OPEN TO WORK</text>
  ${pixelRule(t, L, 52, W - L * 2)}
  <text class="b" x="${W / 2}" y="82" text-anchor="middle" font-size="14" fill="${t.text}">Open to internships and collaborations — anything that puts data</text>
  <text class="b" x="${W / 2}" y="102" text-anchor="middle" font-size="14" fill="${t.text}">or LLMs to real use. If that's your project, say hello.</text>
  <text class="k" x="${W / 2}" y="128" text-anchor="middle" font-size="9" letter-spacing="1" fill="${t.muted}">EOF · BUILT WITH CARE BY PRINCE R</text>
</svg>
`;
}

dualWrite("intro", buildIntro);
for (const s of SECTIONS) {
  dualWrite(s.slug, (t) => buildSection(t, s));
}
dualWrite("status", buildStatus);
dualWrite("connect", buildConnect);
