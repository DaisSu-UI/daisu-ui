import { SlideVerifyFrame, SlideVerifyCopy, SlideVerifyTrack, SlideVerifySuccessCopy, SlideVerifyButton, } from "./primitives/SlideVerify.jsx";
import { SlideVerifyRoot } from "./primitives/SlideVerify.jsx";
import { forwardRef } from '@lynx-js/react';
import { Icon } from "./Icon.jsx";
const dimension = (value) => typeof value === 'number'
    ? `${Number.isFinite(value) ? Math.max(0, value) : 0}px`
    : /^\d+(\.\d+)?$/.test(value)
        ? `${value}px`
        : value;
export const SlideVerify = forwardRef(function SlideVerify(props, ref) {
    return (<SlideVerifyRoot {...props} ref={ref} render={(state) => <SlideVerifyVisual {...state}/>}/>);
});
function SlideVerifyVisual({ node, disabled, success, className, width, height, style, backgroundColor, record, text, offset, buttonSize, activeBackgroundColor, dragging, dimensions, successText, gestures, localeText, renderSuccessIcon, successIcon, successIconSize, renderIcon, icon, iconSize, }) {
    const content = (value) => typeof value === 'string' || typeof value === 'number' ? <text>{value}</text> : value;
    return (<SlideVerifyFrame ref={node} flatten={false} className={`ui-slide-verify ${disabled ? 'ui-slide-verify-disabled' : ''} ${success ? 'ui-slide-verify-success' : ''} ${className}`} style={{
            width: dimension(width),
            height: dimension(height),
            ...style,
            backgroundColor: backgroundColor ?? style?.backgroundColor,
        }} bindlayoutchange={(event) => record({ width: event.detail.width, height: event.detail.height })}>
      <SlideVerifyCopy className="ui-slide-verify-copy">{content(text)}</SlideVerifyCopy>
      <SlideVerifyTrack className="ui-slide-verify-track" style={{
            width: `${offset + buttonSize}px`,
            backgroundColor: offset ? activeBackgroundColor : 'transparent',
            transitionDuration: dragging ? '0ms' : '300ms',
        }}>
        <SlideVerifySuccessCopy className="ui-slide-verify-success-copy" style={{ width: `${dimensions.width}px` }}>
          {content(successText)}
        </SlideVerifySuccessCopy>
      </SlideVerifyTrack>
      <SlideVerifyButton className="ui-slide-verify-button" style={{
            width: `${buttonSize}px`,
            height: `${buttonSize}px`,
            transform: `translateX(${offset}px)`,
            transitionDuration: dragging ? '0ms' : '300ms',
        }} consume-slide-event={disabled ? undefined : [[-180, 180]]} {...gestures} accessibility-element accessibility-traits="adjustable" accessibility-label={success
            ? typeof successText === 'string'
                ? successText
                : localeText('slideVerify.success')
            : typeof text === 'string'
                ? text
                : localeText('slideVerify.prompt')}>
        {success
            ? (renderSuccessIcon ?? (<Icon name={successIcon} size={successIconSize} color="var(--cso-ui-success)"/>))
            : (renderIcon ?? <Icon name={icon} size={iconSize}/>)}
      </SlideVerifyButton>
    </SlideVerifyFrame>);
}
