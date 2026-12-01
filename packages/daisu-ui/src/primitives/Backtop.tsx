import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import type { ReactNode } from '@lynx-js/react';

import type { BacktopProps } from '../Backtop.js';
function useBacktopController({
  scrollTop,
  onBacktop,
  top = 300,
  duration = 100,
  zIndex = 10,
  bottom = 100,
  right = 20,
  shape = 'circle',
  text,
  iconStyle,
  children,
  className = '',
  style,
}: BacktopProps) {
  const { t: localeText } = useLocale();

  const visible = Number.isFinite(scrollTop) && scrollTop > top;
  const activate = () => {
    'background only';
    if (visible) onBacktop({ duration: Number.isFinite(duration) ? Math.max(0, duration) : 100 });
  };

  return {
    bottom,
    right,
    zIndex,
    visible,
    shape,
    className,
    style,
    activate,
    text,
    localeText,
    children,
    iconStyle,
  } as const;
}
export type BacktopRootState = NonNullable<ReturnType<typeof useBacktopController>>;
export type BacktopRootProps = BacktopProps & { render: (state: BacktopRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function BacktopRoot({ render, ...props }: BacktopRootProps) {
  const state = useBacktopController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const BacktopPosition = createViewPart('BacktopPosition');
export const BacktopFrame = createViewPart('BacktopFrame');
export const BacktopContent = createViewPart('BacktopContent');
export const BacktopText = createTextPart('BacktopText');
