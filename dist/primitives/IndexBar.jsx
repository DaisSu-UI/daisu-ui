import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart } from "./parts.jsx";
function useIndexAnchorController({ index, children, className = '', style }) {
    const content = children ?? index;
    return { className, style, content };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function IndexAnchorRoot({ render, ...props }) {
    const state = useIndexAnchorController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const IndexAnchorFrame = createViewPart('IndexAnchorFrame');
export const IndexBarFrame = createViewPart('IndexBarFrame');
export const IndexBarSticky = createViewPart('IndexBarSticky');
export const IndexBarCurrent = createViewPart('IndexBarCurrent');
export const IndexBarRail = createViewPart('IndexBarRail');
export const IndexBarIndex = createViewPart('IndexBarIndex');
function useIndexBarController(props) {
    const identity = JSON.stringify([
        props.listId,
        props.sections.map((section) => [section.index, section.data.length]),
        props.itemHeight,
        props.anchorHeight,
    ]);
    return { identity, props };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function IndexBarRoot({ render, ...props }) {
    const state = useIndexBarController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
