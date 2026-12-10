import type { HapticFeedbackProps } from './haptics.js';
import { RateFrame, RateItem, RateEmpty, RateGlyph, RateFill, RateHit } from './primitives/Rate.js';
import { RateRoot } from './primitives/Rate.js';

import type { CSSProperties } from '@lynx-js/types';

import type { IconName } from './icons/paths.js';

export type RateProps = HapticFeedbackProps & {
  value?: number | null;
  defaultValue?: number;
  onChange?: (event: { value: number }) => void;
  num?: number;
  readonly?: boolean;
  disabled?: boolean;
  size?: number | string;
  space?: number | string;
  color?: string;
  activeColor?: string | readonly string[];
  disabledColor?: string;
  icon?: IconName;
  activeIcon?: IconName;
  allowHalf?: boolean;
  clearable?: boolean;
  block?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Rate(props: RateProps) {
  return (
    <RateRoot
      {...props}
      render={({
        block,
        disabled,
        className,
        controlStyle,
        count,
        score,
        color,
        idle,
        filled,
        allowHalf,
        localeText,
        handleRateHitTap,
        handleRateHitTap2,
      }) => (
        <RateFrame
          className={`ui-rate ${block ? 'ui-rate-block' : ''} ${disabled ? 'ui-rate-disabled' : ''} ${className}`}
          style={controlStyle}
        >
          {Array.from({ length: count }, (_, index) => {
            const fraction = Math.max(0, Math.min(1, score - index));
            return (
              <RateItem className="ui-rate-item" key={index}>
                {fraction < 1 ? (
                  <RateEmpty
                    className="ui-rate-empty"
                    style={{ width: `${(1 - fraction) * 100}%` }}
                  >
                    {color ? (
                      <RateGlyph className="ui-rate-glyph" content={idle} />
                    ) : (
                      <>
                        <RateGlyph className="ui-rate-glyph ui-rate-default-light" content={idle} />
                        <RateGlyph className="ui-rate-glyph ui-rate-default-dark" content={idle} />
                      </>
                    )}
                  </RateEmpty>
                ) : null}
                {fraction > 0 ? (
                  <RateFill className="ui-rate-fill" style={{ width: `${fraction * 100}%` }}>
                    <RateGlyph className="ui-rate-glyph" content={filled} />
                  </RateFill>
                ) : null}
                {allowHalf ? (
                  <RateHit
                    className="ui-rate-hit ui-rate-hit-half"
                    bindtap={handleRateHitTap(index)}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={localeText('rate.label', { value: index + 0.5 })}
                  />
                ) : null}
                <RateHit
                  className={`ui-rate-hit ${allowHalf ? 'ui-rate-hit-full' : ''}`}
                  bindtap={handleRateHitTap2(index)}
                  accessibility-element
                  accessibility-traits="button"
                  accessibility-label={localeText('rate.label', { value: index + 1 })}
                />
              </RateItem>
            );
          })}
        </RateFrame>
      )}
    />
  );
}
