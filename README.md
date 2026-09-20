# AYUSH_OS

A developer portfolio that runs like a tiny retro operating system. React + TypeScript + Vite, no UI library.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build into dist/
```

## Editing content

Everything a visitor reads is in **`src/data/portfolio.ts`** (profile, education, experience, projects, social links, skills, contact).
UI components never hard-code content. Entries marked `// TODO: replace` are placeholders.

### Projects

| field        | meaning |
| ------------ | ------- |
| `demoUrl`    | Opens in the in-OS browser (`/projects/<slug>/demo`). |
| `sourceUrl`  | GitHub URLs open in `SOURCE.EXE` (repo stats, file list, README via the public GitHub API). Other URLs open in the in-OS browser. |
| `embeddable` | `true` / `'unknown'` try to frame the site; `false` goes straight to the `BROWSER_ERROR.EXE` screen. Browsers hide whether a cross-origin frame was refused, so set `false` for any site that sends `X-Frame-Options` or CSP `frame-ancestors` (GitHub, most big platforms). |
| `screens`    | Add `src: '/projects/<file>.png'` (files in `public/projects/`) to replace the generated pixel placeholders. Images are lazy-loaded. |

All five current projects were verified to allow framing, so they run inside `BROWSER.EXE`. Re-check with the console: a refused frame logs *"Refused to display ... in a frame"*.

### Avatar

The pixel portrait in `src/components/art/sprites.ts` is generated from a photo by `scripts/pixelize.py` (Pillow + numpy):

```bash
python scripts/pixelize.py 132,64,516,545 44 26 16   # crop(l,t,r,b)  width  bg-tolerance  colours
```

It removes the background by flood-filling from the frame edges, keeps the largest blob, colour-grades, quantises, adds a 1px outline, and prints the sprite rows + palette to paste back in. Previews are written next to the script.

## Mail engine (CONTACT.EXE)

`CONTACT.EXE` posts to **`api/contact.ts`**, a serverless function that sends the message with nodemailer over Gmail. It delivers two mails: the message to you (with `Reply-To` set to the sender, so hitting reply answers them directly) and a short "message received" acknowledgement to the sender (disable with `CONTACT_AUTOREPLY=off`).

Also included: field validation, a hidden honeypot field, a 5-per-hour-per-IP rate limit, and a fallback that opens the visitor's own mail client if the server is unreachable.

### Credentials

Never commit them: `.env*` is gitignored. Copy `.env.example` to `.env.local` and fill in one of the two auth modes.

**App password (simplest).** Google Account → Security → 2-Step Verification → App passwords → generate one for "Mail". Then:

```
MAIL_USER=imzkayush@gmail.com
MAIL_APP_PASSWORD=abcd efgh ijkl mnop
```

**OAuth2 (if you have a Google Cloud client).** Use these instead of the app password:

```
MAIL_USER=imzkayush@gmail.com
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
```

`npm run dev` prints which mail mode it loaded on startup (`mail: you@gmail.com via app password`, or a warning if nothing is configured) and re-reads `.env.local` on every request, so credential edits take effect without restarting.

In production put the same keys in the host's environment variables (Vercel: Project → Settings → Environment Variables), then redeploy. `npm run dev` picks up `.env.local` automatically and serves `/api/contact` locally, so you can test before deploying.

Without credentials the endpoint answers `503` and the form falls back to a pre-filled `mailto:` link — nothing breaks.

## Architecture

```
src/
  data/            content + types
  state/           router (History API), OS reducer/context, sound, hooks
  apps/            programs that run inside the main window (About, Projects, Browser, ...)
  components/
    window/        Window, WindowHeader, WindowControls (the reusable window system)
    windows/       ApplicationWindow (main window), Navigation/System/TextFile windows
    shell/         TopBar, Search, Taskbar, StartMenu, boot/shutdown screens, toasts
    pixel/         sprite engine: pixel art authored as string grids -> SVG paths
    art/           desk scene, mascot, clouds
    ui/            RetroButton, Terminal primitives, PixelCursor, ScreenArt
  styles/          tokens, base, window, shell, apps
```

- Routes: `/`, `/about`, `/education`, `/experience`, `/projects`, `/projects/:slug`, `/projects/:slug/demo`, `/projects/:slug/source`, `/contact`. Browser back/forward walk through apps; the in-app BACK button uses real history when possible.
- Every app except WELCOME is code-split and loaded on first open.
- Sound is off by default (synthesised with Web Audio, no files).
- Respects `prefers-reduced-motion` (no boot screen, no typing, no animations).

## Deploying

It's a single-page app, so unknown paths must serve `index.html`. `vercel.json` (Vercel) and `public/_redirects` (Netlify) are included. For other hosts, add the equivalent rewrite.
