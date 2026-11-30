import { useEffect } from '@lynx-js/react';
import { SyncedInput } from './SyncedInput.js';
import { addNumber, normalizeNumber, numberDisplay, numberDraft, numberRules } from './inputNumberModel.js';

type NumberStepperProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
};

function numericValue(value: string, fallback: number) {
  const parsed = Number(value);
  return value !== '' && Number.isFinite(parsed) ? parsed : fallback;
}

/** @deprecated New forms should use InputNumber; this string API remains compatible. */
export function NumberStepper({ value, onChange, onBlur, min = 0, max = Number.MAX_SAFE_INTEGER, step = 1, disabled = false }: NumberStepperProps) {
  const [coefficient, exponent = '0'] = String(step).toLowerCase().split('e');
  const precision = Math.min(20, Math.max(0, (coefficient!.split('.')[1] ?? '').length - Number(exponent)));
  const rules = numberRules({ min, max, step, precision });
  useEffect(() => {
    if (!disabled && value === '') onChange(numberDisplay('', rules));
  }, [disabled]);
  const current = numericValue(value, rules.min);
  const decreaseDisabled = disabled || current <= rules.min;
  const increaseDisabled = disabled || current >= rules.max;
  const update = (next: number) => {
    'background only';
    if (!disabled) onChange(numberDisplay(normalizeNumber(next, rules), rules));
  };
  const normalize = () => {
    'background only';
    if (disabled) return;
    update(numericValue(value, rules.min));
    onBlur?.();
  };

  return <view className={`number-stepper ${disabled ? 'number-stepper-disabled' : ''}`}>
    <view className={`number-stepper-button number-stepper-minus ${decreaseDisabled ? 'number-stepper-button-disabled' : ''}`} bindtap={() => { 'background only'; if (!decreaseDisabled) update(addNumber(current, -rules.step)); }}><text>−</text></view>
    <SyncedInput
      className="number-stepper-input"
      value={value}
      disabled={disabled}
      maxlength={precision ? undefined : String(Math.max(Math.abs(rules.min), Math.abs(rules.max))).length + (rules.min < 0 ? 1 : 0)}
      onInput={next => {
        'background only';
        if (disabled) return;
        onChange(numberDraft(next, precision));
      }}
      onBlur={normalize}
    />
    <view className={`number-stepper-button number-stepper-plus ${increaseDisabled ? 'number-stepper-button-disabled' : ''}`} bindtap={() => { 'background only'; if (!increaseDisabled) update(addNumber(current, rules.step)); }}><text>＋</text></view>
  </view>;
}
