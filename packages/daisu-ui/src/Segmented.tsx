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

import type { ReactNode } from '@lynx-js/react';

import type { SegmentedInput, SegmentedOption, SegmentedValue } from './segmentedModel.js';

export type SegmentedProps<T = unknown> = HapticFeedbackProps & {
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
      render={({
        theme,
        disabled,
        className,
        selected,
        items,
        localeText,
        choose,
        renderLabel,
      }) => (
        <SegmentedFrame
          className={`ui-segmented ui-segmented-${theme} ${disabled ? 'ui-segmented-disabled' : ''} ${className}`}
        >
          <SegmentedTrack className="ui-segmented-track">
            {theme === 'card' && selected >= 0 ? (
              <SegmentedSlider
                className="ui-segmented-slider"
                user-interaction-enabled={false} native-interaction-enabled={false}
                style={{
                  width: `${100 / items.length}%`,
                  transform: `translateX(${selected * 100}%)`,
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
                  bindtap={() => {
                    'background only';
                    choose(index);
                  }}
                >
                  {renderLabel ? (
                    renderLabel({ option, active, disabled: blocked })
                  ) : (
                    <SegmentedLabel className="ui-segmented-label">{option.value}</SegmentedLabel>
                  )}
                  {theme === 'outline' ? (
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
      )}
    />
  );
}
