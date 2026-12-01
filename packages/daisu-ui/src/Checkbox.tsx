import { CheckboxGroupFrame } from './primitives/Checkbox.js';
import { CheckboxRoot, CheckboxGroupRoot } from './primitives/Checkbox.js';

import { forwardRef } from '@lynx-js/react';
import { Choice } from './choice.js';
import type { ChoiceStyle, ChoiceValue } from './choice.js';

export type CheckboxRef = { toggle: () => void };
export type CheckboxGroupRef = {
  toggleAll: (options?: boolean | { checked?: boolean; skipDisabled?: boolean }) => void;
};
export type CheckboxProps = ChoiceStyle & {
  name?: ChoiceValue;
  value?: ChoiceValue;
  defaultValue?: ChoiceValue;
  trueValue?: ChoiceValue;
  falseValue?: ChoiceValue;
  indeterminate?: boolean;
  onChange?: (event: { value: ChoiceValue }) => void;
};
export type CheckboxGroupProps = ChoiceStyle & {
  value?: readonly ChoiceValue[];
  defaultValue?: readonly ChoiceValue[];
  min?: number;
  max?: number;
  onChange?: (event: { value: ChoiceValue[] }) => void;
};
export type Entry = { name: ChoiceValue; disabled: boolean; readonly: boolean };

export const CheckboxGroup = forwardRef<CheckboxGroupRef, CheckboxGroupProps>(
  function CheckboxGroup(props, ref) {
    return (
      <CheckboxGroupRoot
        {...props}
        ref={ref}
        render={({
          props,
          field,
          current,
          toggle,
          register,
          direction,
          className,
          style,
          children,
        }) => (
          <CheckboxGroupFrame
            className={`ui-choice-group ui-choice-group-${direction} ${props.type === 'button' ? 'ui-choice-group-buttons' : ''} ${className}`}
            style={style}
          >
            {children}
          </CheckboxGroupFrame>
        )}
      />
    );
  },
);
export const Checkbox = forwardRef<CheckboxRef, CheckboxProps>(function Checkbox(props, ref) {
  return (
    <CheckboxRoot
      {...props}
      ref={ref}
      render={({ merged, checked, indeterminate, disabled, readonly, toggle }) => (
        <Choice
          {...merged}
          checked={checked}
          indeterminate={indeterminate}
          disabled={disabled}
          readonly={readonly}
          onTap={toggle}
        />
      )}
    />
  );
});
