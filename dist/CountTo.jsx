import { CountToAffix, CountToFrame, CountToValue } from "./primitives/CountTo.jsx";
import { CountToRoot } from "./primitives/CountTo.jsx";
import { useConfigProvider } from './configContext.js';
import { scaledFontLength, scaledLineLength } from './environmentModel.js';
import { forwardRef } from '@lynx-js/react';
export const CountTo = forwardRef(function CountTo(props, ref) {
    return <CountToRoot {...props} ref={ref} render={(state) => <CountToVisual {...state}/>}/>;
});
function CountToVisual({ type, className, color, fontSize, style, prefix, children, value, formatted, suffix, }) {
    const { environment } = useConfigProvider();
    const slot = (node) => typeof node === 'string' || typeof node === 'number' ? (<CountToAffix className="ui-count-to-affix">{node}</CountToAffix>) : (node);
    return (<CountToFrame className={`ui-count-to ui-count-to-${type} ${className}`} style={{
            color,
            ...(fontSize !== undefined
                ? {
                    '--cso-ui-count-to-font-size': scaledFontLength(Number.isFinite(fontSize) ? Math.max(0, fontSize) : 18, environment),
                    '--cso-ui-count-to-line-height': scaledLineLength(Number.isFinite(fontSize) ? Math.max(0, fontSize) + 8 : 26, environment),
                }
                : {}),
            ...style,
        }}>
      {slot(prefix)}
      {typeof children === 'function'
            ? children(value, formatted)
            : (children ?? <CountToValue className="ui-count-to-value">{formatted}</CountToValue>)}
      {slot(suffix)}
    </CountToFrame>);
}
