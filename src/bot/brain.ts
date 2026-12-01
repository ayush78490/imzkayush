/**
 * AYUSH_BOT's brain: a small, fully local question answerer.
 *
 * Every answer is assembled from src/data/portfolio.ts, so the bot can only
 * ever talk about Ayush, and editing the content file updates the bot too.
 * Anything it can't place gets a polite "I only know about Ayush" reply.
 *
 * Answers avoid pronouns for Ayush and use the name instead.
 */
import { contact, education, experience, profile, projects, skills, socialLinks } from '../data/portfolio';
import type { Project } from '../data/types';

export interface BotLink {
  label: string;
  /** Internal route ("/projects/sukoon") or full external URL. */
  to: string;
}

export interface BotReply {
  lines: string[];
  links?: BotLink[];
}

const NAME = profile.name.split(' ')[0];

/* ------------------------------------------------------------------ */
/*  Text helpers                                                       */
/* ------------------------------------------------------------------ */

/** Lowercase, keep letters/digits and the characters tech names use (# + .). */
function normalize(q: string): string {
  return q
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9#+.\s]/g, ' ')
    .replace(/\.(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Squash a term for comparison: "Next.js" -> "nextjs", "C#" -> "c#". */
const squash = (s: string) => s.toLowerCase().replace(/[.\s\-/]/g, '');

const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/* ------------------------------------------------------------------ */
/*  Knowledge derived from the portfolio data                          */
/* ------------------------------------------------------------------ */

/** Every technology mentioned anywhere, keyed by its squashed form. */
const TECH = new Map<string, string>();
for (const g of skills) g.items.forEach((t) => TECH.set(squash(t), t));
for (const p of projects) p.tech.forEach((t) => TECH.set(squash(t), t));
for (const e of experience) e.tech.forEach((t) => TECH.set(squash(t), t));

/** Common short names people type. */
const TECH_ALIASES: Record<string, string> = {
  node: 'nodejs',
  ts: 'typescript',
  postgres: 'postgresql',
  mongo: 'mongodb',
  csharp: 'c#',
  unity3d: 'unity',
  threejs: 'three.js',
  llm: 'llmapis',
  llms: 'llmapis',
  ai: 'ai',
  web3: 'web3',
  blockchain: 'web3',
  crypto: 'web3',
  vr: 'vr',
  tailwindcss: 'tailwind',
};

/** Well-known tech that is NOT in the portfolio, so "does he know Java?" gets an honest no. */
const OTHER_TECH = [
  'java', 'javascript', 'angular', 'vue', 'svelte', 'golang', 'php', 'ruby', 'rails', 'swift',
  'django', 'flask', 'laravel', 'spring', 'kubernetes', 'aws', 'azure', 'gcp', 'firebase', 'graphql', 'redux',
  'c++', 'cpp', 'unreal', 'godot', 'react native', 'tensorflow', 'pytorch', 'mysql', 'redis', 'figma',
];

function findTech(text: string): { known: string[]; unknown: string[] } {
  const words = text.split(' ');
  const candidates = new Set<string>();
  words.forEach((w, i) => {
    candidates.add(squash(w));
    if (words[i + 1]) candidates.add(squash(w + words[i + 1]));
  });
  const known = new Set<string>();
  for (const c of candidates) {
    const key = TECH.has(c) ? c : TECH_ALIASES[c] && TECH.has(squash(TECH_ALIASES[c])) ? squash(TECH_ALIASES[c]) : null;
    if (key) known.add(TECH.get(key)!);
  }
  const unknown = OTHER_TECH.filter((t) => {
    const k = squash(t);
    return candidates.has(k) && !TECH.has(k);
  });
  // "javascript" counts as known when TypeScript is in the stack.
  if (unknown.includes('javascript') && TECH.has('typescript')) {
    unknown.splice(unknown.indexOf('javascript'), 1);
    known.add('TypeScript');
  }
  return { known: [...known], unknown };
}

function findProject(text: string): Project | undefined {
  const flat = squash(text);
  return projects.find((p) => {
    const keys = [p.slug, squash(p.name), squash(p.exe.replace('.EXE', ''))];
    return keys.some((k) => k.length > 2 && flat.includes(k));
  });
}

function projectLinks(p: Project): BotLink[] {
  const links: BotLink[] = [{ label: `OPEN ${p.exe}`, to: `/projects/${p.slug}` }];
  if (p.demoUrl) links.push({ label: 'LIVE DEMO', to: p.demoUrl });
  if (p.sourceUrl) links.push({ label: 'SOURCE', to: p.sourceUrl });
  return links;
}

const firstYear = Math.min(...experience.map((e) => parseInt(e.period, 10)).filter(Number.isFinite));

/* ------------------------------------------------------------------ */
/*  Answers                                                            */
/* ------------------------------------------------------------------ */

const A = {
  greeting: (): BotReply => ({
    lines: [`Hey! I'm AYUSH_BOT. Ask me anything about ${NAME}: projects, skills, education, experience or how to get in touch.`],
  }),

  thanks: (): BotReply => ({ lines: [`Anytime! Anything else you want to know about ${NAME}?`] }),

  bye: (): BotReply => ({ lines: [`Bye! Thanks for dropping by ${NAME}'s desktop.`] }),

  bot: (): BotReply => ({
    lines: [
      `I'm AYUSH_BOT, a tiny assistant living on this desktop. I only know about ${profile.name}, and everything I say comes straight from this portfolio.`,
    ],
  }),

  about: (): BotReply => ({
    lines: [
      `${profile.name} is a ${profile.role.toLowerCase()} based in ${profile.location}. ${profile.roles.join(', ')}.`,
      profile.intro,
      profile.bio[1] ?? '',
    ].filter(Boolean),
    links: [{ label: 'OPEN ABOUT.EXE', to: '/about' }],
  }),

  name: (): BotReply => ({ lines: [`The name's ${profile.name}. Online: ${socialLinks.find((s) => s.id === 'github')?.handle ?? profile.handle}.`] }),

  role: (): BotReply => ({
    lines: [
      `${NAME} is a ${profile.role.toLowerCase()}: ${profile.roles.join(', ').toLowerCase()}.`,
      profile.bio[1] ?? profile.intro,
    ],
  }),

  location: (): BotReply => ({ lines: [`${NAME} is based in ${profile.location}, and works remotely.`] }),

  education: (): BotReply => ({
    lines: [
      `${NAME}'s education:`,
      ...education.map((e) => `▸ ${e.title} in ${e.field}, ${e.institution} (${e.period})`),
      `Coursework includes ${list(education[0].coursework.slice(0, 4))}.`,
    ],
    links: [{ label: 'OPEN EDUCATION.EXE', to: '/education' }],
  }),

  experience: (): BotReply => ({
    lines: [
      `${NAME} has been building since ${firstYear}. Roles so far:`,
      ...experience.map((e) => `▸ ${e.role} · ${e.company} (${e.period})`),
    ],
    links: [{ label: 'OPEN EXPERIENCE.EXE', to: '/experience' }],
  }),

  projects: (): BotReply => ({
    lines: [
      `${NAME} has ${projects.length} projects on this desktop:`,
      ...projects.map((p) => `▸ ${p.name}: ${p.tagline}`),
      'Ask me about any of them by name.',
    ],
    links: [{ label: 'OPEN PROJECTS.EXE', to: '/projects' }],
  }),

  project: (p: Project): BotReply => ({
    lines: [
      `${p.name} (${p.kind.toLowerCase()}, ${p.year}): ${p.tagline}.`,
      p.description[0],
      `Built with ${list(p.tech)}.`,
    ],
    links: projectLinks(p),
  }),

  skills: (): BotReply => ({
    lines: [`${NAME}'s toolkit:`, ...skills.map((g) => `▸ ${g.label}: ${g.items.join(', ')}`)],
    links: [{ label: 'OPEN ABOUT.EXE', to: '/about' }],
  }),

  tech: (known: string[], unknown: string[]): BotReply => {
    const lines: string[] = [];
    for (const t of known.slice(0, 3)) {
      const k = squash(t);
      const group = skills.find((g) => g.items.some((i) => squash(i) === k));
      const used = projects.filter((p) => p.tech.some((x) => squash(x) === k));
      const roles = experience.filter((e) => e.tech.some((x) => squash(x) === k));
      const parts: string[] = [];
      if (group) parts.push(`it's part of ${NAME}'s ${group.label.toLowerCase()} stack`);
      if (used.length) parts.push(`used in ${list(used.map((p) => p.name))}`);
      if (roles.length) parts.push(`in work as ${list(roles.map((r) => r.role))}`);
      lines.push(`Yes, ${t}: ${parts.join('; ') || `it shows up in ${NAME}'s work`}.`);
    }
    for (const t of unknown.slice(0, 2)) {
      lines.push(`${t[0].toUpperCase() + t.slice(1)} isn't on ${NAME}'s list here. The main stack is ${list(skills.flatMap((g) => g.items).slice(0, 6))}.`);
    }
    const projectLinksFor = known.length
      ? projects.filter((p) => p.tech.some((x) => squash(x) === squash(known[0]))).slice(0, 2)
      : [];
    return {
      lines,
      links: projectLinksFor.length
        ? projectLinksFor.map((p) => ({ label: `OPEN ${p.exe}`, to: `/projects/${p.slug}` }))
        : undefined,
    };
  },

  contact: (): BotReply => {
    const social = socialLinks.filter((s) => s.id !== 'email');
    return {
      lines: [
        `Best way to reach ${NAME}: ${contact.email}, or the form in CONTACT.EXE.`,
        `Also around as ${social.map((s) => `${s.handle} (${s.label.toLowerCase()})`).join(', ')}.`,
      ],
      links: [
        { label: 'OPEN CONTACT.EXE', to: '/contact' },
        { label: 'EMAIL', to: `mailto:${contact.email}` },
      ],
    };
  },

  availability: (): BotReply => ({
    lines: [
      `Status: ${profile.status.toLowerCase()}, open to ${profile.openTo.toLowerCase()}.`,
      `${NAME} does full-stack web work, games and creative tech. The quickest way in is a message through CONTACT.EXE.`,
    ],
    links: [{ label: 'OPEN CONTACT.EXE', to: '/contact' }],
  }),

  interests: (): BotReply => ({
    lines: [`${NAME} is into ${list(profile.interests.map((i) => i.toLowerCase()))}.`, profile.bio[2] ?? ''].filter(Boolean),
  }),

  focus: (): BotReply => ({
    lines: [`Right now ${NAME} is focused on:`, ...profile.currentFocus.map((f) => `▸ ${f}`)],
  }),

  philosophy: (): BotReply => ({
    lines: [`A few things ${NAME} believes:`, ...profile.philosophy.map((p) => `▸ ${p}`)],
  }),

  games: (): BotReply => {
    const gameRole = experience.find((e) => e.tech.some((t) => /unity/i.test(t)));
    const gameProjects = projects.filter((p) => /game/i.test(p.kind) || p.tech.some((t) => /unity/i.test(t)));
    return {
      lines: [
        gameRole ? `${gameRole.role} (${gameRole.period}): ${gameRole.description}` : `${NAME} builds games in Unity.`,
        ...gameProjects.map((p) => `▸ ${p.name}: ${p.tagline}`),
      ],
      links: gameProjects.slice(0, 2).map((p) => ({ label: `OPEN ${p.exe}`, to: `/projects/${p.slug}` })),
    };
  },

  resume: (): BotReply => ({
    lines: [
      `There's no PDF here, but this desktop is the résumé: EXPERIENCE.EXE, EDUCATION.EXE and PROJECTS.EXE. For a CV, ask ${NAME} directly.`,
    ],
    links: [
      { label: 'OPEN EXPERIENCE.EXE', to: '/experience' },
      { label: 'OPEN CONTACT.EXE', to: '/contact' },
    ],
  }),

  private: (): BotReply => ({
    lines: [`That's personal, and not something I know. You could ask ${NAME} directly.`],
    links: [{ label: 'OPEN CONTACT.EXE', to: '/contact' }],
  }),

  offTopic: (): BotReply => ({
    lines: [
      `I only answer questions about ${NAME}: projects, skills, experience, education and how to get in touch. Try one of those!`,
    ],
  }),
};

/* ------------------------------------------------------------------ */
/*  Intent matching                                                    */
/* ------------------------------------------------------------------ */

type Intent = { reply: () => BotReply; patterns: RegExp[]; weight?: number };

/** Topic intents. Each pattern hit scores the intent's weight; the best score wins. */
const INTENTS: Intent[] = [
  { reply: A.availability, weight: 2, patterns: [/\blooking for\b/, /\bavailab/, /\bhir(e|ing)\b/, /\bopen to\b/, /\bopportunit/, /\bfreelanc/, /\bcollaborat/, /\bwork with\b/] },
  { reply: A.education, weight: 2, patterns: [/\beducat/, /\bstud(y|ied|ies|ying)\b/, /\bcollege/, /\buniversit/, /\bdegree/, /\bschool/, /\bdiploma/, /\bgraduat/, /\bb\.?e\b/, /\bcourse/, /\bcgpa|\bgpa\b|\bgrades?\b/, /\bchandigarh\b/, /\bpolytechnic/] },
  { reply: A.experience, weight: 2, patterns: [/\bexperienc/, /\bworked\b/, /\bcareer/, /\bcompan/, /\bintern/, /\bwork history/, /\bjobs?\b/, /\broles\b/, /\bhow long\b/, /\byears?\b/] },
  { reply: A.projects, weight: 2, patterns: [/\bprojects?\b/, /\bbuilt\b/, /\bmade\b/, /\bportfolio\b/, /\bapps\b/, /\bshipped\b/, /\bcreated\b/, /\bwhat (has|did) .*(build|make|create)/] },
  { reply: A.skills, weight: 2, patterns: [/\bskills?\b/, /\bstack\b/, /\btech(nolog(y|ies))?\b/, /\blanguages?\b/, /\btools?\b/, /\bframeworks?\b/, /\bgood at\b/, /\bexpert/] },
  { reply: A.contact, weight: 2, patterns: [/\bcontact/, /\be-?mail/, /\breach\b/, /\bget in touch/, /\bmessage\b/, /\bsocials?\b/, /\bgithub\b/, /\btwitter\b/, /\binstagram\b/, /\breddit\b/, /\bdiscord\b/, /\blinkedin\b/, /\bdm\b/, /\btalk to (him|her|them|ayush)/] },
  { reply: A.interests, weight: 2, patterns: [/\binterest/, /\bhobb(y|ies)/, /\bpassion/, /\benjoy/, /\bfor fun\b/, /\blikes?\b/] },
  { reply: A.focus, weight: 2, patterns: [/\bcurrent(ly)?\b/, /\bdoing\b/, /\bup to\b/, /\bnext\b/, /\bright now\b/, /\bthese days\b/, /\bfocus/, /\bworking on\b/, /\blearning\b/] },
  { reply: A.philosophy, weight: 2, patterns: [/\bphilosoph/, /\bmotto/, /\bbeliev/, /\bvalues?\b/, /\bquotes?\b/, /\bprinciples?\b/] },
  { reply: A.games, weight: 3, patterns: [/\bgames?\b/, /\bgamedev/, /\bgame dev/, /\bgame jam/] },
  { reply: A.resume, weight: 3, patterns: [/\bresume\b/, /\bcv\b/, /\brésumé/] },
  { reply: A.role, weight: 1, patterns: [/\bwhat does .* do\b/, /\bprofession/, /\bjob title\b/, /\bwhat (is|s) .* role\b/, /\bdeveloper\b/, /\boccupation/] },
  { reply: A.location, weight: 1, patterns: [/\bwhere\b/, /\blocat/, /\bbased\b/, /\bcountry\b/, /\bcity\b/, /\blives?\b/, /\bfrom\b/, /\bindia\b/] },
  { reply: A.name, weight: 1, patterns: [/\bname\b/, /\bhandle\b/, /\busername\b/] },
  { reply: A.about, weight: 1, patterns: [/\bwho is\b/, /\bwhos\b/, /\babout\b/, /\bintroduc/, /\bbio\b/, /\bhimself\b|\bherself\b|\bthemselves\b/, /\bayush\b/, /\btell me\b/, /\bdescribe\b/] },
];

const GREETING = /^(hi+|hey+|hello+|yo|hola|namaste|sup|hii+|good (morning|afternoon|evening))\b/;
const THANKS = /\b(thanks|thank you|thx|ty|cool|nice|great|awesome|ok(ay)?|got it)\b/;
const BYE = /\b(bye|goodbye|see you|cya|later)\b/;
const BOT = /\b(who|what) are you\b|\bare you (a |an )?(bot|ai|real|human|robot|chatgpt|gpt)\b|\byour name\b/;
const PRIVATE = /\b(age|how old|birthday|born|girlfriend|boyfriend|married|wife|husband|relationship|salary|earn|income|phone|(mobile|phone|contact) number|address|religion|caste|politic|weight|height)\b/;

export function answer(question: string): BotReply {
  const text = normalize(question);
  if (!text) return A.greeting();

  if (BOT.test(text)) return A.bot();
  if (PRIVATE.test(text)) return A.private();

  const project = findProject(text);
  if (project) return A.project(project);

  const words = text.split(' ').length;
  if (words <= 4 && GREETING.test(text)) return A.greeting();
  if (words <= 4 && BYE.test(text)) return A.bye();

  // "Does he know Rust?", "react experience", "C#?"
  // Game questions that only mention Unity / C# go to the games answer instead.
  const tech = findTech(text);
  const gameQuestion =
    /\bgames?\b|\bgamedev/.test(text) && tech.unknown.length === 0 && tech.known.every((t) => /unity|c#/i.test(t));
  if ((tech.known.length || tech.unknown.length) && !gameQuestion) return A.tech(tech.known, tech.unknown);

  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const score = intent.patterns.filter((p) => p.test(text)).length * (intent.weight ?? 1);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  if (best) return best.reply();

  if (words <= 4 && THANKS.test(text)) return A.thanks();
  return A.offTopic();
}

/** Starter questions shown as quick-reply chips. */
export const SUGGESTIONS = [
  `Who is ${NAME}?`,
  `What has ${NAME} built?`,
  'Skills & stack',
  'Education',
  'Experience',
  'How do I contact?',
];

export const GREETING_REPLY = A.greeting;
