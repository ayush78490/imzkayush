import { forwardRef, useId } from 'react';
import { useOS, type WindowId } from '../../state/os';
import { RESIZE_DIRS, type ResizeDir } from './useFloatingWindow';
import { WindowHeader } from './WindowHeader';

export interface WindowProps {
  id?: WindowId;
  title: string;
  children?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** 'screen' = dark CRT content area, 'paper' = cream text-editor page */
  variant?: 'screen' | 'paper';
  maximized?: boolean;
  shaded?: boolean;
  scroll?: boolean;
  statusBar?: React.ReactNode;
  onClose?: () => void;
  onMaximize?: () => void;
  onMinimize?: () => void;
  /** Name used for accessible labels. Defaults to the title without the leading slash. */
  name?: string;
  style?: React.CSSProperties;
  as?: 'section' | 'aside' | 'nav' | 'main';
  /** Makes the title bar a drag handle. */
  onBarPointerDown?: (e: React.PointerEvent) => void;
  /** Adds resize handles on every edge and corner. */
  onResizePointerDown?: (e: React.PointerEvent, dir: ResizeDir) => void;
}

export const Window = forwardRef<HTMLElement, WindowProps>(function Window(
  {
    id,
    title,
    children,
    className,
    bodyClassName,
    variant = 'screen',
    maximized,
    shaded,
    scroll = true,
    statusBar,
    onClose,
    onMaximize,
    onMinimize,
    name,
    style,
    as: Tag = 'section',
    onBarPointerDown,
    onResizePointerDown,
  },
  ref,
) {
  const { state, focus } = useOS();
  const titleId = useId();
  const active = id ? state.active === id : false;
  const label = name ?? title.replace(/^\//, '');

  const cls = [
    'win',
    `win--${variant}`,
    active && 'is-active',
    maximized && 'is-max',
    shaded && 'is-shaded',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      ref={ref as React.Ref<HTMLElement & HTMLDivElement>}
      className={cls}
      aria-labelledby={titleId}
      style={style}
      onPointerDownCapture={id ? () => focus(id) : undefined}
      onFocusCapture={id ? () => focus(id) : undefined}
    >
      <WindowHeader
        title={title}
        titleId={titleId}
        name={label}
        maximized={maximized}
        onClose={onClose}
        onMaximize={onMaximize}
        onMinimize={onMinimize}
        onDoubleClick={onMaximize}
        onPointerDown={maximized ? undefined : onBarPointerDown}
      />
      <div className="win__body" hidden={shaded}>
        <div className={['win__content', scroll && 'win__scroll', bodyClassName].filter(Boolean).join(' ')}>
          {children}
        </div>
      </div>
      {statusBar && !shaded && <div className="win__status">{statusBar}</div>}
      {onResizePointerDown &&
        !maximized &&
        !shaded &&
        RESIZE_DIRS.map((dir) => (
          <span
            key={dir}
            className={`win__resize win__resize--${dir}`}
            aria-hidden="true"
            onPointerDown={(e) => onResizePointerDown(e, dir)}
          />
        ))}
    </Tag>
  );
});
