import { PartStateProvider, controllerPartState } from './state.js';
import type { CommonEvent } from '@lynx-js/types';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useContext } from '@lynx-js/react';

import { FormFieldContext } from '../formContext.js';
import { passwordGutter, passwordLength } from '../passwordInputModel.js';
import type { ReactNode } from '@lynx-js/react';
import type { PasswordInputProps } from '../PasswordInput.js';
function usePasswordInputController({
  value = '',
  mask = true,
  info = '',
  errorInfo = '',
  gutter = 0,
  length = 6,
  focused = true,
  disabled: disabledProp,
  onFocus,
  className = '',
  style,
}: PasswordInputProps) {
  const { t: localeText } = useLocale();

  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const count = passwordLength(length),
    gap = passwordGutter(gutter),
    characters = Array.from(value).slice(0, count);

  const handlePasswordInputSecurityTap: NonNullable<
    Parameters<typeof PasswordInputSecurity>[0]['bindtap']
  > = (event: CommonEvent) => {
    'background only';
    if (!disabled) onFocus?.(event);
  };
  return {
    disabled,
    className,
    style,
    localeText,
    mask,
    characters,
    count,
    gap,
    focused,
    errorInfo,
    info,
    handlePasswordInputSecurityTap,
  } as const;
}
export type PasswordInputRootState = NonNullable<ReturnType<typeof usePasswordInputController>>;
export type PasswordInputRootProps = PasswordInputProps & {
  render: (state: PasswordInputRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function PasswordInputRoot({ render, ...props }: PasswordInputRootProps) {
  const state = usePasswordInputController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const PasswordInputFrame = createViewPart('PasswordInputFrame');
export const PasswordInputSecurity = createViewPart('PasswordInputSecurity');
export const PasswordInputItem = createViewPart('PasswordInputItem');
export const PasswordInputCursor = createViewPart('PasswordInputCursor');
export const PasswordInputDot = createViewPart('PasswordInputDot');
export const PasswordInputValue = createTextPart('PasswordInputValue');
export const PasswordInputInfo = createTextPart('PasswordInputInfo');
