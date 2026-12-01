import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { ButtonRoot } from './primitives/Button.js';
import { usePressMotion } from './motion/usePressMotion.js';
import { GlassSurface } from './GlassSurface.js';

/** Shared close control for popup surfaces; positioning belongs to the surface. */
export function LayerCloseButton({
  show,
  onClose,
  label,
  className,
  style,
  children,
  effect = 'default',
}: {
  show: boolean;
  onClose: () => void;
  label: string;
  className: string;
  style?: CSSProperties;
  children?: ReactNode;
  effect?: 'default' | 'glass';
}) {
  const pressMotion = usePressMotion(show);
  return (
    <ButtonRoot
      disabled={!show}
      viewProps={pressMotion}
      className={({ pressed }) =>
        `ui-layer-close ${effect === 'glass' ? 'ui-layer-close-glass' : ''} ${pressed ? 'ui-layer-close-pressed' : ''} ${className}`
      }
      style={style}
      tapMode="catch"
      onTap={onClose}
      accessibilityLabel={label}
    >
      {effect === 'glass' ? <GlassSurface interactive={show} /> : null}
      {children === undefined ? (
        <Icon name="close" size={24} color="var(--cso-ui-layer-close-color)" />
      ) : (
        children
      )}
    </ButtonRoot>
  );
}
