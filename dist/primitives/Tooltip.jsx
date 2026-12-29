import { forwardRef } from '@lynx-js/react';
import { useBubbleController } from "./Bubble.jsx";
import { PartStateProvider } from "./state.jsx";
import { createTextPart } from "./parts.jsx";
export const TooltipRoot = forwardRef(function TooltipRoot({ render, content = '', ...props }, ref) {
    const state = useBubbleController({ ...props, kind: 'tooltip' }, ref, content);
    return (<PartStateProvider state={{ open: state.requested, disabled: state.disabled }}>
      {render({ ...state, content })}
    </PartStateProvider>);
});
export const TooltipText = createTextPart('TooltipText');
