import { useEffect, useState } from 'react';
import { useWindowTitle } from '../components/windows/ApplicationWindow';
import { PixelIcon } from '../components/pixel/PixelIcon';
import { RetroButton } from '../components/ui/RetroButton';
import { LoadingBar, Prompt, Rule } from '../components/ui/Terminal';
import { goBack } from '../state/router';
import { Browser } from './BrowserWindow';
import { findProject } from './registry';
import NotFound from './NotFound';

interface RepoInfo {
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  updated_at: string;
  default_branch: string;
  html_url: string;
  license: { spdx_id: string } | null;
}
interface RepoEntry {
  name: string;
  type: 'file' | 'dir' | string;
  html_url: string;
}
interface RepoData {
  info: RepoInfo;
  files: RepoEntry[];
  readme: string | null;
}

type Load = { state: 'loading' } | { state: 'ok'; data: RepoData } | { state: 'error'; code: number | 'network' };

// Session cache: re-opening SOURCE.EXE never re-hits the API.
const cache = new Map<string, Promise<RepoData>>();

function parseGitHub(url: string): { owner: string; repo: string } | null {
  const m = url.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/#?]+)/i);
  return m ? { owner: m[1], repo: m[2].replace(/\.git$/, '') } : null;
}

class HttpError extends Error {
  constructor(public code: number) {
    super(String(code));
  }
}

async function fetchRepo(owner: string, repo: string): Promise<RepoData> {
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const json = async <T,>(u: string) => {
    const r = await fetch(u, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new HttpError(r.status);
    return (await r.json()) as T;
  };
  const [info, files, readme] = await Promise.all([
    json<RepoInfo>(base),
    json<RepoEntry[]>(`${base}/contents`).catch(() => [] as RepoEntry[]),
    fetch(`${base}/readme`, { headers: { Accept: 'application/vnd.github.raw' } })
      .then((r) => (r.ok ? r.text() : null))
      .catch(() => null),
  ]);
  return { info, files, readme };
}

/** Strips markdown down to something that reads well as terminal text. */
function plainReadme(md: string): string {
  return md
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s*(.*)$/gm, (_, t: string) => `» ${t.toUpperCase()}`)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`{3}[\s\S]*?`{3}/g, (block) => block.replace(/`{3}\w*\n?/g, ''))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 6000);
}

export default function SourceViewer({ slug }: { slug: string }) {
  const p = findProject(slug);
  if (!p?.sourceUrl) return <NotFound path={`/projects/${slug}/source`} />;
  const gh = parseGitHub(p.sourceUrl);
  // Not on GitHub: fall back to the internal browser.
  if (!gh) return <Browser url={p.sourceUrl} name={`${p.name} source`} slug={slug} embeddable="unknown" />;
  return <Repo owner={gh.owner} repo={gh.repo} url={p.sourceUrl} slug={slug} name={p.name} />;
}

function Repo({ owner, repo, url, slug, name }: { owner: string; repo: string; url: string; slug: string; name: string }) {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const key = `${owner}/${repo}`;
  useWindowTitle(load.state === 'error' ? 'SOURCE_ERROR.EXE' : 'SOURCE.EXE');

  useEffect(() => {
    let alive = true;
    if (!cache.has(key)) cache.set(key, fetchRepo(owner, repo));
    cache
      .get(key)!
      .then((data) => alive && setLoad({ state: 'ok', data }))
      .catch((e: unknown) => {
        cache.delete(key);
        if (alive) setLoad({ state: 'error', code: e instanceof HttpError ? e.code : 'network' });
      });
    return () => {
      alive = false;
    };
  }, [key, owner, repo]);

  const back = () => goBack(`/projects/${slug}`);

  if (load.state === 'loading') {
    return (
      <div className="app app--source">
        <Prompt text={`git clone ${key}`} as="h1" />
        <p className="muted">RECEIVING OBJECTS...</p>
        <LoadingBar label="Fetching repository" />
      </div>
    );
  }

  if (load.state === 'error') {
    const msg =
      load.code === 404
        ? 'REPOSITORY NOT FOUND (OR PRIVATE).'
        : load.code === 403 || load.code === 429
          ? 'GITHUB RATE LIMIT REACHED. TRY AGAIN IN A FEW MINUTES.'
          : 'COULD NOT REACH GITHUB.';
    return (
      <div className="app app--source">
        <div className="bsod">
          <Prompt text="FATAL: UNABLE TO READ SOURCE" as="h1" />
          <p className="berr__big">{msg}</p>
          <p className="muted">
            {key} · code {String(load.code)}
          </p>
          <div className="row">
            <RetroButton external={url} icon="external">
              OPEN ON GITHUB
            </RetroButton>
            <RetroButton variant="ghost" icon="back" onClick={back}>
              BACK
            </RetroButton>
          </div>
        </div>
      </div>
    );
  }

  const { info, files, readme } = load.data;
  const sorted = [...files].sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));

  return (
    <article className="app app--source">
      <Prompt text={`~/src/${info.full_name}`} as="h1" />
      <p>{info.description ?? `Source code for ${name}.`}</p>
      <dl className="repo__stats">
        <div>
          <dt>★ STARS</dt>
          <dd>{info.stargazers_count}</dd>
        </div>
        <div>
          <dt>⑂ FORKS</dt>
          <dd>{info.forks_count}</dd>
        </div>
        <div>
          <dt>LANG</dt>
          <dd>{info.language ?? '—'}</dd>
        </div>
        <div>
          <dt>BRANCH</dt>
          <dd>{info.default_branch}</dd>
        </div>
        <div>
          <dt>UPDATED</dt>
          <dd>{new Date(info.updated_at).toISOString().slice(0, 10)}</dd>
        </div>
        {info.license && (
          <div>
            <dt>LICENSE</dt>
            <dd>{info.license.spdx_id}</dd>
          </div>
        )}
      </dl>
      <div className="row">
        <RetroButton external={info.html_url} icon="external">
          OPEN ON GITHUB
        </RetroButton>
        <RetroButton variant="ghost" icon="back" onClick={back}>
          BACK
        </RetroButton>
      </div>

      <Rule label={`DIR ${sorted.length} ITEMS`} />
      <ul className="repo__files">
        {sorted.map((f) => (
          <li key={f.name}>
            <a href={f.html_url} target="_blank" rel="noopener noreferrer">
              <PixelIcon name={f.type === 'dir' ? 'folder' : 'file'} px={1} />
              <span>{f.name}</span>
              {f.type === 'dir' && <span className="muted">&lt;DIR&gt;</span>}
            </a>
          </li>
        ))}
      </ul>

      {readme && (
        <>
          <Rule label="README.MD" />
          <pre className="repo__readme">{plainReadme(readme)}</pre>
        </>
      )}
    </article>
  );
}
