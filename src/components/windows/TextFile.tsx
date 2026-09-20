import { useOS, type SideWindowId } from '../../state/os';
import { navigate } from '../../state/router';
import { Window } from '../window/Window';

interface TextFileProps {
  id: Exclude<SideWindowId, 'nav' | 'system'>;
  title: string;
  /** Route opened when the file is "maximized" into the main window. */
  opensIn: string;
  children: React.ReactNode;
}

/** Small notepad-style window on the desktop. */
export function TextFile({ id, title, opensIn, children }: TextFileProps) {
  const { state, closeSide, shade, setMain } = useOS();
  const s = state.side[id];
  if (s.closed) return null;
  return (
    <Window
      id={id}
      title={title}
      variant="paper"
      className="txt-win"
      shaded={s.shaded}
      onClose={() => closeSide(id)}
      onMinimize={() => shade(id)}
      onMaximize={() => {
        navigate(opensIn);
        if (state.main !== 'open') setMain('open');
      }}
    >
      <div className="txt">{children}</div>
    </Window>
  );
}
