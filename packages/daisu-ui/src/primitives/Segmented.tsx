import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import { segmentedIndex, segmentedOptions } from '../segmentedModel.js';

import { PartStateProvider, controllerPartState } from './state.js';

import type { SegmentedProps } from '../Segmented.js';
function useSegmentedController<T = unknown>({
  options = [],
  value,
  defaultValue,
  onChange,
  onClick,
  disabled = false,
  theme = 'card',
  renderLabel,
  className = '',
  enableHapticFeedback = false,
  hapticFeedbackType,
}: SegmentedProps<T>) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const [inner, setInner] = useState(defaultValue);
  const items = segmentedOptions(options);
  const selected = segmentedIndex(items, value ?? inner);
  const choose = (index: number) => {
    'background only';
    const option = items[index];
    if (!option || disabled || option.disabled) return;
    if (selected !== index) {
      if (value === undefined) setInner(option.value);
      onChange?.(option);
      void feedback();
    }
    onClick?.(option);
  };
  return { theme, disabled, className, selected, items, localeText, choose, renderLabel } as const;
}
export type SegmentedRootState<T = unknown> = NonNullable<
  ReturnType<typeof useSegmentedController<T>>
>;
export type SegmentedRootProps<T = unknown> = SegmentedProps<T> & {
  render: (state: SegmentedRootState<T>) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function SegmentedRoot<T = unknown>({ render, ...props }: SegmentedRootProps<T>) {
  const state = useSegmentedController<T>(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const SegmentedFrame = createViewPart('SegmentedFrame');
export const SegmentedTrack = createViewPart('SegmentedTrack');
export const SegmentedSlider = createViewPart('SegmentedSlider');
export const SegmentedItem = createViewPart('SegmentedItem');
export const SegmentedLabel = createTextPart('SegmentedLabel');
export const SegmentedOutlineBorder = createViewPart('SegmentedOutlineBorder');
