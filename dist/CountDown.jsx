import { CountDownFrame, CountDownText } from "./primitives/CountDown.jsx";
import { CountDownRoot } from "./primitives/CountDown.jsx";
import { forwardRef } from '@lynx-js/react';
import { formatCountDown } from './countDownModel.js';
export const CountDown = forwardRef(function CountDown(props, ref) {
    return (<CountDownRoot {...props} ref={ref} render={({ className, style, children, timer, format }) => (<CountDownFrame className={`ui-count-down ${className}`} style={style}>
          {typeof children === 'function'
                ? children(timer.current)
                : (children ?? (<CountDownText className="ui-count-down-text">
                  {formatCountDown(format, timer.current)}
                </CountDownText>))}
        </CountDownFrame>)}/>);
});
