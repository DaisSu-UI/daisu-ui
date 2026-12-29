import { OverlayContent } from "./primitives/Overlay.jsx";
import { OverlayRoot } from "./primitives/Overlay.jsx";
import { BackdropBlur } from "./BackdropBlur.jsx";
import { RootPortal } from "./RootPortal.jsx";
import { Transition } from "./Transition.jsx";
export function Overlay(props) {
    return <OverlayRoot {...props} render={(state) => <OverlayVisual {...state}/>}/>;
}
function OverlayVisual({ lifecycle, show, duration, className, zIndex, style, onTap, lockScroll, backdropBlur, children, rootPortal, }) {
    const layer = (<Transition {...lifecycle} show={show} duration={duration} name="fade" lazyRender destroy={false} interactiveDuringLeave className={`ui-overlay ${className}`} style={{ zIndex, ...style }} onTap={() => {
            'background only';
            if (show)
                onTap?.();
        }}>
      <BackdropBlur radius={backdropBlur}/>
      <OverlayContent className={backdropBlur && backdropBlur > 0 ? 'ui-overlay-content ui-overlay-foreground' : 'ui-overlay-content'} event-through={false} consume-slide-event={lockScroll && show ? [[-180, 180]] : undefined} catchtouchmove={lockScroll && show ? () => { } : undefined}>
        {children}
      </OverlayContent>
    </Transition>);
    return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
