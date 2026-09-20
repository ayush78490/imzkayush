import { NAV_ITEMS } from '../../apps/registry';
import { useOS } from '../../state/os';
import { navigate } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';
import type { IconName } from '../pixel/icons';

const ICONS: { label: string; path: string; icon: IconName }[] = [
  { label: 'WELCOME.EXE', path: '/', icon: 'computer' },
  ...NAV_ITEMS.map((n) => ({ label: n.exe, path: n.path, icon: n.icon })),
];

/** Shown in the main window's slot while it is closed or minimized. */
export function DesktopIcons() {
  const { state, setMain } = useOS();
  return (
    <div className="desk-icons">
      <p className="desk-icons__hint">
        {state.main === 'minimized' ? '/MAIN WINDOW MINIMIZED — RESTORE IT FROM THE TASKBAR, OR OPEN A PROGRAM:' : 'NO PROGRAMS RUNNING. OPEN ONE:'}
      </p>
      <ul className="desk-icons__grid">
        {ICONS.map((i) => (
          <li key={i.label}>
            <button
              type="button"
              className="desk-icon"
              onClick={() => {
                navigate(i.path);
                setMain('open');
              }}
            >
              <span className="desk-icon__img">
                <PixelIcon name={i.icon} px={3} />
              </span>
              <span className="desk-icon__label">{i.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
