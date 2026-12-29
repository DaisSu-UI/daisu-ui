import { BacktopPosition, BacktopFrame, BacktopContent, BacktopText, } from "./primitives/Backtop.jsx";
import { BacktopRoot } from "./primitives/Backtop.jsx";
import { Icon } from "./Icon.jsx";
import { Transition } from "./Transition.jsx";
import { GlassBackdrop } from "./GlassSurface.jsx";
/** Scrolling belongs to the caller's scroll-view/List/host, never the global page. */
export function Backtop(props) {
    return (<BacktopRoot {...props} render={({ bottom, right, zIndex, visible, shape, className, style, activate, text, localeText, children, iconStyle, }) => (<BacktopPosition className="ui-backtop-position" style={{ bottom: `${bottom}px`, right: `${right}px`, zIndex }}>
          <Transition show={visible} name="fade" lazyRender>
            <BacktopFrame className={`ui-backtop ui-backtop-${shape} ${props.effect === 'glass' ? 'ui-backtop-glass' : ''} ${className}`} style={style} bindtap={activate} accessibility-element accessibility-traits="button" accessibility-label={text || localeText('backtop.label')}>
              {props.effect === 'glass' ? <GlassBackdrop glass={props.glass} active={visible}/> : null}
              {children ?? (<BacktopContent className="ui-backtop-content">
                  <view style={iconStyle}>
                    <Icon name="to-top" size={20} color={typeof iconStyle?.color === 'string' ? iconStyle.color : undefined}/>
                  </view>
                  {text ? (<BacktopText className="ui-backtop-text" style={{ color: style?.color }}>
                      {text}
                    </BacktopText>) : null}
                </BacktopContent>)}
            </BacktopFrame>
          </Transition>
        </BacktopPosition>)}/>);
}
