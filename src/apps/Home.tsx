import { DeskScene } from '../components/art/DeskScene';
import { RetroButton } from '../components/ui/RetroButton';
import { Cursor } from '../components/ui/Terminal';
import { profile } from '../data/portfolio';
import { useTypewriter } from '../state/hooks';

export function Home() {
  const name = useTypewriter(profile.name.toUpperCase(), 90, 250);
  return (
    <div className="home">
      <div className="home__text">
        <p className="home__hello">
          <span className="prompt__caret" aria-hidden="true">
            &gt;
          </span>{' '}
          {profile.greeting}
        </p>
        <h1 className="home__name" aria-label={profile.name}>
          <span aria-hidden="true">{name}</span>
          <Cursor className="home__cursor" />
        </h1>
        <p className="home__roles">
          {profile.roles.map((r, i) => (
            <span key={r}>
              {i > 0 && (
                <span className="home__dot" aria-hidden="true">
                  •
                </span>
              )}
              {r}
            </span>
          ))}
        </p>
        <p className="home__intro">{profile.intro}</p>
        <div className="home__cta">
          <RetroButton to="/projects">EXPLORE MY WORK</RetroButton>
          <RetroButton to="/about" variant="ghost">
            WHO AM I?
          </RetroButton>
        </div>
        <p className="home__tip">
          TIP: every app opens right here. Search with <kbd>CTRL+K</kbd>.
        </p>
      </div>
      <div className="home__art">
        <DeskScene className="home__scene" />
      </div>
    </div>
  );
}
