import { education, experience, projects, skills } from '../data/portfolio';
import type { IconName } from '../components/pixel/icons';
import type { Route } from '../state/router';

export interface NavItem {
  app: 'about' | 'education' | 'experience' | 'projects' | 'contact' | 'terminal';
  label: string;
  exe: string;
  icon: IconName;
  path: string;
  hint: string;
}

export const NAV_ITEMS: NavItem[] = [
  { app: 'about', label: 'ABOUT ME', exe: 'ABOUT.EXE', icon: 'user', path: '/about', hint: 'Who is behind this machine' },
  { app: 'education', label: 'EDUCATION', exe: 'EDUCATION.EXE', icon: 'education', path: '/education', hint: 'Education log' },
  { app: 'experience', label: 'EXPERIENCE', exe: 'EXPERIENCE.EXE', icon: 'experience', path: '/experience', hint: 'Work history' },
  { app: 'projects', label: 'PROJECTS', exe: 'PROJECTS.EXE', icon: 'folder', path: '/projects', hint: 'Things I have built' },
  { app: 'contact', label: 'CONTACT', exe: 'CONTACT.EXE', icon: 'mail', path: '/contact', hint: 'Send a message' },
  { app: 'terminal', label: 'TERMINAL', exe: 'TERMINAL.EXE', icon: 'terminal', path: '/terminal', hint: 'A real shell, powered by ttyd' },
];

export function findProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Which nav entry lights up for a given route. */
export function navAppFor(route: Route): NavItem['app'] | null {
  switch (route.app) {
    case 'project':
    case 'browser':
    case 'source':
      return 'projects';
    case 'about':
    case 'education':
    case 'experience':
    case 'projects':
    case 'contact':
    case 'terminal':
      return route.app;
    default:
      return null;
  }
}

export function exeFor(route: Route): string {
  switch (route.app) {
    case 'home':
      return 'WELCOME.EXE';
    case 'project':
      return findProject(route.slug)?.exe ?? 'UNKNOWN.EXE';
    case 'browser':
      return 'BROWSER.EXE';
    case 'source':
      return 'SOURCE.EXE';
    case 'notfound':
      return 'ERROR.EXE';
    default:
      return NAV_ITEMS.find((n) => n.app === route.app)!.exe;
  }
}

export function iconFor(route: Route): IconName {
  switch (route.app) {
    case 'home':
      return 'computer';
    case 'project':
    case 'source':
      return 'app';
    case 'browser':
      return 'computer';
    case 'notfound':
      return 'file';
    default:
      return NAV_ITEMS.find((n) => n.app === route.app)!.icon;
  }
}

/** DOS-style path shown in the main window status bar. */
export function dosPath(route: Route): string {
  const root = 'C:\\AYUSH';
  switch (route.app) {
    case 'home':
      return `${root}\\WELCOME.EXE`;
    case 'project':
      return `${root}\\PROJECTS\\${exeFor(route)}`;
    case 'browser':
      return `${root}\\PROJECTS\\${findProject(route.slug)?.name.toUpperCase() ?? '?'}\\DEMO.URL`;
    case 'source':
      return `${root}\\PROJECTS\\${findProject(route.slug)?.name.toUpperCase() ?? '?'}\\SRC`;
    case 'notfound':
      return `${root}\\???`;
    default:
      return `${root}\\${exeFor(route)}`;
  }
}

/* ---------------- search index (used by the top-bar search) ---------------- */
export interface SearchEntry {
  label: string;
  detail: string;
  path: string;
  icon: IconName;
  keywords: string;
}

export const SEARCH_INDEX: SearchEntry[] = [
  { label: 'WELCOME.EXE', detail: 'Home', path: '/', icon: 'computer', keywords: 'home welcome start' },
  ...NAV_ITEMS.map((n) => ({ label: n.exe, detail: n.hint, path: n.path, icon: n.icon, keywords: n.label })),
  ...projects.map((p) => ({
    label: p.exe,
    detail: p.tagline,
    path: `/projects/${p.slug}`,
    icon: 'app' as IconName,
    keywords: [p.name, p.kind, ...p.tech].join(' '),
  })),
  ...skills.flatMap((g) =>
    g.items.map((s) => ({ label: s, detail: `Skill · ${g.label}`, path: '/about', icon: 'code' as IconName, keywords: g.label })),
  ),
  ...education.map((e) => ({
    label: `${e.title} · ${e.field}`,
    detail: e.institution,
    path: '/education',
    icon: 'education' as IconName,
    keywords: e.coursework.join(' '),
  })),
  ...experience.map((e) => ({
    label: e.role,
    detail: e.company,
    path: '/experience',
    icon: 'experience' as IconName,
    keywords: e.tech.join(' '),
  })),
];

export function search(q: string): SearchEntry[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const scored = SEARCH_INDEX.map((e) => {
    const label = e.label.toLowerCase();
    const hay = `${label} ${e.detail.toLowerCase()} ${e.keywords.toLowerCase()}`;
    const score = label.startsWith(needle) ? 3 : label.includes(needle) ? 2 : hay.includes(needle) ? 1 : 0;
    return { e, score };
  }).filter((x) => x.score > 0);
  scored.sort((a, b) => b.score - a.score);
  // de-duplicate identical label+path combos (e.g. skills in several groups)
  const seen = new Set<string>();
  return scored
    .map((x) => x.e)
    .filter((e) => {
      const k = e.label + e.path;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 7);
}
