import { OS_NAME, OS_VERSION } from '../../data/portfolio';
import { formatDate, formatTime, useClock } from '../../state/hooks';
import { useOS } from '../../state/os';
import { PixelIcon } from '../pixel/PixelIcon';
import { Search } from './Search';

export function TopBar() {
  const now = useClock();
  const { state, setStart, setSound } = useOS();
  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar__grid"
        aria-label="Open start menu"
        aria-haspopup="menu"
        aria-expanded={state.startOpen}
        aria-controls="start-menu"
        data-start-toggle
        onClick={() => setStart(!state.startOpen)}
      >
        <PixelIcon name="grid" px={2} />
      </button>
      <Search />
      <div className="topbar__spacer" />
      <button
        type="button"
        className="topbar__sound"
        aria-pressed={state.sound}
        onClick={() => setSound(!state.sound)}
        title="Toggle UI sounds"
      >
        [SOUND: {state.sound ? 'ON' : 'OFF'}]
      </button>
      <div className="topbar__sys" aria-label="System clock">
        <span className="topbar__os">
          {OS_NAME} {OS_VERSION}
        </span>
        <span className="topbar__sep" aria-hidden="true" />
        <time dateTime={now.toISOString()} className="topbar__time">
          <span className="topbar__date">{formatDate(now)}</span>
          <span>{formatTime(now)}</span>
        </time>
      </div>
    </header>
  );
}
