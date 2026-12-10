import { forwardRef, useEffect, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { PopoverProps, PopoverRef, PopoverMenuItem } from '../Popover.js';
import { useBubbleController } from './Bubble.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
export type PopoverRootState = ReturnType<typeof useBubbleController> & {
  mode: 'normal' | 'menu';
  items: readonly PopoverMenuItem[];
  content: PopoverProps['content'];
  choose: (item: PopoverMenuItem, index: number) => void;
};
export type PopoverRootProps = PopoverProps & { render: (state: PopoverRootState) => ReactNode };
export const PopoverRoot = forwardRef<PopoverRef, PopoverRootProps>(function PopoverRoot(
  { render, content = '', mode = 'normal', onMenuClick, enableHapticFeedback = false, hapticFeedbackType, ...props },
  ref,
) {
  const state = useBubbleController({ ...props, kind: 'popover' }, ref, content);
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const selected = useRef(false);
  useEffect(() => {
    selected.current = false;
  }, [state.requested]);
  const choose = (item: PopoverMenuItem, index: number) => {
    'background only';
    if (state.disabled || item.disabled || item.loading || !state.requested || selected.current) return;
    selected.current = true;
    state.request(false);
    onMenuClick?.({ item, index });
    void feedback();
  };
  return (
    <PartStateProvider state={{ open: state.requested, disabled: state.disabled }}>
      {render({ ...state, mode, content, items: Array.isArray(content) ? content : [], choose })}
    </PartStateProvider>
  );
});
export const PopoverMenu = createViewPart('PopoverMenu');
export const PopoverMenuItemPart = createViewPart('PopoverMenuItemPart');
export const PopoverMenuLine = createViewPart('PopoverMenuLine');
export const PopoverMenuIcon = createViewPart('PopoverMenuIcon');
export const PopoverMenuText = createTextPart('PopoverMenuText');
export const PopoverText = createTextPart('PopoverText');
