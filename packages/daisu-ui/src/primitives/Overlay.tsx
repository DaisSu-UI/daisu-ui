import { createViewPart } from './parts.js';
import type { ReactNode } from '@lynx-js/react';

import { PartStateProvider, controllerPartState } from './state.js';

import type { OverlayProps } from '../Overlay.js';
function useOverlayController({
  show = false,
  duration = 300,
  lockScroll = true,
  zIndex = 10,
  rootPortal = false,
  children,
  className = '',
  style,
  onTap,
  ...lifecycle
}: OverlayProps) {
  return {
    lifecycle,
    show,
    duration,
    className,
    zIndex,
    style,
    onTap,
    lockScroll,
    children,
    rootPortal,
  } as const;
}
export type OverlayRootState = NonNullable<ReturnType<typeof useOverlayController>>;
export type OverlayRootProps = OverlayProps & { render: (state: OverlayRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function OverlayRoot({ render, ...props }: OverlayRootProps) {
  const state = useOverlayController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const OverlayContent = createViewPart('OverlayContent');
