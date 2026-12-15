/* All copy the generated assets set, in one place.
 *
 * fonts.mjs subsets the two faces to exactly the characters collected here, so
 * if a string changes this file is the only thing that needs editing — then
 * re-run fonts.mjs. Facts (URLs, descriptions) come from the GitHub API and the
 * projects' own live sites, not from imagination.
 */

export const HEADER = {
  EYEBROW: "B.TECH · AI &amp; DATA SCIENCE",
  EYEBROW_PLAIN: "B.TECH · AI & DATA SCIENCE",
  NAME: "Prince R",
  TAGLINE: "Third-year undergrad. I build full-stack apps — and ship what I learn.",
  CHIPS: ["TypeScript", "React", "Python", "AI / ML"],
  ENGRAVING: "AI · DS",
};

/* accents: each project keeps its own identity, but none of them is the
   coral this README reserves for itself, and none is violet. Where a live
   site declares a theme colour that clashes with that rule (CampusServe's
   site is violet), the accent is lifted to a neighbouring hue. */
export const PROJECTS = [
  {
    slug: "campus-serve",
    name: "Campus Serve",
    kicker: "CAMPUS SERVICE",
    desc: "Campus maintenance, procurement and operations — from request to closure.",
    lang: "JavaScript",
    status: "Live",
    live: "https://msec-campusserve.vercel.app",
    repo: "https://github.com/princekumar-dev/Campus-servre--2",
    accent: "#0F766E",
    mark: "building",
    /* MSEC products carry the college crest rather than a monoline glyph —
       it separates the institution's software from the personal builds. */
    logo: true,
    alt: "Campus Serve — campus maintenance, procurement and operations platform",
  },
  {
    slug: "msec-academics",
    name: "MSEC Academics",
    kicker: "ACADEMICS",
    desc: "Modern academic management for marksheets, reports and results.",
    lang: "JavaScript",
    status: "Live",
    live: "https://msec-academics.vercel.app",
    repo: "https://github.com/princekumar-dev/Academics--2",
    accent: "#A96D0C",
    mark: "cap",
    logo: true,
    alt: "MSEC Academics — academic management system for marksheets and reports",
  },
  {
    slug: "msec-connect",
    name: "MSEC Connect",
    kicker: "CONNECT",
    desc: "Discover, explore and book seminar halls and auditoriums at MSEC.",
    lang: "JavaScript",
    status: "Live",
    live: "https://msec-connect.vercel.app/",
    repo: "https://github.com/princekumar-dev/Connect",
    accent: "#2B7FD4",
    mark: "calendar",
    logo: true,
    alt: "MSEC Connect — venue booking for seminar halls and auditoriums",
  },
  {
    slug: "msec-notify",
    name: "MSEC Notify",
    kicker: "PARENT ALERTS",
    desc: "Leave and late-attendance alerts reach parents the moment it happens.",
    lang: "JavaScript",
    status: "Live",
    live: "https://msec-notify.vercel.app",
    repo: "https://github.com/princekumar-dev/MSEC-Notify",
    /* lightened off the slate it used to wear: the other five cards are all
       light-forward, and this one read as the odd dark one out */
    accent: "#4E9AD9",
    mark: "bell",
    logo: true,
    alt: "MSEC Notify — leave and late-attendance parent alert system",
  },
  {
    slug: "logipilot",
    name: "LogiPilot",
    kicker: "LOGISTICS AI",
    desc: "Predicts shipment delays, optimises routes and tracks fleets live.",
    lang: "TypeScript",
    status: "Source",
    live: "https://github.com/princekumar-dev/Logipilot",
    repo: "https://github.com/princekumar-dev/Logipilot",
    /* rose, as the project presents itself — deliberately a red-ward coral
       rather than the README's own terracotta #CC785C, which is warmer and
       already carries the page chrome */
    accent: "#C0483F",
    mark: "shield",
    icon: { from: "#FCE8E4", to: "#F6C6BE", mark: "#DD5F55" },
    alt: "LogiPilot — AI logistics platform for delay prediction and route optimisation",
  },
  {
    slug: "busybot",
    name: "BusyBot",
    kicker: "AI ASSISTANT",
    desc: "Your AI auto-reply assistant — your inbox keeps moving.",
    lang: "TypeScript",
    status: "Live",
    live: "https://busy-bot-eight.vercel.app",
    repo: "https://github.com/princekumar-dev/Busy_Bot",
    /* emerald, matching the app icon, replacing the olive it used to wear */
    accent: "#2F8F4E",
    mark: "bot",
    icon: { from: "#7FE39B", to: "#2BB65C", mark: "#0E1F16" },
    alt: "BusyBot — AI auto-reply assistant",
  },
];

