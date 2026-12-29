import { ProgressIcon, ProgressLabel, ProgressFrame, ProgressTrack, ProgressFill, } from "./primitives/Progress.jsx";
import { ProgressRoot } from "./primitives/Progress.jsx";
import { Icon } from "./Icon.jsx";
export function Progress(props) {
    return <ProgressRoot {...props} render={(state) => <ProgressVisual {...state}/>}/>;
}
function ProgressVisual({ hideText, status, inner, icon, color, iconColors, setLabelWidth, target, className, style, localeText, align, bar, statusColor, labelWidth, }) {
    const label = hideText ? (status ? (<ProgressIcon className={`ui-progress-icon ${inner ? 'ui-progress-icon-inner' : ''}`}>
        <Icon name={icon} size={18} color={inner ? '#fff' : typeof color === 'string' ? color : iconColors[0]} className="ui-progress-light-icon"/>
        <Icon name={icon} size={18} color={inner ? '#fff' : typeof color === 'string' ? color : iconColors[1]} className="ui-progress-dark-icon"/>
      </ProgressIcon>) : null) : (<ProgressLabel className="ui-progress-label" bindlayoutchange={(event) => {
            if (inner && Number.isFinite(event.detail.width) && event.detail.width > 0)
                setLabelWidth(event.detail.width);
        }}>{`${target}%`}</ProgressLabel>);
    return (<ProgressFrame className={`ui-progress ${inner ? 'ui-progress-inner' : ''} ${target === 0 ? 'ui-progress-zero' : ''} ${className}`} style={style} accessibility-element accessibility-label={`${localeText('progress.label', { value: target })}${status ? ` ${status}` : ''}`}>
      <ProgressTrack className="ui-progress-track">
        <ProgressFill className={`ui-progress-fill ui-progress-align-${align}`} style={{
            width: `${bar.value}%`,
            transitionDuration: `${bar.duration}ms`,
            backgroundColor: inner && target === 0 ? undefined : (bar.color ?? statusColor),
            minWidth: inner && label ? (hideText ? '34px' : `${labelWidth}px`) : undefined,
        }}>
          {inner ? label : null}
        </ProgressFill>
      </ProgressTrack>
      {!inner ? label : null}
    </ProgressFrame>);
}
