import { PixelIcon } from '../pixel/PixelIcon';

export interface WindowControlHandlers {
  onClose?: () => void;
  onMaximize?: () => void;
  onMinimize?: () => void;
  maximized?: boolean;
  /** Human name used in accessible labels, e.g. "ABOUT.EXE". */
  name: string;
}

export function WindowControls({ onClose, onMaximize, onMinimize, maximized, name }: WindowControlHandlers) {
  return (
    <div className="win-ctl" role="group" aria-label={`${name} window controls`}>
      <button type="button" className="win-ctl__btn" onClick={onClose} aria-label={`Close ${name}`} title="Close">
        <PixelIcon name="close" px={2} />
      </button>
      <button
        type="button"
        className="win-ctl__btn"
        onClick={onMaximize}
        aria-label={`${maximized ? 'Restore' : 'Maximize'} ${name}`}
        aria-pressed={maximized}
        title={maximized ? 'Restore' : 'Maximize'}
      >
        <PixelIcon name={maximized ? 'restore' : 'maximize'} px={2} />
      </button>
      <button type="button" className="win-ctl__btn" onClick={onMinimize} aria-label={`Minimize ${name}`} title="Minimize">
        <PixelIcon name="minimize" px={2} />
      </button>
    </div>
  );
}
