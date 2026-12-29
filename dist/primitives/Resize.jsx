import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart } from "./parts.jsx";
import { useRef } from '@lynx-js/react';
function useResizeController({ children, className = '', containerClassName = '', onResize, }) {
    const previous = useRef(null);
    const handleLayout = (event) => {
        'background only';
        const { width, height, top, right, bottom, left } = event.detail;
        if (![width, height, top, right, bottom, left].every(Number.isFinite))
            return;
        if (previous.current?.width === width && previous.current.height === height)
            return;
        const rect = { width, height, top, right, bottom, left };
        previous.current = rect;
        onResize?.(rect);
    };
    return { className, containerClassName, handleLayout, children };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function ResizeRoot({ render, ...props }) {
    const state = useResizeController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const ResizeFrame = createViewPart('ResizeFrame');
export const ResizeContainer = createViewPart('ResizeContainer');
