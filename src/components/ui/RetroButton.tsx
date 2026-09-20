import { forwardRef } from 'react';
import { href as withBase, linkClick } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';
import type { IconName } from '../pixel/icons';

type Variant = 'primary' | 'ghost' | 'light';

interface BaseProps {
  children: React.ReactNode;
  icon?: IconName;
  variant?: Variant;
  className?: string;
  size?: 'sm' | 'md';
}

type ButtonProps = BaseProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & { to?: undefined; external?: undefined };
type RouteLinkProps = BaseProps & { to: string; external?: undefined; onClick?: () => void; 'aria-label'?: string };
type ExternalLinkProps = BaseProps & { external: string; to?: undefined; 'aria-label'?: string };

export type RetroButtonProps = ButtonProps | RouteLinkProps | ExternalLinkProps;

/**
 * Chunky bevelled OS button. Renders a <button>, an in-app route link, or an
 * external link (new tab) depending on props, so semantics stay correct.
 */
export const RetroButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, RetroButtonProps>(function RetroButton(props, ref) {
  const { children, icon = 'chevron', variant = 'primary', className, size = 'md' } = props;
  const cls = ['rbtn', `rbtn--${variant}`, `rbtn--${size}`, className].filter(Boolean).join(' ');
  const inner = (
    <>
      <span className="rbtn__face">
        <PixelIcon name={icon} px={2} className="rbtn__icon" />
        <span>{children}</span>
      </span>
    </>
  );

  if (props.to !== undefined) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={cls}
        href={withBase(props.to)}
        onClick={linkClick(props.to, props.onClick)}
        aria-label={props['aria-label']}
      >
        {inner}
      </a>
    );
  }
  if (props.external !== undefined) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={cls}
        href={props.external}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={props['aria-label']}
      >
        {inner}
      </a>
    );
  }
  const { icon: _i, variant: _v, className: _c, size: _s, children: _ch, to: _t, external: _e, ...rest } = props;
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
});
