import { useEffect, useRef } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { nativeTextMaxLength } from './nativeTextInput.js';

type InputEvent = { detail: { value: string } };

type SyncedInputProps = {
  className?: string;
  value: string;
  placeholder?: string;
  maxlength?: number;
  disabled?: boolean;
  softInputMode?: 'unspecified' | 'nothing' | 'pan' | 'resize';
  avoidKeyboard?: boolean;
  onInput: (value: string) => void;
  onBlur?: () => void;
};

export function SyncedInput({ className, value, placeholder, maxlength, disabled = false, softInputMode = 'nothing', avoidKeyboard = false, onInput, onBlur }: SyncedInputProps) {
  const inputRef = useRef<NodesRef | null>(null);
  const initial = useRef(value);
  const nativeValue = useRef(value);

  useEffect(() => {
    if (nativeValue.current === value) return;
    inputRef.current?.invoke({
      method: 'setValue',
      params: { value },
      success: () => { nativeValue.current = value; },
    }).exec();
  }, [value]);

  return <input
    ref={inputRef}
    className={className}
    default-value={initial.current}
    placeholder={placeholder}
    maxlength={nativeTextMaxLength(maxlength)}
    disabled={disabled}
    set-soft-input-mode={softInputMode}
    avoid-keyboard={avoidKeyboard}
    bindinput={(event: InputEvent) => {
      'background only';
      if (disabled) return;
      nativeValue.current = event.detail.value;
      onInput(event.detail.value);
    }}
    bindblur={() => { 'background only'; if (!disabled) onBlur?.(); }}
  />;
}
