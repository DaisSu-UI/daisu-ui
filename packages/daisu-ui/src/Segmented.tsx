import type { HapticFeedbackProps } from './haptics.js';
import {
  SegmentedFrame,
  SegmentedTrack,
  SegmentedSlider,
  SegmentedItem,
  SegmentedLabel,
  SegmentedOutlineBorder,
} from './primitives/Segmented.js';
import { SegmentedRoot } from './primitives/Segmented.js';
import type { SegmentedRootState } from './primitives/Segmented.js';

import { useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import type { SegmentedInput, SegmentedOption, SegmentedValue } from './segmentedModel.js';

import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';
import { useHorizontalDrag } from './useHorizontalDrag.js';

export type SegmentedProps<T = unknown> = HapticFeedbackProps & GlassEffectProps & {
  options?: readonly SegmentedInput<T>[];
  value?: SegmentedValue;
  defaultValue?: SegmentedValue;
  onChange?: (option: SegmentedOption<T>) => void;
  onClick?: (option: SegmentedOption<T>) => void;
  disabled?: boolean;
  theme?: 'card' | 'outline';
  renderLabel?: (state: {
    option: SegmentedOption<T>;
    active: boolean;
    disabled: boolean;
  }) => ReactNode;
  className?: string;
};

export function Segmented<T = unknown>(props: SegmentedProps<T>) {
  return (
    <SegmentedRoot<T>
      {...props}
      render={state => <SegmentedVisual {...state} effect={props.effect} glass={props.glass} />}
    />
  );
}

function SegmentedVisual<T>({
  theme,
  disabled,
  className,
  selected,
  items,
  localeText,
  choose,
  renderLabel,
  effect,
  glass,
}: SegmentedRootState<T> & GlassEffectProps) {
  const isGlass = effect === 'glass';
  const [width, setWidth] = useState(0);
  const itemWidth = items.length ? width / items.length : 0;
  const drag = useHorizontalDrag(
    isGlass && !disabled && itemWidth > 0 && selected >= 0 && !items[selected]?.disabled,
    -selected * itemWidth,
    (items.length - 1 - selected) * itemWidth,
    offset => {
      'background only';
      const next = Math.round(selected + offset / itemWidth);
      if (next !== selected) choose(next);
    },
  );
  const slide = drag.offset !== undefined && itemWidth > 0 ? drag.offset / itemWidth : 0;
  const { bindtouchstart, bindmousedown, ...dragMotion } = drag.gestures;
  return (
    <SegmentedFrame
      className={`ui-segmented ui-segmented-${theme} ${isGlass ? 'ui-segmented-glass' : ''} ${disabled ? 'ui-segmented-disabled' : ''} ${className}`}
    >
      {isGlass ? <GlassBackdrop glass={glass} /> : null}
      <SegmentedTrack
        className="ui-segmented-track"
      {...(isGlass ? dragMotion : undefined)}
        bindlayoutchange={isGlass ? event => {
          'background only';
          setWidth(event.detail.width);
        } : undefined}
      >
        {(theme === 'card' || isGlass) && selected >= 0 ? (
          <SegmentedSlider
            className={`ui-segmented-slider ${drag.offset !== undefined ? 'ui-segmented-slider-dragging' : ''}`}
            user-interaction-enabled={false} native-interaction-enabled={false}
            style={{
              width: `${100 / items.length}%`,
              transform: `translateX(${(selected + slide) * 100}%)`,
            }}
          />
        ) : null}
        {items.map((option, index) => {
          const active = selected === index;
          const blocked = disabled || !!option.disabled;
          return (
            <SegmentedItem
              key={`${typeof option.value}:${option.value}`}
              className={`ui-segmented-item ${active ? 'ui-segmented-item-active' : ''} ${blocked ? 'ui-segmented-item-disabled' : ''} ${index === 0 ? 'ui-segmented-item-first' : ''} ${index === items.length - 1 ? 'ui-segmented-item-last' : ''}`}
              style={{ width: `${100 / items.length}%` }}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={`${option.value}${active ? localeText('common.selected') : ''}${blocked ? localeText('common.disabled') : ''}`}
              bindtouchstart={isGlass && active ? bindtouchstart : undefined}
              bindmousedown={isGlass && active ? bindmousedown : undefined}
              bindtap={() => {
                'background only';
                if (isGlass && drag.ignoreTap()) return;
                choose(index);
              }}
            >
              {renderLabel ? (
                renderLabel({ option, active, disabled: blocked })
              ) : (
                <SegmentedLabel className="ui-segmented-label">{option.value}</SegmentedLabel>
              )}
              {theme === 'outline' && !isGlass ? (
                <SegmentedOutlineBorder
                  className="ui-segmented-outline-border"
                  user-interaction-enabled={false} native-interaction-enabled={false}
                />
              ) : null}
            </SegmentedItem>
          );
        })}
      </SegmentedTrack>
    </SegmentedFrame>
  );
}
