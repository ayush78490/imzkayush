/**
 * ─────────────────────────────────────────────────────────────
 *  AYUSH_OS · CONTENT FILE
 * ─────────────────────────────────────────────────────────────
 *  Everything a visitor reads lives here. UI components never
 *  hard-code portfolio content, so updating the site = editing
 *  this file only.
 *
 *  Entries marked  // TODO: replace  are placeholders.
 * ─────────────────────────────────────────────────────────────
 */
import type {
  ContactConfig,
  EducationEntry,
  ExperienceEntry,
  Profile,
  Project,
  SkillGroup,
  SocialLink,
} from './types';

export const OS_NAME = 'AYUSH_OS';
export const OS_VERSION = 'v1.0';

export const profile: Profile = {
  name: 'Ayush Raj',
  handle: 'ayush',
  greeting: "Hello, I'm",
  roles: ['Developer', 'Creator', 'Problem Solver'],
  role: 'Software Developer',
  intro:
    'I build interactive experiences across web, games, and immersive technologies. Passionate about turning ideas into something people can actually use and enjoy.',
  bio: [
    'I am a developer who likes living at the intersection of engineering and play.',
    'Most days that means shipping full-stack web products. Other days it means building worlds in Unity, prototyping for VR, or poking at what AI and Web3 make possible.',
    'I care about the feel of software: fast, clear, and a little bit delightful.',
  ],
  location: 'India',
  locationFlag: 'IN',
  status: 'Available',
  currently: 'Building cool stuff',
  openTo: 'Opportunities',
  interests: ['Web', 'Game Development', 'VR / AR', 'Creative Technology', 'AI', 'Web3'],
  philosophy: [
    'Good ideas build better worlds.',
    'Ship small, learn fast, improve always.',
    'A better internet is possible, so build it.',
  ],
  currentFocus: [
    'AI-assisted creative tools',
    'Multiplayer game systems in Unity',
    'Developer tooling on Stellar / Soroban',
  ],
};

export const skills: SkillGroup[] = [
  { label: 'FRONTEND', items: ['React', 'Next.js', 'TypeScript', 'Tailwind', 'Three.js'] },
  { label: 'BACKEND', items: ['Node.js', 'Express', 'Python', 'PostgreSQL', 'MongoDB'] },
  { label: 'MOBILE / GAMES', items: ['Kotlin', 'Android', 'Unity', 'C#'] },
  { label: 'AI / WEB3', items: ['LLM APIs', 'Rust', 'Solidity', 'Soroban'] },
  { label: 'TOOLS', items: ['Linux', 'Git', 'Docker', 'Figma'] },
];

/** Short list shown in /STACK.TXT */
export const stackTxt = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Kotlin', 'Rust', 'Python', 'AI', 'Web3'];

export const education: EducationEntry[] = [
  {
    id: 'be',
    year: '2023',
    title: 'B.E.',
    field: 'Computer Science',
    institution: 'Chandigarh University',
    period: '2023 — 2026',
    coursework: [
      'Data Structures & Algorithms',
      'Operating Systems',
      'Computer Networks',
      'Database Systems',
      'Software Engineering',
    ],
    achievements: [], // add any honours, ranks or hackathon wins here
  },
  {
    id: 'diploma',
    year: '2018',
    title: 'Diploma',
    field: 'Computer Science',
    institution: 'Government Polytechnic, Purnia',
    period: '2018 — 2021',
    coursework: ['Programming Fundamentals', 'Digital Electronics', 'Web Technologies', 'Computer Architecture'],
    achievements: [],
  },
];

