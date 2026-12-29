import { useMotionDuration } from './configContext.js';
import { ToastPositionPart, ToastIcon, ToastMsg } from "./primitives/Toast.jsx";
import { ToastRoot } from "./primitives/Toast.jsx";
import { Icon } from "./Icon.jsx";
import { Loading } from "./Loading.jsx";
import { Overlay } from "./Overlay.jsx";
import { RootPortal } from "./RootPortal.jsx";
import { Transition } from "./Transition.jsx";
import { GlassBackdrop } from "./GlassSurface.jsx";
const icons = {
    success: 'check-circle',
    error: 'close-circle',
    alert: 'exclamation-circle',
    warning: 'exclamation-circle',
    info: 'info-circle',
};
export function Toast(props) {
    const { animationDuration, ...rest } = props;
    const defaultDuration = useMotionDuration('toast');
    return <ToastRoot {...rest} render={(state) => <ToastVisual {...state} animationDuration={animationDuration ?? defaultDuration}/>}/>;
}
function ToastVisual({ animationDuration, iconNode, iconClass, iconSize, iconColor, iconName, loadingSize, loadingType, loadingColor, cover, show, zIndex, position, direction, className, style, callbacks, msg, rootPortal, effect, glass, }) {
    const icon = iconNode ??
        (iconClass ? (<Icon name={iconClass} size={iconSize} color={iconColor}/>) : iconName === 'loading' ? (<Loading size={loadingSize} type={loadingType} color={loadingColor}/>) : iconName ? (<Icon name={icons[iconName]} size={iconSize} color={iconColor}/>) : null);
    const layer = (<>
      {cover ? (<Overlay show={show} duration={animationDuration} zIndex={zIndex} style={{ backgroundColor: 'transparent' }}/>) : null}
      <ToastPositionPart className={`ui-toast-position ui-toast-position-${position}`} style={{ zIndex: zIndex + 1 }} event-through>
        <Transition show={show} name="fade" duration={animationDuration} lazyRender destroy={false} className={`ui-toast ui-toast-${direction} ${effect === 'glass' ? 'ui-toast-glass' : ''} ${icon ? 'ui-toast-with-icon' : ''} ${className}`} style={style} onAfterEnter={() => callbacks.current.opened?.()} onAfterLeave={() => callbacks.current.closed?.()}>
          {effect === 'glass' ? <GlassBackdrop glass={glass} active={show} thick/> : null}
          {icon ? <ToastIcon className="ui-toast-icon">{icon}</ToastIcon> : null}
          {msg ? (<ToastMsg className="ui-toast-msg" accessibility-element accessibility-label={msg}>
              {msg}
            </ToastMsg>) : null}
        </Transition>
      </ToastPositionPart>
    </>);
    return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
