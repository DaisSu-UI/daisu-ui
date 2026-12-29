import { forwardRef } from '@lynx-js/react';
import { BubbleSurface } from "./AnchoredBubble.jsx";
import { TooltipRoot, TooltipText } from "./primitives/Tooltip.jsx";
export const Tooltip = forwardRef(function Tooltip(props, ref) {
    return (<TooltipRoot {...props} ref={ref} render={(state) => (<BubbleSurface state={state} contentNode={state.contentNode ?? (<TooltipText className="ui-bubble-text">{state.content}</TooltipText>)}/>)}/>);
});
