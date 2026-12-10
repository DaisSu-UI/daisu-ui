import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { TooltipProps, TooltipRef } from '../Tooltip.js';
import { useBubbleController } from './Bubble.js';
import { PartStateProvider } from './state.js';
import { createTextPart } from './parts.js';
export type TooltipRootState = ReturnType<typeof useBubbleController> & { content: string };
export type TooltipRootProps = TooltipProps & { render: (state: TooltipRootState) => ReactNode };
export const TooltipRoot = forwardRef<TooltipRef, TooltipRootProps>(function TooltipRoot(
  { render, content = '', ...props },
  ref,
) {
  const state = useBubbleController({ ...props, kind: 'tooltip' }, ref, content);
  return (
    <PartStateProvider state={{ open: state.requested, disabled: state.disabled }}>
      {render({ ...state, content })}
    </PartStateProvider>
  );
});
export const TooltipText = createTextPart('TooltipText');
