import { PixelSprite } from './PixelSprite';
import { ICONS, type IconName } from './icons';

const ICON_PALETTE = { '#': 'currentColor', '+': 'var(--icon-accent, currentColor)' };

interface PixelIconProps {
  name: IconName;
  /** Size of one icon pixel in CSS px. */
  px?: number;
  className?: string;
  label?: string;
}

export function PixelIcon({ name, px = 2, className, label }: PixelIconProps) {
  return (
    <PixelSprite
      rows={ICONS[name]}
      palette={ICON_PALETTE}
      scale={px}
      className={['px-icon', className].filter(Boolean).join(' ')}
      title={label}
    />
  );
}