export const experience: ExperienceEntry[] = [
  {
    id: 'cu-digital-marketing',
    role: 'Full-Stack Developer',
    company: 'Chandigarh University · Digital Marketing',
    period: 'Nov 2026 — Present',
    description: 'Building and maintaining web applications for the Digital Marketing department at Chandigarh University.',
    highlights: [], // TODO: add what you've built or shipped here
    tech: [], // TODO: add the stack you use here, e.g. 'Next.js', 'Node.js'
  },
  {
    id: 'freelance',
    role: 'Full-Stack Developer',
    company: 'Freelance', // TODO: replace
    period: '2023 — Present',
    location: 'Remote',
    description:
      'Designing and shipping web applications end-to-end for small teams and creators, from first sketch to production deploy.',
    highlights: [
      'Built responsive React / Next.js front-ends with accessible, fast UIs',
      'Designed REST APIs and data models on Node.js + PostgreSQL',
      'Integrated AI features using hosted LLM APIs',
    ],
    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'AI'],
  },
  {
    id: 'gamedev',
    role: 'Game Developer',
    company: 'Indie Projects & Game Jams', // TODO: replace
    period: '2022 — Present',
    description:
      'Prototyping small games and interactive worlds, mostly under a 48-hour clock.',
    highlights: [
      'Gameplay systems, UI and tooling in Unity / C#',
      'Low-poly assets and animation in Blender',
      'Experimented with VR interaction using XR Toolkit',
    ],
    tech: ['Unity', 'C#', 'Blender', 'VR'],
  },
  {
    id: 'web3',
    role: 'Web3 Developer',
    company: 'Hackathons & Open Source', // TODO: replace
    period: '2023 — 2024',
    description:
      'Building developer tools and dApps on Stellar, with a focus on making smart-contract development approachable.',
    highlights: [
      'Built a browser IDE for Soroban smart contracts',
      'Wrote Rust contracts and TypeScript SDK integrations',
    ],
    tech: ['Rust', 'Soroban', 'TypeScript', 'Web3'],
  },
];

