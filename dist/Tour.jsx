import { TourViewport, TourBlocker, TourHighlight, TourPopover, TourInfo, TourButtons, } from "./primitives/Tour.jsx";
import { TourRoot, positive } from "./primitives/Tour.jsx";
import { forwardRef } from '@lynx-js/react';
import { Button } from "./Button.jsx";
import { RootPortal } from "./RootPortal.jsx";
import { Transition } from "./Transition.jsx";
export const Tour = forwardRef(function Tour(props, ref) {
    return <TourRoot {...props} ref={ref} render={(state) => <TourVisual {...state}/>}/>;
});
function TourVisual({ viewport, show, updatePosition, ready, duration, className, zIndex, style, clickMaskNext, navigate, hole, borderRadius, mask, bounds, maskColor, highlightStyle, renderHighlight, state, position, actionsWidth, setPanelSize, renderContent, step, showTourButtons, setActionsWidth, selected, renderPrev, prevText, renderSkip, skipText, steps, renderFinish, finishText, renderNext, nextText, rootPortal, }) {
    const layer = (<>
      <TourViewport ref={viewport} className="ui-tour-viewport" flatten={false} user-interaction-enabled={false} native-interaction-enabled={false} bindlayoutchange={() => {
            'background only';
            if (show)
                updatePosition();
        }}/>
      <Transition show={ready} lazyRender destroy={false} duration={positive(duration)} name="fade" className={`ui-tour ${className}`} style={{ zIndex, ...style }} onTap={() => {
            'background only';
            if (clickMaskNext)
                navigate(1);
        }}>
        <TourBlocker className="ui-tour-blocker" consume-slide-event={[[-180, 180]]} catchtouchmove={() => { }}/>
        <TourHighlight className="ui-tour-highlight" catchtap={() => { }} style={{
            left: `${hole.left}px`,
            top: `${hole.top}px`,
            width: `${hole.width}px`,
            height: `${hole.height}px`,
            borderRadius: `${positive(borderRadius)}px`,
            boxShadow: mask
                ? `0 0 0 ${Math.max(bounds.width, bounds.height) * 2}px ${maskColor}`
                : undefined,
            transitionDuration: `${positive(duration)}ms`,
            ...highlightStyle,
        }}>
          {ready && renderHighlight ? renderHighlight(state) : null}
        </TourHighlight>
        <TourPopover className="ui-tour-popover" flatten={false} catchtap={() => { }} style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: `${Math.min(Math.max(224, actionsWidth + 24), Math.max(0, bounds.width - 24))}px`,
        }} bindlayoutchange={(e) => {
            'background only';
            const { width, height } = e.detail;
            setPanelSize((old) => old.width === width && old.height === height ? old : { width, height });
        }}>
          {ready ? (<>
              {renderContent ? (renderContent(state)) : (<TourInfo className="ui-tour-info">{step.content}</TourInfo>)}
              {showTourButtons ? (<TourButtons className="ui-tour-buttons" bindlayoutchange={(e) => {
                    'background only';
                    setActionsWidth(e.detail.width);
                }}>
                  {selected > 0 ? (renderPrev ? (renderPrev(state)) : (<Button size="mini" variant="text" label={prevText} onTap={state.prev}/>)) : null}
                  {renderSkip ? (renderSkip(state)) : (<Button size="mini" variant="text" label={skipText} onTap={state.skip}/>)}
                  {selected === steps.length - 1 ? (renderFinish ? (renderFinish(state)) : (<Button size="mini" label={finishText} onTap={state.finish}/>)) : renderNext ? (renderNext(state)) : (<Button size="mini" label={`${nextText}(${selected + 1}/${steps.length})`} onTap={state.next}/>)}
                </TourButtons>) : null}
            </>) : null}
        </TourPopover>
      </Transition>
    </>);
    return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
