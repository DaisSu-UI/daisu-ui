import { createViewPart } from "./parts.jsx";
import { createContext, useContext } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const GutterContext = createContext(0);
function useRowController({ gutter = 0, justify = 'start', align = 'top', className = '', children, }) {
    const spacing = Number.isFinite(gutter) ? Math.max(0, gutter) : 0;
    return { spacing, className, justify, align, children };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function RowRoot({ render, ...props }) {
    const state = useRowController(props);
    return state == null ? null : (<GutterContext.Provider value={state.spacing}>
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </GutterContext.Provider>);
}
function useColController({ span = 24, offset = 0, className = '', children }) {
    const gutter = useContext(GutterContext);
    const columns = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(24, value)) : fallback;
    return { className, columns, span, offset, gutter, children };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function ColRoot({ render, ...props }) {
    const state = useColController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const RowFrame = createViewPart('RowFrame');
export const ColFrame = createViewPart('ColFrame');
