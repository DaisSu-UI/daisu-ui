import { RadioGroupFrame } from './primitives/Radio.js';
import { RadioGroupRoot } from './primitives/Radio.js';
import { RadioRoot } from './primitives/Radio.js';

import { Choice } from './choice.js';
import type { ChoiceStyle, ChoiceValue } from './choice.js';

export type RadioProps = ChoiceStyle & { value: ChoiceValue };
export type RadioGroupProps<T extends ChoiceValue = ChoiceValue> = ChoiceStyle & {
  value?: T | null;
  defaultValue?: T | null;
  onChange?: (value: T | null) => void;
  allowUncheck?: boolean;
};

export function RadioGroup<T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T>) {
  return (
    <RadioGroupRoot
      {...props}
      render={({ props, field, current, select, direction, className, style, children }) => (
        <RadioGroupFrame
          className={`ui-choice-group ui-choice-group-${direction} ${props.type === 'button' ? 'ui-choice-group-buttons' : ''} ${className}`}
          style={style}
        >
          {children}
        </RadioGroupFrame>
      )}
    />
  );
}
export function Radio(props: RadioProps) {
  return (
    <RadioRoot
      {...props}
      render={({ merged, disabled, readonly, checked, tap }) => (
        <Choice {...merged} disabled={disabled} readonly={readonly} checked={checked} onTap={tap} />
      )}
    />
  );
}
