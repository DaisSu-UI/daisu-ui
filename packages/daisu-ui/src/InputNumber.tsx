import type { HapticFeedbackProps } from './haptics.js';
import {
  InputNumberAction,
  InputNumberHorizontal,
  InputNumberVertical,
  InputNumberDivider,
  InputNumberFrame,
  InputNumberInner,
} from './primitives/InputNumber.js';
import { InputNumberRoot } from './primitives/InputNumber.js';
import type { InputNumberRootState } from './primitives/InputNumber.js';

import type { CSSProperties } from '@lynx-js/types';
import { TextField } from './TextField.js';
import type { TextFieldEvent } from './TextField.js';

import type { InputNumberValue, NumberRules } from './inputNumberModel.js';
export type { InputNumberValue } from './inputNumberModel.js';
export type InputNumberTheme = 'default' | 'primary' | 'outline-split' | 'outline';
export type InputNumberProps = HapticFeedbackProps & NumberRules & {
  value?: InputNumberValue;
  defaultValue?: InputNumberValue;
  onChange?: (event: { value: InputNumberValue }) => void;
  disabled?: boolean;
  disableInput?: boolean;
  disableMinus?: boolean;
  disablePlus?: boolean;
  withoutInput?: boolean;
  inputWidth?: number | string;
  placeholder?: string;
  avoidKeyboard?: boolean;
  beforeChange?: (value: InputNumberValue) => boolean | Promise<boolean>;
  longPress?: boolean;
  immediateChange?: boolean;
  updateOnInit?: boolean;
  inputType?: 'number' | 'digit';
  theme?: InputNumberTheme;
  round?: boolean;
  className?: string;
  style?: CSSProperties;
  onFocus?: (event: TextFieldEvent) => void;
  onBlur?: (event: TextFieldEvent) => void;
};

export function InputNumber(props: InputNumberProps) {
  return (
    <InputNumberRoot
      {...props}
      render={(state) => (
        <InputNumberVisual
          {...state}
          inputWidth={props.inputWidth ?? 'var(--cso-ui-length-36, 36px)'}
        />
      )}
    />
  );
}
function InputNumberVisual({
  buttonDisabled,
  localeText,
  tap,
  start,
  stop,
  pressDirection,
  theme,
  disabled,
  round,
  withoutInput,
  className,
  style,
  inputType,
  inputWidth,
  draft,
  edit,
  disableInput,
  placeholder,
  avoidKeyboard,
  onFocus,
  commit,
  onBlur,
}: InputNumberRootState) {
  const action = (direction: -1 | 1) => (
    <InputNumberAction
      className={`ui-input-number-action ui-input-number-${direction < 0 ? 'minus' : 'plus'} ${buttonDisabled(direction) ? 'ui-input-number-action-disabled' : ''}`}
      accessibility-element
      accessibility-traits="button"
      accessibility-label={
        direction < 0 ? localeText('inputNumber.decrease') : localeText('inputNumber.increase')
      }
      catchtap={() => {
        'background only';
        tap(direction);
      }}
      bindtouchstart={() => {
        'background only';
        start(direction);
      }}
      bindtouchend={stop}
      bindtouchcancel={stop}
      bindtouchmove={stop}
      bindmousedown={() => {
        'background only';
        start(direction);
      }}
      bindmouseup={stop}
      global-bindmouseup={pressDirection === direction ? stop : undefined}
    >
      <view className="ui-input-number-action-visual">
      <InputNumberHorizontal className="ui-input-number-horizontal" />
      {direction > 0 ? <InputNumberVertical className="ui-input-number-vertical" /> : null}
      <InputNumberDivider className="ui-input-number-divider" />
      </view>
    </InputNumberAction>
  );
  return (
    <InputNumberFrame
      className={`ui-input-number ui-input-number-${theme} ${disabled ? 'ui-input-number-disabled' : ''} ${round ? 'ui-input-number-round' : ''} ${withoutInput ? 'ui-input-number-without-input' : ''} ${className}`}
      style={style}
    >
      {action(-1)}
      {!withoutInput ? (
        <InputNumberInner className="ui-input-number-inner">
          <TextField
            compact
            type={inputType}
            textAlign="center"
            className="ui-input-number-editor"
            style={{
              width: typeof inputWidth === 'number' ? `${Math.max(0, inputWidth)}px` : inputWidth,
            }}
            value={draft}
            onChange={edit}
            disabled={disabled || disableInput}
            placeholder={placeholder}
            avoidKeyboard={avoidKeyboard}
            onFocus={onFocus}
            onBlur={(event) => {
              'background only';
              void commit(event.value);
              onBlur?.(event);
            }}
            onConfirm={(event) => {
              'background only';
              void commit(event.value);
            }}
          />
        </InputNumberInner>
      ) : null}
      {action(1)}
    </InputNumberFrame>
  );
}
