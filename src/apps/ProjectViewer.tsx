import { RetroButton } from '../components/ui/RetroButton';
import { ScreenArt } from '../components/ui/ScreenArt';
import { Prompt, Rule, Tag } from '../components/ui/Terminal';
import { projects } from '../data/portfolio';
import { goBack } from '../state/router';
import { findProject } from './registry';
import NotFound from './NotFound';

export default function ProjectViewer({ slug }: { slug: string }) {
  const p = findProject(slug);
  if (!p) return <NotFound path={`/projects/${slug}`} />;
  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <article className="app app--project" style={{ '--accent': p.accent } as React.CSSProperties}>
      <div className="proj__head">
        <div>
          <p className="proj__kicker">
            [{String(i + 1).padStart(2, '0')}] {p.kind} · {p.year} ·{' '}
            <span className={`pcard__status pcard__status--${p.status.replace(' ', '').toLowerCase()}`}>{p.status}</span>
          </p>
          <h1 className="proj__name">{p.name.toUpperCase()}</h1>
          <p className="proj__tagline">{p.tagline}</p>
        </div>
      </div>

      <div className="proj__actions" role="toolbar" aria-label="Project actions">
        {p.demoUrl && (
          <RetroButton to={`/projects/${p.slug}/demo`} icon="computer">
            LIVE DEMO
          </RetroButton>
        )}
        {p.sourceUrl && (
          <RetroButton to={`/projects/${p.slug}/source`} icon="code" variant="ghost">
            SOURCE CODE
          </RetroButton>
        )}
        <RetroButton icon="back" variant="ghost" onClick={() => goBack('/projects')}>
          BACK
        </RetroButton>
      </div>

      <div className="proj__screens stagger">
        {p.screens.map((s, n) => (
          <figure key={s.caption} className="shot">
            <div className="shot__frame">
              {s.src ? <img src={s.src} alt={`${p.name}: ${s.caption}`} loading="lazy" decoding="async" /> : <ScreenArt seed={p.slug + n} accent={p.accent} />}
            </div>
            <figcaption>
              SCREEN_{String(n + 1).padStart(2, '0')}.PNG · {s.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <section>
        <Prompt text="DESCRIPTION" delay={150} />
        <div className="stagger">
          {p.description.map((d) => (
            <p key={d}>{d}</p>
          ))}
        </div>
      </section>

      <div className="cols">
        <section>
          <Prompt text="TECHNOLOGIES" delay={300} />
          <p className="tags">
            {p.tech.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </p>
        </section>
        <section>
          <Prompt text="FEATURES" delay={450} />
          <ul className="tree">
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      </div>

      <Rule />
      <nav className="proj__pager" aria-label="More projects">
        <RetroButton to={`/projects/${prev.slug}`} icon="back" variant="ghost" size="sm">
          {prev.exe}
        </RetroButton>
        <RetroButton to={`/projects/${next.slug}`} icon="forward" variant="ghost" size="sm">
          {next.exe}
        </RetroButton>
      </nav>
    </article>
  );
}
