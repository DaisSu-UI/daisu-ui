import { ResizeFrame, ResizeContainer } from "./primitives/Resize.jsx";
import { ResizeRoot } from "./primitives/Resize.jsx";
/** Reports initial geometry and subsequent size changes using native layout events. */
export function Resize(props) {
    return (<ResizeRoot {...props} render={({ className, containerClassName, handleLayout, children }) => (<ResizeFrame className={`ui-resize ${className}`}>
          <ResizeContainer className={`ui-resize-container ${containerClassName}`} flatten={false} bindlayoutchange={handleLayout}>
            {children}
          </ResizeContainer>
        </ResizeFrame>)}/>);
}
