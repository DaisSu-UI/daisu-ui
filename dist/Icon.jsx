import { IconFrame, IconSvg, IconSvgImage } from "./primitives/Icon.jsx";
import { IconRoot } from "./primitives/Icon.jsx";
/** Bundled SVG glyphs, rendered without icon fonts or pseudo-elements. */
export function Icon(props) {
    return (<IconRoot {...props} render={({ className, dimension, accessibilityLabel, onTap, name, path, markup, paint, imageSource, }) => (<IconFrame className={`ui-icon ${className}`} style={{ width: `${dimension}px`, height: `${dimension}px` }} accessibility-element={!!accessibilityLabel || !!onTap} accessibility-traits={onTap ? 'button' : 'image'} accessibility-label={accessibilityLabel ?? name} bindtap={onTap}>
          {path ? (<IconSvg className="ui-icon-svg" content={markup(paint)}/>) : imageSource ? (/\.svg(?:[?#]|$)/i.test(name) || /^data:image\/svg\+xml[;,]/i.test(name) ? (<IconSvg className="ui-icon-svg" src={name}/>) : (<IconSvgImage className="ui-icon-svg" src={name} mode="aspectFit"/>)) : null}
        </IconFrame>)}/>);
}
