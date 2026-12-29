import { SwiperIndicator, SwiperFraction, SwiperDot, SwiperControl, } from "./primitives/SwiperNav.jsx";
import { SwiperNavRoot } from "./primitives/SwiperNav.jsx";
import { Icon } from "./Icon.jsx";
export function SwiperNav(props) {
    return (<SwiperNavRoot {...props} render={({ count, minShowNum, type, indicatorPosition, className, style, index, onSelect, showControls, hidePrev, localeText, hideNext, handleSwiperControlTap, handleSwiperControlTap2, }) => (<>
          {count >= Math.max(1, Number.isFinite(minShowNum) ? minShowNum : 2) ? (<SwiperIndicator className={`ui-swiper-indicator ui-swiper-indicator-${type} ui-swiper-indicator-${indicatorPosition} ${className}`} style={style}>
              {type === 'fraction' ? (<SwiperFraction className="ui-swiper-fraction">{`${index + 1}/${count}`}</SwiperFraction>) : (Array.from({ length: count }, (_, i) => (<SwiperDot key={i} className={`ui-swiper-dot ${type === 'dots-bar' ? 'ui-swiper-dot-bar' : ''} ${i === index ? 'ui-swiper-dot-active' : ''}`} catchtap={onSelect ? () => onSelect(i) : undefined}/>)))}
            </SwiperIndicator>) : null}
          {showControls && count > 1 ? (<>
              {!hidePrev ? (<SwiperControl className="ui-swiper-control ui-swiper-control-prev" catchtap={handleSwiperControlTap} accessibility-element accessibility-traits="button" accessibility-label={localeText('swiper.prev')}>
                  <Icon name="arrow-left" size={16} color="#fff"/>
                </SwiperControl>) : null}
              {!hideNext ? (<SwiperControl className="ui-swiper-control ui-swiper-control-next" catchtap={handleSwiperControlTap2} accessibility-element accessibility-traits="button" accessibility-label={localeText('swiper.next')}>
                  <Icon name="arrow-right" size={16} color="#fff"/>
                </SwiperControl>) : null}
            </>) : null}
        </>)}/>);
}
