import { exeFor, iconFor } from '../../apps/registry';
import { formatTime, useClock } from '../../state/hooks';
import { useOS } from '../../state/os';
import { useRoute } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';

export function Taskbar() {
  const now = useClock();
  const route = useRoute();
  const { state, setStart, setMain, focus, setSound } = useOS();
  const running = state.main !== 'closed';
  const pressed = state.main === 'open' && state.active === 'main';

  const onTask = () => {
    if (state.main === 'minimized') setMain('open');
    else if (pressed) setMain('minimized');
    else focus('main');
  };

  return (
    <footer className="taskbar">
      <button
        type="button"
        className={`taskbar__start${state.startOpen ? ' is-down' : ''}`}
        aria-haspopup="menu"
        aria-expanded={state.startOpen}
        aria-controls="start-menu"
        data-start-toggle
        onClick={() => setStart(!state.startOpen)}
      >
        <PixelIcon name="grid" px={2} />
        <span>START</span>
      </button>
      <div className="taskbar__tasks" role="toolbar" aria-label="Running applications">
        {running && (
          <button
            type="button"
            className={`taskbar__task${pressed ? ' is-down' : ''}`}
            aria-pressed={pressed}
            onClick={onTask}
            title={state.main === 'minimized' ? 'Restore window' : 'Minimize window'}
          >
            <PixelIcon name={iconFor(route)} px={1} className="taskbar__task-icon" />
            <span>/{exeFor(route)}</span>
          </button>
        )}
      </div>
      <div className="taskbar__tray">
        <PixelIcon name="wifi" px={2} label="Online" />
        <button
          type="button"
          className="taskbar__tray-btn"
          onClick={() => setSound(!state.sound)}
          aria-label={state.sound ? 'Turn sound off' : 'Turn sound on'}
          aria-pressed={state.sound}
        >
          <PixelIcon name={state.sound ? 'speaker' : 'speakerOff'} px={2} />
        </button>
        <PixelIcon name="battery" px={2} label="Battery full" />
        <span className="taskbar__sep" aria-hidden="true" />
        <time dateTime={now.toISOString()} className="taskbar__clock">
          {formatTime(now)}
        </time>
      </div>
    </footer>
  );
}