/* The tech stack card — mirrored from the portfolio's Skills section, so the
   README and the site never disagree. Icons are full-colour brand marks, so
   this card is the one place where the accent stays out of the way: coral
   mark and kicker, muted group labels, and the logos carry the colour.
   `custom` marks are drawn by the generator (no devicon exists for them). */
export const STACK = {
  title: "Tech Stack",
  kicker: "WHAT I SHIP WITH",
  count: "21 TOOLS",
  groups: [
    {
      label: "FRONTEND",
      items: [
        { slug: "react", name: "React" },
        { slug: "javascript", name: "JavaScript" },
        { slug: "typescript", name: "TypeScript" },
        { slug: "html5", name: "HTML5" },
        { slug: "css3", name: "CSS3" },
        { slug: "tailwindcss", name: "Tailwind CSS" },
        { slug: "nextjs", name: "Next.js" },
      ],
    },
    {
      label: "BACKEND",
      items: [
        { slug: "nodejs", name: "Node.js" },
        { slug: "express", name: "Express" },
        { slug: "python", name: "Python" },
        { slug: "java", name: "Java" },
        { slug: "rest", name: "REST APIs", custom: true },
      ],
    },
    {
      label: "DATABASES",
      items: [
        { slug: "mongodb", name: "MongoDB" },
        { slug: "postgresql", name: "PostgreSQL" },
        { slug: "mysql", name: "MySQL" },
        { slug: "firebase", name: "Firebase" },
      ],
    },
    {
      label: "TOOLS",
      items: [
        { slug: "git", name: "Git" },
        { slug: "github", name: "GitHub" },
        { slug: "docker", name: "Docker" },
        { slug: "linux", name: "Linux" },
        { slug: "aws", name: "AWS", devicon: "amazonwebservices" },
      ],
    },
  ],
};

/* Numbers read off the live APIs when this card was built (2026-12-15).
 * They are baked in rather than fetched at render time: a README cannot run
 * code, so anything live would have to be an external image — which is exactly
 * what this card replaces. Re-run pixel-analytics.mjs to refresh them.
 *
 * `months` is the last twelve, oldest first (Dec 2025 → Nov 2026), counted
 * from github.com/users/princekumar-dev/contributions; `activeDays` is why the
 * streak reads the way it does — the work is concentrated, not daily. */
export const ANALYTICS = {
  title: "GitHub Analytics",
  kicker: "CONTRIBUTION LOG",
  count: "SINCE 2024",
  asOf: "15 DEC 2026",
  stats: [
    { label: "CONTRIBUTIONS", value: "887", sub: "95 active days" },
    { label: "COMMITS", value: "868", sub: "public repos, all-time" },
    { label: "REPOSITORIES", value: "46", sub: "8 stars · 4 followers" },
  ],
  months: [
    { label: "DEC", value: 44 },
    { label: "JAN", value: 20 },
    { label: "FEB", value: 12 },
    { label: "MAR", value: 32 },
    { label: "APR", value: 148 },
    { label: "MAY", value: 28 },
    { label: "JUN", value: 68 },
    { label: "JUL", value: 105 },
    { label: "AUG", value: 179 },
    { label: "SEP", value: 97 },
    { label: "OCT", value: 130 },
    { label: "NOV", value: 24 },
  ],
  languages: [
    { name: "JavaScript", value: 17 },
    { name: "TypeScript", value: 14 },
    { name: "Python", value: 4 },
    { name: "HTML", value: 4 },
    { name: "Java", value: 2 },
  ],
  alt:
    "GitHub analytics — 887 contributions across 95 active days, 868 commits, " +
    "46 repositories, and the last twelve months of activity peaking in August",
};