export const projects: Project[] = [
  {
    slug: 'sukoon',
    exe: 'SUKOON.EXE',
    name: 'Sukoon Music',
    tagline: 'Music that picks the next song for you',
    year: '2026',
    kind: 'ANDROID APP',
    status: 'LIVE',
    description: [
      'Sukoon is a free Android music player in Flutter that searches YouTube and JioSaavn from one box and then keeps the music going on its own.',
      'Instead of shuffling a long list, it looks at the song playing right now, finds the closest match and queues that one next. Daily Mix and recommendations learn from what you finish and skip, and all of it stays on the device: no login, no servers, no ads.',
    ],
    tech: ['Flutter', 'Dart', 'Riverpod', 'Hive', 'just_audio'],
    features: [
      'Endless related autoplay that preloads the next track',
      'YouTube and JioSaavn search, JioSaavn up to 320 kbps',
      'On-device Daily Mix and recommendations',
      'Background playback with notification and lock-screen controls',
    ],
    screens: [
      { src: '/projects/sukoon-1.jpg', caption: 'Landing' },
      { src: '/projects/sukoon-2.jpg', caption: 'Home, now playing & queue' },
    ],
    demoUrl: 'https://sukoonmusic.vercel.app/',
    sourceUrl: 'https://github.com/ayush78490/sukoon_music',
    embeddable: true,
    accent: '#2ee58a',
  },
  {
    slug: 'fartonline',
    exe: 'FARTONLINE.EXE',
    name: 'Fart Online',
    tagline: 'Online co-op raft survival for up to 4 players',
    year: '2026',
    kind: 'MULTIPLAYER GAME',
    status: 'LIVE',
    description: [
      'Fart Online is a Unity co-op survival game where up to four players share a raft, and online play means real accounts, friends, invites and room codes rather than a LAN workaround.',
      'The backend runs one Unity dedicated server per room on an EC2 box behind Caddy, with a Node room service handing out short-lived signed join tickets and Supabase handling auth, Postgres and row level security. Voice rides on the game connection itself, so there are no extra servers to pay for.',
    ],
    tech: ['Unity', 'C#', 'Node.js', 'Supabase', 'WebSockets'],
    features: [
      'Accounts, friends, invites and shareable room codes',
      'One dedicated server per room, spinning up on demand',
      'In-game voice chat with push-to-talk and per-player mute',
      'Signed join tickets, per-user rate limits and RLS on every table',
    ],
    screens: [
      { src: '/projects/fartonline-1.jpg', caption: 'Landing' },
      { src: '/projects/fartonline-2.jpg', caption: 'Pick your platform' },
    ],
    demoUrl: 'https://fartonline.vercel.app/',
    sourceUrl: 'https://github.com/ayush78490/fart_online',
    embeddable: true,
    accent: '#c084fc',
  },
  {
    slug: 'deadbeef',
    exe: 'DEADBEEF.EXE',
    name: 'deadbeef',
    tagline: 'Hyprland-inspired tiling window manager for Windows',
    year: '2026',
    kind: 'DESKTOP APP',
    status: 'LIVE',
    description: [
      'deadbeef is a tiling window manager for Windows 10/11, written in Rust. It runs in the background on top of the normal desktop and tiles windows for real: every move is a Win32 call, not a fake overlay.',
      'Inspired by Hyprland, it brings dwindle and master layouts, gaps, gradient borders, per-app window rules, workspaces bound to Windows virtual desktops, a replacement top bar, a launcher and a live settings app with a preview.',
    ],
    tech: ['Rust', 'Win32', 'Direct2D', 'Lua'],
    features: [
      'Dwindle and master layouts with live split resizing',
      'Hyprland-style config with window rules and keybinds',
      'Custom top bar with CPU, memory, volume and battery modules',
      'App launcher, wallpaper picker and Lua scripting',
    ],
    screens: [
      { src: '/projects/deadbeef-1.jpg', caption: 'Landing' },
      { src: '/projects/deadbeef-2.jpg', caption: 'Features' },
    ],
    demoUrl: 'https://deadbeef-inky.vercel.app/',
    sourceUrl: 'https://github.com/ayush78490/deadbeef_windows_tiling_manager',
    embeddable: true,
    accent: '#88c0d0',
  },
  {
    slug: 'pixgallery',
    exe: 'PIXGALLERY.EXE',
    name: 'pixGallery',
    tagline: 'Curated gallery platform for photographers',
    year: '2026',
    kind: 'WEB APP',
    status: 'LIVE',
    description: [
      'pixGallery connects clients with photographers and delivers curated event collections with editorial polish.',
      'Photographers keep shooting into Google Drive; pixGallery turns those folders into a browsable, shareable gallery instead of a link dump.',
    ],
    tech: ['Next.js', 'TypeScript', 'Google Drive API', 'Tailwind'],
    features: [
      'Curated collections sourced straight from Google Drive',
      'Photographer profiles by speciality',
      'Event galleries with editorial layouts',
      'Search across talent and collections',
    ],
    screens: [
      { src: '/projects/pixgallery-1.jpg', caption: 'Landing' },
      { src: '/projects/pixgallery-2.jpg', caption: 'Featured photographers' },
    ],
    demoUrl: 'https://pix-gallery.vercel.app/',
    sourceUrl: 'https://github.com/ayush78490/PIX-GALLERY',
    embeddable: true,
    accent: '#e8e2d0',
  },
  {
    slug: 'gamerarena',
    exe: 'GAMERARENA.EXE',
    name: 'GamersArena',
    tagline: 'BGMI tournaments, leaderboards & rewards',
    year: '2026',
    kind: 'PLATFORM',
    status: 'LIVE',
    description: [
      'GamersArena runs BGMI tournaments end to end: entry and slots, live countdowns, match rooms, leaderboards and prize pools.',
      'Built for organisers who were running events out of spreadsheets and WhatsApp groups.',
    ],
    tech: ['Next.js', 'TypeScript', 'Node.js', 'Realtime'],
    features: [
      'Tournament slots with live registration counts',
      'Countdown timers and match-room details',
      'Prize pools and reward tracking',
      'Player leaderboards across events',
    ],
    screens: [
      { src: '/projects/gamerarena-1.jpg', caption: 'Landing' },
      { src: '/projects/gamerarena-2.jpg', caption: 'Open tournaments' },
    ],
    demoUrl: 'https://www.gamerarena.fun/',
    // sourceUrl: add the repo here if you make it public
    embeddable: true,
    accent: '#e0b64a',
  },
  {
    slug: 'gopredix',
    exe: 'GOPREDIX.EXE',
    name: 'GoPredix',
    tagline: 'On-chain prediction markets',
    year: '2026',
    kind: 'WEB3',
    status: 'LIVE',
    description: [
      'GoPredix lets anyone create a market on a real-world event, then buy or sell YES/NO positions as collective sentiment moves the odds.',
      'Markets settle after results are verified, so correct predictions pay out automatically.',
    ],
    tech: ['Next.js', 'TypeScript', 'Solidity', 'Web3'],
    features: [
      'Create a market on any event with a clear outcome',
      'Trade YES / NO tokens as probabilities shift',
      'Sports, crypto and global-trend categories',
      'Portfolio, leaderboard and on-chain settlement',
    ],
    screens: [{ caption: 'Markets' }, { caption: 'Trade view' }],
    demoUrl: 'https://www.gopredix.xyz/',
    sourceUrl: 'https://github.com/ayush78490/Go-Predix',
    embeddable: true,
    accent: '#6fb6e8',
  },
  {
    slug: 'brainrot',
    exe: 'BRAINROT.EXE',
    name: 'Brainrot',
    tagline: 'Watch your brain rot, one reel at a time',
    year: '2026',
    kind: 'ANDROID APP',
    status: 'LIVE',
    description: [
      'Brainrot counts every Instagram Reel you swipe through, right on your phone. A little brain floats over Reels and gets grosser with every one.',
      'No internet permission, no account, no ads, fully open source. The number is honest enough to be annoying, and that is the point.',
    ],
    tech: ['Kotlin', 'Android', 'Accessibility API'],
    features: [
      'Counts Reels on-device in real time',
      'Floating overlay that decays as you scroll',
      'Zero network permission, nothing leaves the phone',
      'Open source, APK distributed from the site',
    ],
    screens: [
      { src: '/projects/brainrot-1.jpg', caption: 'Landing' },
      { src: '/projects/brainrot-2.jpg', caption: 'The rot scale' },
    ],
    demoUrl: 'https://brain-rot-drab.vercel.app/',
    sourceUrl: 'https://github.com/ayush78490/brainRot',
    embeddable: true,
    accent: '#8ee06a',
  },
  {
    slug: 'makerspace',
    exe: 'MAKERSPACE.EXE',
    name: 'MakerSpace',
    tagline: 'AI hardware design tool',
    year: '2026',
    kind: 'AI TOOL',
    status: 'LIVE',
    description: [
      'MakerSpace turns a conversation into a hardware prototype: describe an idea, sketch it or upload an image, and the AI returns a buildable design with a real parts list.',
      'Finished builds land in a community feed so other makers can fork the idea.',
    ],
    tech: ['Next.js', 'TypeScript', 'AI', 'Node.js'],
    features: [
      'Chat, image or sketch input for a build',
      'Generated parts lists for each prototype',
      'Community feed of maker projects',
      'Build contests and shared designs',
    ],
    screens: [
      { src: '/projects/makerspace-1.jpg', caption: 'Prompt canvas' },
      { src: '/projects/makerspace-2.jpg', caption: 'Community builds' },
    ],
    demoUrl: 'https://www.makersspaces.online/',
    // sourceUrl: add the repo here if you make it public
    embeddable: true,
    accent: '#ff8a3d',
  },
];

