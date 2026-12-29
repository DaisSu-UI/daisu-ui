import { BadgeFrame, BadgeContent, BadgeLabel } from "./primitives/Badge.jsx";
import { BadgeRoot } from "./primitives/Badge.jsx";
import { badgeOffset } from './badgeModel.js';
export function Badge(props) {
    return (<BadgeRoot {...props} render={({ className, style, children, hidden, isDot, label, type, shape, fixed, border, top, right, bgColor, }) => (<BadgeFrame className={`ui-badge ${className}`} style={style}>
          {typeof children === 'string' || typeof children === 'number' ? (<text>{children}</text>) : (children)}
          {!hidden && (isDot || label !== null) ? (<BadgeContent className={`ui-badge-content ui-badge-${type} ui-badge-${shape} ${fixed ? 'ui-badge-fixed' : ''} ${isDot ? 'ui-badge-dot' : ''} ${border ? 'ui-badge-bordered' : ''}`} style={{ top: badgeOffset(top), right: badgeOffset(right), backgroundColor: bgColor }}>
              {isDot ? null : <BadgeLabel className="ui-badge-label">{label}</BadgeLabel>}
            </BadgeContent>) : null}
        </BadgeFrame>)}/>);
}
