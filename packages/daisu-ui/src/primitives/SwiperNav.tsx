import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';

import type { ReactNode } from '@lynx-js/react';
import type { SwiperNavProps } from '../SwiperNav.js';
function useSwiperNavController({
  current = 0,
  total = 0,
  type = 'dots',
  indicatorPosition = 'bottom',
  minShowNum = 2,
  showControls = false,
  hidePrev = false,
  hideNext = false,
  onChange,
  onSelect,
  className = '',
  style,
}: SwiperNavProps) {
  const { t: localeText } = useLocale();

  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0,
    index = Number.isFinite(current) ? Math.max(0, Math.min(count - 1, Math.floor(current))) : 0;

  const handleSwiperControlTap: NonNullable<Parameters<typeof SwiperControl>[0]['catchtap']> = () =>
    onChange?.({ dir: 'prev' });
  const handleSwiperControlTap2: NonNullable<
    Parameters<typeof SwiperControl>[0]['catchtap']
  > = () => onChange?.({ dir: 'next' });
  return {
    count,
    minShowNum,
    type,
    indicatorPosition,
    className,
    style,
    index,
    onSelect,
    showControls,
    hidePrev,
    localeText,
    hideNext,
    handleSwiperControlTap,
    handleSwiperControlTap2,
  } as const;
}
export type SwiperNavRootState = NonNullable<ReturnType<typeof useSwiperNavController>>;
export type SwiperNavRootProps = SwiperNavProps & {
  render: (state: SwiperNavRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function SwiperNavRoot({ render, ...props }: SwiperNavRootProps) {
  const state = useSwiperNavController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const SwiperIndicator = createViewPart('SwiperIndicator');
export const SwiperFraction = createTextPart('SwiperFraction');
export const SwiperDot = createViewPart('SwiperDot');
export const SwiperControl = createViewPart('SwiperControl');
