import { AVATAR, AVATAR_PALETTE } from '../components/art/sprites';
import { PixelSprite } from '../components/pixel/PixelSprite';
import { Field, Prompt, Rule, Tag } from '../components/ui/Terminal';
import { profile, skills } from '../data/portfolio';

export default function About() {
  return (
    <article className="app app--about">
      <Prompt text="USER_PROFILE" as="h1" />
      <div className="about__head">
        <div className="about__avatar" aria-hidden="true">
          <PixelSprite rows={AVATAR} palette={AVATAR_PALETTE} />
        </div>
        <dl className="fields">
          <Field k="NAME">{profile.name.toUpperCase()}</Field>
          <Field k="ROLE">{profile.role.toUpperCase()}</Field>
          <Field k="LOCATION">{profile.location.toUpperCase()}</Field>
          <Field k="STATUS">
            <span className="ok">
              <span className="led" aria-hidden="true" /> {profile.status.toUpperCase()} · OPEN TO {profile.openTo.toUpperCase()}
            </span>
          </Field>
        </dl>
      </div>

      <Rule label="README.TXT" />
      <div className="about__bio stagger">
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="cols">
        <section className="stagger">
          <Prompt text="INTERESTS" delay={200} />
          <ul className="tree">
            {profile.interests.map((i) => (
              <li key={i}>{i.toUpperCase()}</li>
            ))}
          </ul>
        </section>
        <section className="stagger">
          <Prompt text="CURRENT_FOCUS" delay={350} />
          <ul className="tree">
            {profile.currentFocus.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      </div>

      <Prompt text="TECHNOLOGIES" delay={500} />
      <div className="skills stagger" id="skills">
        {skills.map((g) => (
          <div className="skills__row" key={g.label}>
            <span className="skills__label">{g.label}</span>
            <span className="skills__items">
              {g.items.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </span>
          </div>
        ))}
      </div>

      <Prompt text="PHILOSOPHY.TXT" delay={650} />
      <ol className="philosophy stagger">
        {profile.philosophy.map((p, i) => (
          <li key={p}>
            <span className="philosophy__n">{String(i + 1).padStart(2, '0')}</span> {p}
          </li>
        ))}
      </ol>
    </article>
  );
}
