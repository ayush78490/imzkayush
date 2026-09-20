import { PixelIcon } from '../components/pixel/PixelIcon';
import { RetroButton } from '../components/ui/RetroButton';
import { ScreenArt } from '../components/ui/ScreenArt';
import { Prompt, Tag } from '../components/ui/Terminal';
import { projects } from '../data/portfolio';
import { navigate } from '../state/router';

export default function ProjectExplorer() {
  return (
    <article className="app app--projects">
      <Prompt text="PROJECTS" as="h1" />
      <div className="explorer__bar" aria-hidden="true">
        <span>
          <PixelIcon name="folder" px={1} /> C:\AYUSH\PROJECTS\
        </span>
        <span>{projects.length} OBJECT(S)</span>
      </div>
      <ul className="explorer stagger">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className="pcard"
            style={{ '--accent': p.accent } as React.CSSProperties}
            // The OPEN link is the accessible target; clicking anywhere on the card is a mouse convenience.
            onClick={(e) => {
              if (!(e.target as HTMLElement).closest('a, button')) navigate(`/projects/${p.slug}`);
            }}
          >
            <div className="pcard__thumb">
              {p.screens[0]?.src ? (
                <img src={p.screens[0].src} alt="" loading="lazy" decoding="async" />
              ) : (
                <ScreenArt seed={p.slug + 0} accent={p.accent} />
              )}
              <span className={`pcard__status pcard__status--${p.status.replace(' ', '').toLowerCase()}`}>{p.status}</span>
            </div>
            <div className="pcard__info">
              <h2 className="pcard__name">
                <span className="pcard__idx">[{String(i + 1).padStart(2, '0')}]</span> {p.exe}
              </h2>
              <p className="pcard__tag">{p.tagline}</p>
              <p className="pcard__meta">
                {p.kind} · {p.year}
              </p>
              <p className="pcard__tech">
                <span className="k">TECH:</span>
                {p.tech.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </p>
            </div>
            <div className="pcard__actions">
              <RetroButton to={`/projects/${p.slug}`} aria-label={`Open ${p.name}`}>
                OPEN
              </RetroButton>
            </div>
          </li>
        ))}
      </ul>
      <p className="muted small">DOUBLE-CLICK NOT REQUIRED. THIS IS A FRIENDLY OS.</p>
    </article>
  );
}
