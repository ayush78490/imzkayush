export interface Profile {
  name: string;
  handle: string;
  greeting: string;
  roles: string[];
  role: string;
  intro: string;
  bio: string[];
  location: string;
  locationFlag: 'IN' | null;
  status: string;
  currently: string;
  openTo: string;
  interests: string[];
  philosophy: string[];
  currentFocus: string[];
}

export interface EducationEntry {
  id: string;
  year: string;
  title: string;
  field: string;
  institution: string;
  period: string;
  coursework: string[];
  achievements: string[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  description: string;
  highlights: string[];
  tech: string[];
}

/**
 * `embeddable` tells the internal browser whether the live site can be framed.
 *  - true      -> render inside /BROWSER.EXE
 *  - false     -> skip straight to /BROWSER_ERROR.EXE (site sends X-Frame-Options / CSP frame-ancestors)
 *  - 'unknown' -> try to frame it; fall back to the error screen on timeout or if the visitor reports a blank page
 */
export type Embeddable = boolean | 'unknown';

export interface ProjectScreen {
  /** Optional image path (put files in /public/projects). When omitted a pixel placeholder is generated. */
  src?: string;
  caption: string;
}

export interface Project {
  slug: string;
  exe: string;
  name: string;
  tagline: string;
  year: string;
  kind: string;
  status: 'LIVE' | 'IN DEV' | 'ARCHIVED';
  description: string[];
  tech: string[];
  features: string[];
  screens: ProjectScreen[];
  demoUrl?: string;
  sourceUrl?: string;
  embeddable: Embeddable;
  accent: string;
}

export interface SocialLink {
  id: 'email' | 'github' | 'linkedin' | 'x' | 'instagram' | 'reddit' | 'discord';
  label: string;
  handle: string;
  /** Empty for handle-only entries (Discord): the row copies the handle instead of linking. */
  url: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface ContactConfig {
  /**
   * Optional POST endpoint (Formspree, Getform, your own API…) that accepts JSON
   * `{ name, email, message }`. Leave empty to fall back to a pre-filled mailto: link.
   */
  formEndpoint: string;
  email: string;
}
