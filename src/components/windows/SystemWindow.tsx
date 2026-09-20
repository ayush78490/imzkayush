import { useEffect, useState } from 'react';
import { OS_NAME, OS_VERSION, profile } from '../../data/portfolio';
import { useOS } from '../../state/os';
import { navigate } from '../../state/router';
import { FLAG_IN, FLAG_PALETTE } from '../art/sprites';
import { PixelIcon } from '../pixel/PixelIcon';
import { PixelSprite } from '../pixel/PixelSprite';
import { Window } from '../window/Window';

const START = Date.now();

function Uptime() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setS(Math.floor((Date.now() - START) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return (
    <span className="tabular" aria-label={`Session uptime ${mm} minutes ${ss} seconds`}>
      {mm}:{ss}
    </span>
  );
}

export function SystemWindow() {
  const { state, shade, toast, setMain } = useOS();
  return (
    <Window
      id="system"
      as="aside"
      title="/SYSTEM.EXE"
      className="sys-win"
      shaded={state.side.system.shaded}
      onClose={() => toast('SYSTEM.EXE keeps the lights on. It stays.', 'error')}
      onMaximize={() => {
        navigate('/about');
        if (state.main !== 'open') setMain('open');
      }}
      onMinimize={() => shade('system')}
    >
      <dl className="sys">
        <div className="sys__row sys__row--status">
          <dt>
            <PixelIcon name="computer" px={2} className="sys__pc" />
            STATUS:
          </dt>
          <dd className="sys__ok">
            <span className="led" aria-hidden="true" /> {profile.status.toUpperCase()}
          </dd>
        </div>
        <div className="sys__row">
          <dt>SYSTEM:</dt>
          <dd>
            {OS_NAME} {OS_VERSION}
          </dd>
        </div>
        <div className="sys__row">
          <dt>LOCATION:</dt>
          <dd className="sys__loc">
            {profile.location.toUpperCase()}
            {profile.locationFlag === 'IN' && <PixelSprite rows={FLAG_IN} palette={FLAG_PALETTE} scale={2} className="sys__flag" title="Flag of India" />}
          </dd>
        </div>
        <div className="sys__row">
          <dt>CURRENTLY:</dt>
          <dd>{profile.currently.toUpperCase()}</dd>
        </div>
        <div className="sys__row">
          <dt>OPEN TO:</dt>
          <dd>{profile.openTo.toUpperCase()}</dd>
        </div>
        <div className="sys__row">
          <dt>INTERESTS:</dt>
          <dd className="sys__tags">
            {['WEB', 'AI', 'GAMES', 'VR', 'WEB3'].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </dd>
        </div>
        <div className="sys__row sys__row--meta">
          <dt>UPTIME:</dt>
          <dd>
            <Uptime />
          </dd>
        </div>
        <div className="sys__row sys__row--meta">
          <dt>CPU:</dt>
          <dd className="sys__cpu" aria-label="CPU load, decorative">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} style={{ '--i': i } as React.CSSProperties} />
            ))}
          </dd>
        </div>
      </dl>
    </Window>
  );
}