/* Profile views are the one figure that cannot simply be baked in: komarev
   counts them, and a frozen counter is worse than none. analytics.mjs re-reads
   this on every build — this value is only the fallback if that request fails.
   It lives here rather than in the README as an <img> because komarev answers
   a direct fetch but fails through GitHub's camo proxy, which is the same
   problem the other external cards in this section had. */
export const VIEWS_FALLBACK = "566";

/* The About block. Written as data so the section can be typeset rather than
 * left to markdown — GitHub strips <style> and inline styles, so the only way
 * to get a real face into prose is to draw it. `lead` runs in the display
 * serif; the two lists run in the system sans, with ** ** marking the runs
 * that should sit up in semibold. */
export const ABOUT = {
  lead: "I’m Prince R — third-year B.Tech, Artificial Intelligence & Data Science.",
  body:
    "I build full-stack web apps end to end, and increasingly wire LLMs and real data " +
    "into things people can actually use. Most of what’s below started as coursework " +
    "or a hackathon build — and refused to stay a demo.",
  chips: ["3RD YEAR", "OPEN TO INTERNSHIPS"],
  groups: [
    {
      label: "CURRENTLY",
      items: [
        "President of the **Microsoft AI Club** — leading builds, workshops and outreach",
        "Shipping **full-stack web apps** end to end, from database to deploy",
        "Wiring **LLMs** into products people actually use",
        "Studying **machine learning**, system design and cloud fundamentals",
      ],
    },
    {
      label: "OFF THE CLOCK",
      items: [
        "**Hackathons** — repeat competitor, occasional winner (1st at NAKSHATRA ’25)",
        "**Open source** — tinkerer, PR-when-I-can",
        "**Always up for** — web dev, data, or whatever shipped this week in AI",
      ],
    },
  ],
};

/* Experience, straight from the portfolio's Experience section — four roles,
 * newest first. Rendered by pixel-experience.mjs as a pixel timeline. */
export const EXPERIENCE = [
  {
    company: "Microsoft AI Club",
    position: "President",
    duration: "2026 — Present",
    current: true,
    desc:
      "Leading the Department of AI & Data Science’s student community for 2026–27 — " +
      "direction, outreach and the club’s INNOVATE · ANALYZE · CONNECT mission.",
    tech: ["Leadership", "Workshops", "Hackathons", "Outreach"],
  },
  {
    company: "Elevate Labs",
    position: "AI & Machine Learning Intern",
    duration: "May — Jul 2026",
    award: "Best Performer",
    desc:
      "Data analysis, model development and ML solutions shipped under real deadlines — " +
      "recognised Best Performer on completion.",
    tech: ["Machine Learning", "Data Analysis", "Model Development"],
  },
  {
    company: "Zeptoware Systems",
    position: "AI & Data Science Intern",
    duration: "Jun 2026",
    desc:
      "Selected for the Chennai programme on academic merit; hands-on AI & Data Science " +
      "work in a professional environment.",
    tech: ["Artificial Intelligence", "Data Science"],
  },
  {
    company: "Empower Software Hub",
    position: "Web Development Intern",
    duration: "Jul — Aug 2025",
    award: "Commendable",
    desc:
      "A month of web development with project work, delivered with the firm’s mentor — " +
      "performance rated Commendable.",
    tech: ["Web Development", "JavaScript", "Responsive Design"],
  },
];

/** every glyph any generated asset draws — kept separate per face and per
 *  asset, because a subset embedded in six cards multiplies by six. */
export const ALL_TEXT = {
  /* banner: the serif wordmark, plus the sans copy it sets */
  bannerDisplay: HEADER.NAME,
  bannerBody: [
    HEADER.EYEBROW_PLAIN,
    HEADER.TAGLINE,
    HEADER.CHIPS.join(""),
    "0123456789 .,:/&—·↗'",
  ].join(""),
  /* cards: the serif lead only — every card title and every big number is
     pixel-rasterised by pixelate.py now (Arial Bold on a cell grid), and
     everything else on a card runs in the system stack, which at 10–16px is
     indistinguishable and an order of magnitude cheaper than embedding Inter
     six times over */
  cardDisplay: ABOUT.lead + "0123456789",
};
