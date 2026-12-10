import {
  SliderFrame,
  SliderExtreme,
  SliderRail,
  SliderTrack,
  SliderFill,
  SliderMark,
  SliderMarkLabel,
  SliderThumb,
  SliderTooltip,
  SliderTooltipArrow,
  SliderHandle,
  SliderGrip,
} from './primitives/Slider.js';
import { SliderRoot } from './primitives/Slider.js';

import type { SliderValue } from './sliderModel.js';

import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';
import type { HapticFeedbackProps } from './haptics.js';

export type SliderProps = GlassEffectProps & HapticFeedbackProps & {
  value?: SliderValue;
  defaultValue?: SliderValue;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  vertical?: boolean;
  height?: number;
  theme?: 'default' | 'capsule';
  showExtremes?: boolean;
  showValue?: boolean;
  marks?: readonly number[] | Readonly<Record<number, string>>;
  className?: string;
  accessibilityLabel?: string;
  onChange?: (value: SliderValue) => void;
  onChangeEnd?: (value: SliderValue) => void;
};

export type PointerPoint = {
  x?: number;
  y?: number;
  clientX?: number;
  clientY?: number;
  pageX?: number;
  pageY?: number;
};
export type PointerEvent = PointerPoint & {
  detail?: PointerPoint;
  touches?: PointerPoint[];
  changedTouches?: PointerPoint[];
  target?: { dataset?: Record<string, unknown> };
};
export type TrackRect = { left: number; top: number; width: number; height: number };

/** Shared Lynx slider. Values use the public min/max scale; range thumbs never cross. */
export function Slider(props: SliderProps) {
  const isGlass = props.effect === 'glass';
  return (
    <SliderRoot
      {...props}
      render={({
        vertical,
        theme,
        disabled,
        ticks,
        showExtremes,
        className,
        height,
        min,
        gestures,
        trackRef,
        lower,
        upper,
        ratio,
        values,
        active,
        localeText,
        accessibilityLabel,
        showValue,
        max,
        handleSliderThumbAccessibilityaction,
      }) => (
        <SliderFrame
          className={`ui-slider ${isGlass ? 'ui-slider-glass' : ''} ui-slider-${vertical ? 'vertical' : 'horizontal'} ui-slider-${theme} ${disabled ? 'ui-slider-disabled' : ''} ${ticks.length ? 'ui-slider-marked' : ''} ${showExtremes ? 'ui-slider-extremes' : ''} ${className}`}
          style={vertical ? { height: `${height}px` } : undefined}

        >
          {showExtremes ? <SliderExtreme className="ui-slider-extreme">{min}</SliderExtreme> : null}
          <SliderRail
            className="ui-slider-rail"
            consume-slide-event={
              disabled
                ? undefined
                : vertical
                  ? [
                      [60, 120],
                      [-120, -60],
                    ]
                  : [
                      [-30, 30],
                      [150, 180],
                      [-180, -150],
                    ]
            }
            {...gestures}

          >
            {theme === 'capsule' ? <view className="ui-slider-capsule-backdrop" user-interaction-enabled={false} native-interaction-enabled={false} /> : null}
            <SliderTrack className="ui-slider-track" ref={trackRef} flatten={false}>
              <SliderFill
                className="ui-slider-fill"
                style={
                  vertical
                    ? { top: `${lower}%`, height: `${upper - lower}%` }
                    : { left: `${lower}%`, width: `${upper - lower}%` }
                }
              />
              {ticks.map(([item, label], index) => (
                <SliderMark
                  key={item}
                  className={`ui-slider-mark ${ratio(item) >= lower && ratio(item) <= upper ? 'ui-slider-mark-selected' : ''} ${index === 0 || index === ticks.length - 1 ? 'ui-slider-mark-edge' : ''}`}
                  style={vertical ? { top: `${ratio(item)}%` } : { left: `${ratio(item)}%` }}
                >
                  <SliderMarkLabel className="ui-slider-mark-label">{label}</SliderMarkLabel>
                </SliderMark>
              ))}
              {values.map((item, index) => (
                <SliderThumb
                  key={index}
                  data-thumbindex={index}
                  flatten={false}
                  className={`ui-slider-thumb ${active === index ? 'ui-slider-thumb-active' : ''}`}
                  style={vertical ? { top: `${ratio(item)}%` } : { left: `${ratio(item)}%` }}
                  accessibility-element
                  accessibility-traits="adjustable"
                  accessibility-value={String(item)}
                  accessibility-actions={
                    disabled
                      ? undefined
                      : [localeText('inputNumber.increase'), localeText('inputNumber.decrease')]
                  }
                  bindaccessibilityaction={handleSliderThumbAccessibilityaction(index)}
                  accessibility-label={`${accessibilityLabel}${values.length === 2 ? (index === 0 ? localeText('slider.lower') : localeText('slider.upper')) : ''}：${item}`}
                >
                  {showValue && active === index ? (
                    <SliderTooltip
                      className="ui-slider-tooltip"
                      flatten={false}
                      user-interaction-enabled={false} native-interaction-enabled={false}
                    >
                      <text>{item}</text>
                      <SliderTooltipArrow className="ui-slider-tooltip-arrow" />
                    </SliderTooltip>
                  ) : null}
                  <SliderHandle className="ui-slider-handle" data-thumbindex={index}>
                    {isGlass ? <GlassBackdrop glass={props.glass} thick /> : null}
                    <SliderGrip
                      className="ui-slider-grip ui-slider-grip-left"
                      data-thumbindex={index}
                    />
                    <SliderGrip
                      className="ui-slider-grip ui-slider-grip-right"
                      data-thumbindex={index}
                    />
                  </SliderHandle>
                </SliderThumb>
              ))}
            </SliderTrack>
          </SliderRail>
          {showExtremes ? <SliderExtreme className="ui-slider-extreme">{max}</SliderExtreme> : null}
        </SliderFrame>
      )}
    />
  );
}
