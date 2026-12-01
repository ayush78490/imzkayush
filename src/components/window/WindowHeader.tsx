import { WindowControls, type WindowControlHandlers } from './WindowControls';

interface WindowHeaderProps extends WindowControlHandlers {
  title: string;
  titleId: string;
  onDoubleClick?: () => void;
  onPointerDown?: (e: React.PointerEvent) => void;
}

export function WindowHeader({ title, titleId, onDoubleClick, onPointerDown, ...controls }: WindowHeaderProps) {
  return (
    <header
      className={`win__bar${onPointerDown ? ' win__bar--drag' : ''}`}
      onDoubleClick={onDoubleClick}
      onPointerDown={onPointerDown}
    >
      <WindowControls {...controls} />
      <span className="win__grip" aria-hidden="true" />
      <h2 className="win__title" id={titleId}>
        {title}
      </h2>
      <span className="win__grip win__grip--end" aria-hidden="true" />
    </header>
  );
}
