import { FloatingPanelViewport, FloatingPanelFrame, FloatingPanelHeader, FloatingPanelBar, FloatingPanelScroll, FloatingPanelContent, } from "./primitives/FloatingPanel.jsx";
import { point } from "./primitives/FloatingPanel.jsx";
export { point } from "./primitives/FloatingPanel.jsx";
import { FloatingPanelRoot } from "./primitives/FloatingPanel.jsx";
import { RootPortal } from "./RootPortal.jsx";
export function FloatingPanel(props) {
    return <FloatingPanelRoot {...props} render={(state) => <FloatingPanelVisual {...state}/>}/>;
}
function FloatingPanelVisual({ viewport, measured, className, style, max, shownHeight, dragging, duration, inset, zIndex, headerEvents, headerSlideAngles, ios, localeText, scroll, showScrollbar, contentDraggable, atMax, scrollTop, setScrollAtTop, contentSlideAngles, contentEvents, children, rootPortal, }) {
    const layer = (<>
      <FloatingPanelViewport ref={viewport} flatten={false} className="ui-floating-panel-viewport" user-interaction-enabled={false} native-interaction-enabled={false} bindlayoutchange={(event) => measured(event.detail.height)}/>
      <FloatingPanelFrame className={`ui-floating-panel ${className}`} ios-enable-simultaneous-touch={ios || undefined} style={{
            ...style,
            height: `${max}px`,
            transform: `translateY(${max - shownHeight}px)`,
            transitionDuration: `${dragging ? 0 : Math.max(0, Number.isFinite(duration) ? duration : 300)}ms`,
            paddingBottom: `${inset}px`,
            zIndex,
        }}>
        <FloatingPanelHeader className="ui-floating-panel-header" consume-slide-event={headerSlideAngles} {...headerEvents} accessibility-element accessibility-traits="adjustable" accessibility-label={localeText('floatingPanel.label', {
            height: Math.round(shownHeight),
        })}>
          <FloatingPanelBar className="ui-floating-panel-bar"/>
        </FloatingPanelHeader>
        <FloatingPanelScroll style={{ zIndex: 0 }} ref={scroll} className="ui-floating-panel-scroll" scroll-orientation="vertical" scroll-bar-enable={showScrollbar} enable-scroll={!contentDraggable || atMax} bounces={false} bindscroll={(event) => {
            'background only';
            scrollTop.current = Math.max(0, event.detail.scrollTop);
            setScrollAtTop(scrollTop.current <= 0);
        }}>
          <FloatingPanelContent className="ui-floating-panel-content" consume-slide-event={contentSlideAngles} {...contentEvents}>
            {children}
          </FloatingPanelContent>
        </FloatingPanelScroll>
      </FloatingPanelFrame>
    </>);
    return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
