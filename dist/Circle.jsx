import { CircleFrame, CircleSvg, CircleContent, CircleText } from "./primitives/Circle.jsx";
import { CircleRoot } from "./primitives/Circle.jsx";
export function Circle(props) {
    return (<CircleRoot {...props} render={({ className, diameter, style, text, localeText, target, svg, color, children }) => (<CircleFrame className={`ui-circle ${className}`} style={{ width: `${diameter}px`, height: `${diameter}px`, ...style }} accessibility-element accessibility-label={text || localeText('progress.label', { value: target })}>
          <CircleSvg className="ui-circle-svg" content={svg}/>
          <CircleContent className="ui-circle-content" style={{ color: typeof color === 'string' ? color : undefined }}>
            {text ? <CircleText className="ui-circle-text">{text}</CircleText> : children}
          </CircleContent>
        </CircleFrame>)}/>);
}
