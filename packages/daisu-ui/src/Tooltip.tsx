import { forwardRef } from '@lynx-js/react';
import { BubbleSurface } from './AnchoredBubble.js';
import type { AnchoredBubbleProps, BubbleRef } from './AnchoredBubble.js';
import { TooltipRoot, TooltipText } from './primitives/Tooltip.js';
export type TooltipRef = BubbleRef;
export type TooltipProps = Omit<AnchoredBubbleProps, 'kind'> & { content?: string };
export const Tooltip = forwardRef<TooltipRef, TooltipProps>(function Tooltip(props, ref) {
  return (
    <TooltipRoot
      {...props}
      ref={ref}
      render={(state) => (
        <BubbleSurface
          state={state}
          contentNode={
            state.contentNode ?? (
              <TooltipText className="ui-bubble-text">{state.content}</TooltipText>
            )
          }
        />
      )}
    />
  );
});
