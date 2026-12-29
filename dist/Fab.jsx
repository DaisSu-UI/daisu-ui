import { FabViewport, FabFrame, FabTrigger, FabTriggerMeasure, FabActionContent, } from "./primitives/Fab.jsx";
import { FabRoot } from "./primitives/Fab.jsx";
import { forwardRef } from '@lynx-js/react';
import { Button } from "./Button.jsx";
import { Icon } from "./Icon.jsx";
import { Transition } from "./Transition.jsx";
export const Fab = forwardRef(function Fab(props, ref) {
    return (<FabRoot {...props} ref={ref} render={({ setViewport, draggable, disabled, className, location, size, zIndex, viewport, attract, toggle, gestures, setSize, trigger, expanded, tone, activeIcon, inactiveIcon, localeText, expandable, menuDirection, menuStyle, vertical, children, }) => (<>
          <FabViewport className="ui-fab-viewport" flatten={false} user-interaction-enabled={false} native-interaction-enabled={false} bindlayoutchange={(event) => {
                'background only';
                const { width } = event.detail;
                setViewport((old) => (old.width === width ? old : { ...old, width }));
            }}/>
          <FabViewport className="ui-fab-viewport ui-fab-viewport-vertical" flatten={false} user-interaction-enabled={false} native-interaction-enabled={false} bindlayoutchange={(event) => {
                'background only';
                const { height } = event.detail;
                setViewport((old) => (old.height === height ? old : { ...old, height }));
            }}/>
          <FabFrame className={`ui-fab ${draggable ? 'ui-fab-draggable' : ''} ${disabled ? 'ui-fab-disabled' : ''} ${className}`} flatten={false} style={{
                left: `${location.x}px`,
                top: `${location.y}px`,
                width: size.measured ? `${size.width}px` : undefined,
                height: size.measured ? `${size.height}px` : undefined,
                zIndex,
                visibility: viewport.width && viewport.height && size.measured ? 'visible' : 'hidden',
                transitionDuration: attract ? '300ms' : '0ms',
            }} catchtap={() => {
                'background only';
            }}>
            <FabTrigger className="ui-fab-trigger" flatten={false} bindtap={toggle} {...gestures} consume-slide-event={draggable && !disabled ? [[-180, 180]] : undefined}>
              <FabTriggerMeasure className="ui-fab-trigger-measure" flatten={false} user-interaction-enabled={false} native-interaction-enabled={false} event-through bindlayoutchange={(event) => {
                'background only';
                const { width, height } = event.detail;
                if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0)
                    setSize((old) => old.measured && old.width === width && old.height === height
                        ? old
                        : { width, height, measured: true });
            }}/>
              {trigger ? (typeof trigger === 'function' ? (trigger({ active: expanded, disabled })) : (trigger)) : (<Button className="ui-fab-default-trigger" tone={tone} effect={props.effect} glass={props.glass} round disabled={disabled} icon={<Icon name={expanded ? activeIcon : inactiveIcon === 'add' ? 'plus' : inactiveIcon} size={32} color={tone === 'neutral' || props.effect === 'glass' ? 'var(--cso-ui-text-regular)' : '#fff'}/>} accessibilityLabel={expanded ? localeText('fab.collapse') : localeText('fab.expand')}/>)}
            </FabTrigger>
            {expandable ? (<Transition show={expanded} name={[]} className={`ui-fab-actions ui-fab-actions-${menuDirection}`} style={menuStyle} initial={{
                    opacity: 0,
                    transform: `${vertical ? 'translateY' : 'translateX'}(${menuDirection === 'top' || menuDirection === 'left' ? 20 : -20}px)`,
                }} enter={{ opacity: 1, transform: 'translate(0px, 0px)' }} exit={{
                    opacity: 0,
                    transform: `${vertical ? 'translateY' : 'translateX'}(${menuDirection === 'top' || menuDirection === 'left' ? 20 : -20}px)`,
                }}>
                <FabActionContent className="ui-fab-action-content" flatten={false} user-interaction-enabled={!disabled}>
                  {children}
                </FabActionContent>
              </Transition>) : null}
          </FabFrame>
        </>)}/>);
});
