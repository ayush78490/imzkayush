import { Prompt, Rule, Tag } from '../components/ui/Terminal';
import { education } from '../data/portfolio';

export default function Education() {
  // oldest first reads like a log
  const entries = [...education].sort((a, b) => a.year.localeCompare(b.year));
  return (
    <article className="app app--edu">
      <Prompt text="EDUCATION.LOG" as="h1" />
      <p className="muted">$ tree ~/education --chronological</p>
      <ol className="timeline stagger">
        {entries.map((e, i) => (
          <li key={e.id} className="timeline__item">
            <div className="timeline__year">{e.year}</div>
            <div className="timeline__body">
              <h2 className="timeline__title">
                <span className="timeline__branch" aria-hidden="true">
                  {i === entries.length - 1 ? '└──' : '├──'}
                </span>{' '}
                {e.title} / {e.field}
              </h2>
              <p className="timeline__meta">
                {e.institution} · {e.period}
              </p>
              <div className="timeline__sub">
                {e.coursework.length > 0 && (
                  <>
                    <p className="k">COURSEWORK:</p>
                    <p className="tags">
                      {e.coursework.map((c) => (
                        <Tag key={c}>{c}</Tag>
                      ))}
                    </p>
                  </>
                )}
                {e.achievements.length > 0 && (
                  <>
                    <p className="k">ACHIEVEMENTS:</p>
                    <ul className="tree">
                      {e.achievements.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <Rule label="EOF" />
    </article>
  );
}
