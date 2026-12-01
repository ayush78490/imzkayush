import { Prompt, Rule, Tag } from '../components/ui/Terminal';
import { experience } from '../data/portfolio';

export default function Experience() {
  return (
    <article className="app app--exp">
      <Prompt text="EXPERIENCE.LOG" as="h1" />
      <p className="muted">
        {experience.length} ENTRIES FOUND · SORTED BY DATE DESC
      </p>
      <ol className="log stagger">
        {experience.map((x, i) => (
          <li key={x.id} className="log__entry">
            <div className="log__idx">[{String(i + 1).padStart(2, '0')}]</div>
            <div className="log__main">
              <h2 className="log__role">{x.role.toUpperCase()}</h2>
              <p className="log__meta">
                <span className="log__co">@ {x.company}</span>
                <span className="log__date">{x.period}</span>
                {x.location && <span>{x.location}</span>}
              </p>
              <p className="log__desc">{x.description}</p>
              {x.highlights.length > 0 && (
                <ul className="tree">
                  {x.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
              {x.tech.length > 0 && (
                <p className="log__tech">
                  <span className="k">TECH:</span>
                  {x.tech.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <Rule label="END OF LOG" />
    </article>
  );
}