export const socialLinks: SocialLink[] = [
  { id: 'email', label: 'EMAIL', handle: 'imzkayush@gmail.com', url: 'mailto:imzkayush@gmail.com' },
  { id: 'github', label: 'GITHUB', handle: '@ayush78490', url: 'https://github.com/ayush78490' },
  { id: 'x', label: 'X / TWITTER', handle: '@zkayush', url: 'https://x.com/zkayush' },
  { id: 'instagram', label: 'INSTAGRAM', handle: '@archived.ayush', url: 'https://www.instagram.com/archived.ayush/' },
  { id: 'reddit', label: 'REDDIT', handle: 'u/archiee_aayuu', url: 'https://www.reddit.com/user/archiee_aayuu/' },
  { id: 'discord', label: 'DISCORD', handle: 'aayuu_69566', url: '' },
];

export const contact: ContactConfig = {
  /** Serverless mail endpoint (api/contact.ts). Leave empty to fall back to a mailto: link. */
  formEndpoint: '/api/contact',
  email: 'imzkayush@gmail.com',
};

export const textFiles = {
  thankYou: ['Thanks for visiting!', "Let's build something", 'interesting together.'],
  currently: { cycle: ['Learning', 'Building', 'Improving'], tagline: 'Same cycle. Different level.' },
};
